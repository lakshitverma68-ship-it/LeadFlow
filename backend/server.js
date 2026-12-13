require('dotenv').config()
const express = require('express')
const crypto = require('node:crypto')
const mongoose = require('mongoose')
const cors = require('cors')
const helmet = require('helmet')
const { rateLimit } = require('express-rate-limit')
const dns = require('node:dns').promises
const net = require('node:net')
const sanitizeHtml = require('sanitize-html')

const app = express()
app.set('trust proxy', 1)
const PORT = process.env.PORT || 5000

// ======================================================
// SECURITY MIDDLEWARE
// ======================================================

// Hide Express technology fingerprint
app.disable('x-powered-by')

// Security headers.
// CSP is temporarily disabled to preserve existing
// GrapesJS-generated inline styles and public page scripts.
app.use(
  helmet({
    contentSecurityPolicy: false,
  })
)

// Allow only the LeadFlow frontend origins
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
  ...(process.env.FRONTEND_URL || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean),
]

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header,
      // such as PowerShell and server-to-server requests.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

    return callback(null, false)
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

// Limit JSON request size
app.use(express.json({ limit: '1mb' }))

// General API rate limit
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many requests. Please try again later.',
  },
})

// Stricter limit for website imports
const importLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many website import requests. Please try again later.',
  },
})

// Limit public lead submissions
const publicLeadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many submissions. Please try again later.',
  },
})

// Apply limits before API routes
app.use('/api', apiLimiter)
app.use('/api/import-url', importLimiter)
app.use('/api/public/leads', publicLeadLimiter)
// ======================================================
// ADMIN PROTECTION
// ======================================================

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again later.' },
})

app.use('/api/admin/login', loginLimiter)

function safeEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest()
  const hashB = crypto.createHash('sha256').update(String(b)).digest()
  return crypto.timingSafeEqual(hashA, hashB)
}

// These API paths stay open to everyone
const PUBLIC_API_PATHS = new Set(['/health', '/public/leads', '/admin/login'])

function requireAdmin(req, res, next) {
  if (req.method === 'OPTIONS' || PUBLIC_API_PATHS.has(req.path)) {
    return next()
  }

  const header = req.get('authorization') || ''
  const supplied = header.startsWith('Bearer ') ? header.slice(7) : ''

  if (supplied && safeEqual(supplied, process.env.ADMIN_PASSWORD)) {
    return next()
  }

  return res.status(401).json({ message: 'Please log in as the admin.' })
}

app.use('/api', requireAdmin)

app.post('/api/admin/login', (req, res) => {
  const supplied = String(req.body?.password || '')

  if (!supplied || !safeEqual(supplied, process.env.ADMIN_PASSWORD)) {
    return res.status(401).json({ message: 'Wrong password.' })
  }

  res.json({ message: 'Logged in.' })
})

app.get('/api/admin/check', (req, res) => {
  res.json({ ok: true })
})


// ======================================================
// SECURITY HELPERS FOR WEBSITE IMPORT
// ======================================================

function isPrivateIP(ip) {
  const version = net.isIP(ip)

  if (version === 4) {
    const [a, b] = ip.split('.').map(Number)

    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    )
  }

  if (version === 6) {
    const normalized = ip.toLowerCase()

    return (
      normalized === '::' ||
      normalized === '::1' ||
      normalized.startsWith('fc') ||
      normalized.startsWith('fd') ||
      normalized.startsWith('fe8') ||
      normalized.startsWith('fe9') ||
      normalized.startsWith('fea') ||
      normalized.startsWith('feb') ||
      normalized.startsWith('::ffff:')
    )
  }

  return true
}

async function validatePublicUrl(value) {
  let url

  try {
    url = new URL(value)
  } catch {
    throw new Error('Please provide a valid website URL.')
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Only HTTP and HTTPS websites are supported.')
  }

  if (url.username || url.password) {
    throw new Error('URLs containing login credentials are not allowed.')
  }

  const hostname = url.hostname.toLowerCase()

  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    throw new Error('Private and local websites cannot be imported.')
  }

  let addresses

  if (net.isIP(hostname)) {
    addresses = [{ address: hostname }]
  } else {
    try {
      addresses = await dns.lookup(hostname, { all: true })
    } catch {
      throw new Error('Unable to find this website.')
    }
  }

  if (
    !addresses.length ||
    addresses.some(item => isPrivateIP(item.address))
  ) {
    throw new Error('Private or restricted network addresses cannot be imported.')
  }

  return url
}

// ======================================================
// FETCH PUBLIC WEBSITE
// ======================================================

async function fetchPublicPage(initialUrl) {
  let currentUrl = initialUrl

  for (let redirectCount = 0; redirectCount <= 3; redirectCount++) {
    await validatePublicUrl(currentUrl)

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 12000)

    try {
      const response = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'LeadFlow-Page-Importer/1.0',
          Accept: 'text/html,application/xhtml+xml',
        },
      })

      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get('location')

        if (!location) {
          throw new Error('The website returned an invalid redirect.')
        }

        currentUrl = new URL(location, currentUrl).href
        continue
      }

      if (!response.ok) {
        throw new Error(`Website returned an error (${response.status}).`)
      }

      const contentType = response.headers.get('content-type') || ''

      if (
        !contentType.includes('text/html') &&
        !contentType.includes('application/xhtml+xml')
      ) {
        throw new Error('This URL does not return an HTML webpage.')
      }

      const declaredSize = Number(
        response.headers.get('content-length') || 0
      )

      if (declaredSize > 2 * 1024 * 1024) {
        throw new Error('This webpage is too large to import (maximum 2 MB).')
      }

      const reader = response.body?.getReader()

      if (!reader) {
        throw new Error('Unable to read the webpage.')
      }

      const chunks = []
      let totalSize = 0

      while (true) {
        const { done, value } = await reader.read()

        if (done) break

        totalSize += value.byteLength

        if (totalSize > 2 * 1024 * 1024) {
          await reader.cancel()
          throw new Error('This webpage is too large to import (maximum 2 MB).')
        }

        chunks.push(value)
      }

      const html = Buffer.concat(chunks).toString('utf8')

      return {
        html,
        finalUrl: currentUrl,
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('The website took too long to respond.')
      }

      throw error
    } finally {
      clearTimeout(timeout)
    }
  }

  throw new Error('Too many website redirects.')
}

// ======================================================
// HTML AND CSS IMPORT HELPERS
// ======================================================

function makeAbsoluteUrls(html, baseUrl) {
  return html.replace(
    /\b(href|src|poster)\s*=\s*(["'])(.*?)\2/gi,
    (match, attribute, quote, value) => {
      const trimmed = value.trim()

      if (
        !trimmed ||
        trimmed.startsWith('#') ||
        /^(data:|blob:|javascript:|mailto:|tel:)/i.test(trimmed)
      ) {
        return match
      }

      try {
        const absolute = new URL(trimmed, baseUrl).href
        return `${attribute}=${quote}${absolute}${quote}`
      } catch {
        return match
      }
    }
  )
}

function cleanCss(css, baseUrl) {
  return String(css || '')
    .replace(/@import\s+[^;]+;?/gi, '')
    .replace(/expression\s*\([^)]*\)/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(
      /url\(\s*(['"]?)\s*(?!https?:|data:|#)(.*?)\1\s*\)/gi,
      (match, quote, value) => {
        try {
          const absolute = new URL(value.trim(), baseUrl).href
          return `url("${absolute}")`
        } catch {
          return 'none'
        }
      }
    )
}

function extractImportedPage(html, baseUrl) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)

  const title = titleMatch
    ? titleMatch[1].replace(/<[^>]*>/g, '').trim().slice(0, 150)
    : 'Imported Landing Page'

  const styleBlocks = []
  const styleRegex = /<style\b[^>]*>([\s\S]*?)<\/style>/gi

  let styleMatch

  while ((styleMatch = styleRegex.exec(html)) !== null) {
    styleBlocks.push(cleanCss(styleMatch[1], baseUrl))
  }

  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)

  let body = bodyMatch ? bodyMatch[1] : html

  body = makeAbsoluteUrls(body, baseUrl)

  const cleanBody = sanitizeHtml(body, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      'img', 'video', 'audio', 'source', 'iframe',
      'form', 'input', 'textarea', 'select', 'option',
      'button', 'label', 'fieldset', 'legend',
      'details', 'summary', 'picture', 'figure',
      'figcaption', 'main', 'header', 'footer',
      'nav', 'section', 'article', 'aside',
      'svg', 'path', 'circle', 'rect', 'line',
      'polyline', 'polygon', 'use', 'g',
    ]),

    allowedAttributes: {
      '*': [
        'id', 'class', 'style', 'title', 'role',
        'aria-label', 'aria-hidden', 'data-*',
      ],

      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'loading'],
      video: ['src', 'controls', 'autoplay', 'muted', 'loop', 'poster'],
      audio: ['src', 'controls'],
      source: ['src', 'type'],
      iframe: ['src', 'width', 'height', 'allow', 'allowfullscreen'],
      form: ['action', 'method', 'name'],
      input: ['type', 'name', 'value', 'placeholder', 'required', 'checked'],
      textarea: ['name', 'placeholder', 'rows', 'required'],
      select: ['name', 'required'],
      option: ['value', 'selected'],
      button: ['type', 'name', 'value'],
      label: ['for'],
      svg: ['viewBox', 'width', 'height', 'fill', 'stroke'],
      path: ['d', 'fill', 'stroke'],
      circle: ['cx', 'cy', 'r', 'fill', 'stroke'],
      rect: ['x', 'y', 'width', 'height', 'rx', 'fill'],
      line: ['x1', 'y1', 'x2', 'y2', 'stroke'],
      polyline: ['points', 'fill', 'stroke'],
      polygon: ['points', 'fill', 'stroke'],
      use: ['href'],
    },

    allowedSchemes: ['http', 'https', 'mailto', 'tel'],

    allowedSchemesByTag: {
      img: ['http', 'https', 'data'],
    },

    allowProtocolRelative: false,
    disallowedTagsMode: 'discard',
  })

  return {
    title,
    html: `<style>${styleBlocks.join('\n')}</style>${cleanBody}`,
  }
}

// ======================================================
// PUBLIC PAGE HTML SANITIZER
// ======================================================

function sanitizePublishedHtml(html) {
  return sanitizeHtml(String(html || ''), {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      'img', 'video', 'audio', 'source',
      'form', 'input', 'textarea', 'select', 'option',
      'button', 'label', 'fieldset', 'legend',
      'details', 'summary', 'picture', 'figure',
      'figcaption', 'main', 'header', 'footer',
      'nav', 'section', 'article', 'aside',
      'svg', 'path', 'circle', 'rect', 'line',
      'polyline', 'polygon', 'use', 'g',
    ]),

    allowedAttributes: {
      '*': [
        'id', 'class', 'style', 'title', 'role',
        'aria-label', 'aria-hidden', 'data-*',
      ],

      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'loading'],
      video: ['src', 'controls', 'autoplay', 'muted', 'loop', 'poster'],
      audio: ['src', 'controls'],
      source: ['src', 'type'],
      form: ['action', 'method', 'name'],
      input: [
        'type', 'name', 'value', 'placeholder',
        'required', 'checked', 'min', 'max',
      ],
      textarea: ['name', 'placeholder', 'rows', 'required'],
      select: ['name', 'required'],
      option: ['value', 'selected'],
      button: ['type', 'name', 'value'],
      label: ['for'],
      svg: ['viewBox', 'width', 'height', 'fill', 'stroke'],
      path: ['d', 'fill', 'stroke'],
      circle: ['cx', 'cy', 'r', 'fill', 'stroke'],
      rect: ['x', 'y', 'width', 'height', 'rx', 'fill'],
      line: ['x1', 'y1', 'x2', 'y2', 'stroke'],
      polyline: ['points', 'fill', 'stroke'],
      polygon: ['points', 'fill', 'stroke'],
      use: ['href'],
    },

    allowedSchemes: ['http', 'https', 'mailto', 'tel'],

    allowedSchemesByTag: {
      img: ['http', 'https', 'data'],
    },

    allowProtocolRelative: false,
    disallowedTagsMode: 'discard',
  })
}

// ======================================================
// DATABASE
// ======================================================

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    page: { type: String, trim: true, default: 'Landing Page' },
    pageId: { type: String, trim: true, default: '' },

    status: {
      type: String,
      enum: ['New', 'Contacted', 'Converted'],
      default: 'New',
    },

    fields: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
)

const Lead = mongoose.model('Lead', leadSchema)

const pageSchema = new mongoose.Schema(
  {
    pageId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Draft', 'Published'],
      default: 'Draft',
    },
    views: {
      type: Number,
      default: 0,
    },
    leads: {
      type: Number,
      default: 0,
    },
    html: {
      type: String,
      default: '',
    },
    css: {
      type: String,
      default: '',
    },
    settings: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
)

const Page = mongoose.model('Page', pageSchema)

// ======================================================
// API ROUTES
// ======================================================

// ===============================
// PAGE MANAGEMENT APIs
// ===============================

// GET ALL PAGES
app.get('/api/pages', async (req, res) => {
  try {
    const pages = await Page.find()
      .sort({ createdAt: -1 })
      .limit(200)

    res.json(pages)
  } catch (error) {
    console.error('GET /api/pages failed:', error)
    res.status(500).json({ message: 'Failed to fetch pages' })
  }
})

// CREATE A PAGE
app.post('/api/pages', async (req, res) => {
  try {
   const { pageId, name, category, status, html, css, settings } = req.body

    if (!pageId || !name?.trim()) {
      return res.status(400).json({
        message: 'Page ID and name are required',
      })
    }

    const existingPage = await Page.findOne({ pageId })

    if (existingPage) {
      return res.status(409).json({
        message: 'Page already exists',
      })
    }

      const page = await Page.create({
      pageId,
      name: name.trim(),
      category: category || 'General',
      status: status || 'Draft',
      html: typeof html === 'string' ? html : '',
      css: typeof css === 'string' ? css : '',
      settings: settings && typeof settings === 'object' ? settings : {},
    })
    res.status(201).json(page)
  } catch (error) {
    console.error('POST /api/pages failed:', error)
    res.status(500).json({ message: 'Failed to create page' })
  }
})

// GET ONE PAGE
app.get('/api/pages/:pageId', async (req, res) => {
  try {
    const page = await Page.findOne({
      pageId: req.params.pageId,
    })

    if (!page) {
      return res.status(404).json({
        message: 'Page not found',
      })
    }

    res.json(page)
  } catch (error) {
    console.error('GET ONE PAGE failed:', error)
    res.status(500).json({ message: 'Failed to fetch page' })
  }
})

// UPDATE A PAGE
app.patch('/api/pages/:pageId', async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'category',
      'status',
      'html',
      'css',
      'settings',
    ]

    const updates = {}

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field]
      }
    })

    const page = await Page.findOneAndUpdate(
      { pageId: req.params.pageId },
      { $set: updates },
      { new: true, runValidators: true }
    )

    if (!page) {
      return res.status(404).json({
        message: 'Page not found',
      })
    }

    res.json(page)
  } catch (error) {
    console.error('PATCH PAGE failed:', error)
    res.status(500).json({ message: 'Failed to update page' })
  }
})

// DELETE A PAGE
app.delete('/api/pages/:pageId', async (req, res) => {
  try {
    const page = await Page.findOneAndDelete({
      pageId: req.params.pageId,
    })

    if (!page) {
      return res.status(404).json({
        message: 'Page not found',
      })
    }

    res.json({
      message: 'Page deleted successfully',
    })
  } catch (error) {
    console.error('DELETE PAGE failed:', error)
    res.status(500).json({ message: 'Failed to delete page' })
  }
})

// ======================================================
// PUBLISH PAGE
// ======================================================

app.post('/api/pages/:pageId/publish', async (req, res) => {
  try {
    const page = await Page.findOne({
      pageId: req.params.pageId,
    })

    if (!page) {
      return res.status(404).json({
        message: 'Page not found.',
      })
    }

    if (!page.html || !page.html.trim()) {
      return res.status(400).json({
        message: 'This page has no content. Save the page before publishing.',
      })
    }

    page.status = 'Published'
    await page.save()

    const publicUrl = `${req.protocol}://${req.get('host')}/p/${encodeURIComponent(page.pageId)}`

    res.json({
      message: 'Your landing page is now published!',
      pageId: page.pageId,
      name: page.name,
      status: page.status,
      publicUrl,
    })
  } catch (error) {
    console.error('PUBLISH PAGE failed:', error)

    res.status(500).json({
      message: 'Unable to publish this page.',
    })
  }
})

// ======================================================
// UNPUBLISH PAGE
// ======================================================

app.post('/api/pages/:pageId/unpublish', async (req, res) => {
  try {
    const page = await Page.findOne({
      pageId: req.params.pageId,
    })

    if (!page) {
      return res.status(404).json({
        message: 'Page not found.',
      })
    }

    page.status = 'Draft'
    await page.save()

    res.json({
      message: 'Page unpublished successfully.',
      pageId: page.pageId,
      status: page.status,
    })
  } catch (error) {
    console.error('UNPUBLISH PAGE failed:', error)

    res.status(500).json({
      message: 'Unable to unpublish this page.',
    })
  }
})

// ======================================================
// PUBLIC LANDING PAGE
// URL: http://localhost:5000/p/PAGE_ID
// ======================================================

app.get('/p/:pageId', async (req, res) => {
  try {
    const page = await Page.findOneAndUpdate(
      {
        pageId: req.params.pageId,
        status: 'Published',
      },
      {
        $inc: { views: 1 },
      },
      {
        new: true,
      }
    )

    if (!page) {
      return res.status(404).send(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <title>Page Not Available | LeadFlow</title>
            <style>
              * { box-sizing: border-box; }
              body {
                margin: 0;
                min-height: 100vh;
                display: grid;
                place-items: center;
                background: #080b16;
                color: #f8fafc;
                font-family: Arial, sans-serif;
                text-align: center;
                padding: 24px;
              }
              .message {
                max-width: 440px;
                padding: 40px;
                border: 1px solid #252b40;
                border-radius: 20px;
                background: #111629;
              }
              h1 { margin-top: 0; }
              p { color: #a1a9bd; line-height: 1.6; }
            </style>
          </head>
          <body>
            <div class="message">
              <h1>Page not available</h1>
              <p>This landing page may have been unpublished or does not exist.</p>
            </div>
          </body>
        </html>
      `)
    }

    const safeHtml = sanitizePublishedHtml(page.html)

    const safeCss = cleanCss(page.css || '', 'http://localhost')
      .replace(/<\/style/gi, '<\\/style')

    const publicScript = `
      <script>
        document.addEventListener('DOMContentLoaded', function () {
          const pageId = window.location.pathname.split('/').pop()

          document.querySelectorAll('form').forEach(function (form) {
            form.addEventListener('submit', async function (event) {
              event.preventDefault()

              let message = form.querySelector('[data-leadflow-message]')

              if (!message) {
                message = document.createElement('p')
                message.setAttribute('data-leadflow-message', 'true')
                message.style.marginTop = '12px'
                message.style.fontSize = '14px'
                form.appendChild(message)
              }

              const submitButton = form.querySelector(
                'button[type="submit"], input[type="submit"], button:not([type])'
              )

              const originalText = submitButton
                ? (submitButton.innerText || submitButton.value)
                : ''

              if (submitButton) {
                submitButton.disabled = true
                if (submitButton.innerText !== undefined) {
                  submitButton.innerText = 'Submitting...'
                } else {
                  submitButton.value = 'Submitting...'
                }
              }

              const formData = new FormData(form)
              const data = {}

              formData.forEach(function (value, key) {
                if (typeof value !== 'string') return

                if (Object.prototype.hasOwnProperty.call(data, key)) {
                  if (!Array.isArray(data[key])) {
                    data[key] = [data[key]]
                  }
                  data[key].push(value)
                } else {
                  data[key] = value
                }
              })

              data.pageId = decodeURIComponent(pageId)

              try {
                const response = await fetch('/api/public/leads', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json'
                  },
                  body: JSON.stringify(data)
                })

                const result = await response.json()

                if (!response.ok) {
                  throw new Error(result.message || 'Unable to submit the form.')
                }

                message.textContent = 'Thank you! Your details have been submitted successfully.'
                message.style.color = '#16a34a'
                form.reset()
              } catch (error) {
                message.textContent = error.message || 'Something went wrong. Please try again.'
                message.style.color = '#dc2626'
              } finally {
                if (submitButton) {
                  submitButton.disabled = false

                  if (submitButton.innerText !== undefined) {
                    submitButton.innerText = originalText
                  } else {
                    submitButton.value = originalText
                  }
                }
              }
            })
          })
        })
      </script>
    `

    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')

    res.send(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <meta name="description" content="${String(page.name).replace(/[&<>"']/g, '')}">
          <title>${String(page.name).replace(/[&<>"']/g, '')}</title>
          <style>
            ${safeCss}
          </style>
        </head>
        <body>
          ${safeHtml}
          ${publicScript}
        </body>
      </html>
    `)
  } catch (error) {
    console.error('PUBLIC PAGE failed:', error)

    res.status(500).send('Unable to load this landing page.')
  }
})

// ======================================================
// PUBLIC FORM SUBMISSION
// Saves visitor submissions to MongoDB
// ======================================================

app.post('/api/public/leads', async (req, res) => {
  try {
    const submitted = req.body || {}

    const pageId = String(submitted.pageId || '').trim()

    if (!pageId) {
      return res.status(400).json({
        message: 'Page information is missing.',
      })
    }

    const page = await Page.findOne({
      pageId,
      status: 'Published',
    })

    if (!page) {
      return res.status(404).json({
        message: 'This landing page is no longer available.',
      })
    }

    const reservedKeys = new Set([
      'name',
      'fullName',
      'firstName',
      'lastName',
      'email',
      'phone',
      'mobile',
      'page',
      'pageName',
      'pageId',
      'status',
      'createdAt',
      'updatedAt',
      '_id',
    ])

    const fields = {}

    for (const [key, value] of Object.entries(submitted)) {
      if (reservedKeys.has(key)) continue

      const safeKey = String(key).trim().slice(0, 100)

      if (!safeKey) continue

      if (typeof value === 'string') {
        fields[safeKey] = value.trim().slice(0, 2000)
      } else if (
        typeof value === 'number' ||
        typeof value === 'boolean'
      ) {
        fields[safeKey] = value
      } else if (
        Array.isArray(value) &&
        value.every(item => typeof item === 'string')
      ) {
        fields[safeKey] = value.map(item => item.slice(0, 500))
      }
    }

    const name =
      submitted.name ||
      submitted.fullName ||
      [
        submitted.firstName,
        submitted.lastName,
      ].filter(Boolean).join(' ') ||
      ''

    const email = String(submitted.email || '')
      .trim()
      .toLowerCase()

    const phone = String(
      submitted.phone || submitted.mobile || ''
    ).trim()

    if (!email && !phone) {
      return res.status(400).json({
        message: 'Please provide at least an email address or phone number.',
      })
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: 'Please provide a valid email address.',
      })
    }

    const lead = await Lead.create({
      name: String(name).trim().slice(0, 120),
      email: email.slice(0, 180),
      phone: phone.slice(0, 40),
      page: page.name,
      pageId: page.pageId,
      fields,
    })

    await Page.updateOne(
      {
        pageId: page.pageId,
      },
      {
        $inc: { leads: 1 },
      }
    )

    res.status(201).json({
      message: 'Lead submitted successfully.',
      leadId: lead._id,
    })
  } catch (error) {
    console.error('PUBLIC LEAD failed:', error)

    res.status(500).json({
      message: 'Unable to save your submission. Please try again.',
    })
  }
})
// ======================================================
// REAL ANALYTICS API
// ======================================================

app.get('/api/analytics', async (req, res) => {
  try {
    const pages = await Page.find()
      .select('pageId name category status views leads createdAt')
      .sort({ createdAt: -1 })
      .lean()

    const totalVisitors = pages.reduce(
      (total, page) => total + (page.views || 0),
      0
    )

    const totalLeads = pages.reduce(
      (total, page) => total + (page.leads || 0),
      0
    )

    const publishedPages = pages.filter(
      page => page.status === 'Published'
    ).length

    const conversionRate = totalVisitors > 0
      ? Number(((totalLeads / totalVisitors) * 100).toFixed(2))
      : 0

    res.json({
      totalVisitors,
      totalLeads,
      conversionRate,
      publishedPages,
      totalPages: pages.length,
      pagePerformance: pages.map(page => ({
        pageId: page.pageId,
        name: page.name,
        category: page.category,
        status: page.status,
        visitors: page.views || 0,
        leads: page.leads || 0,
        conversionRate: page.views > 0
          ? Number(((page.leads / page.views) * 100).toFixed(2))
          : 0,
      })),
    })
  } catch (error) {
    console.error('GET /api/analytics failed:', error)

    res.status(500).json({
      message: 'Unable to load analytics.',
    })
  }
})

// ======================================================
// HEALTH CHECK
// ======================================================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'LeadFlow API',
  })
})

// ======================================================
// IMPORT PUBLIC WEBSITE
// ======================================================

app.post('/api/import-url', async (req, res) => {
  try {
    const requestedUrl = String(req.body?.url || '').trim()

    if (!requestedUrl) {
      return res.status(400).json({
        message: 'Please provide a website URL.',
      })
    }

    const safeUrl = await validatePublicUrl(requestedUrl)

    const { html, finalUrl } = await fetchPublicPage(safeUrl.href)

    const imported = extractImportedPage(html, finalUrl)

    if (!imported.html || imported.html.length < 20) {
      return res.status(422).json({
        message: 'No editable webpage content was found.',
      })
    }

    res.json(imported)
  } catch (error) {
    console.error('POST /api/import-url failed:', error.message)

    res.status(400).json({
      message: error.message || 'Unable to import this website.',
    })
  }
})

// ======================================================
// GET LEADS
// ======================================================

app.get('/api/leads', async (req, res) => {
  try {
    const leads = await Lead.find()
      .sort({ createdAt: -1 })
      .limit(500)
      .lean()

    res.json(leads)
  } catch (error) {
    console.error('GET /api/leads failed:', error)

    res.status(500).json({
      message: 'Unable to load leads.',
    })
  }
})

// ======================================================
// CREATE LEAD FROM DASHBOARD
// ======================================================

app.post('/api/leads', async (req, res) => {
  try {
    const submitted = req.body || {}

    const reservedKeys = new Set([
      'name', 'fullName', 'firstName', 'lastName',
      'email', 'phone', 'mobile', 'page', 'pageName',
      'pageId', 'status', 'createdAt', 'updatedAt', '_id',
    ])

    const fields = {}

    for (const [key, value] of Object.entries(submitted)) {
      if (!reservedKeys.has(key)) {
        if (typeof value === 'string') {
          fields[key] = value.trim().slice(0, 2000)
        } else if (
          typeof value === 'number' ||
          typeof value === 'boolean'
        ) {
          fields[key] = value
        }
      }
    }

    const name =
      submitted.name ||
      submitted.fullName ||
      [submitted.firstName, submitted.lastName].filter(Boolean).join(' ') ||
      ''

    const email = String(submitted.email || '').trim().toLowerCase()
    const phone = String(submitted.phone || submitted.mobile || '').trim()

    if (!email && !phone) {
      return res.status(400).json({
        message: 'Please provide at least an email address or phone number.',
      })
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: 'Please provide a valid email address.',
      })
    }

    const lead = await Lead.create({
      name: String(name).trim().slice(0, 120),
      email: email.slice(0, 180),
      phone: phone.slice(0, 40),
      page: String(
        submitted.page || submitted.pageName || 'Landing Page'
      ).trim().slice(0, 180),
      pageId: String(submitted.pageId || '').trim().slice(0, 120),
      fields,
    })

    res.status(201).json(lead)
  } catch (error) {
    console.error('POST /api/leads failed:', error)

    res.status(500).json({
      message: 'Unable to save this lead.',
    })
  }
})

// ======================================================

// Update an existing lead
app.patch('/api/leads/:id', async (req, res) => {
  try {
    const { id } = req.params

    // Validate MongoDB ObjectId
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return res.status(400).json({
        message: 'Invalid lead ID.',
      })
    }

    const allowedFields = [
      'name',
      'email',
      'phone',
      'status',
      'fields',
    ]

    const updates = {}

    // Only allow approved fields to be updated
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field]
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'No valid fields provided for update.',
      })
    }

    // Validate email when supplied
    if (updates.email !== undefined && updates.email !== '') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

      if (!emailRegex.test(updates.email)) {
        return res.status(400).json({
          message: 'Please provide a valid email address.',
        })
      }
    }

    // Validate lead status
    const validStatuses = ['New', 'Contacted', 'Converted']

    if (
      updates.status !== undefined &&
      !validStatuses.includes(updates.status)
    ) {
      return res.status(400).json({
        message: 'Invalid lead status.',
      })
    }

    const lead = await Lead.findById(id)

    if (!lead) {
      return res.status(404).json({
        message: 'Lead not found.',
      })
    }

    // Apply approved updates
    Object.assign(lead, updates)

    await lead.save()

    return res.status(200).json({
      message: 'Lead updated successfully.',
      lead,
    })
  } catch (error) {
    console.error('Update lead error:', error)

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: error.message,
      })
    }

    return res.status(500).json({
      message: 'Unable to update lead.',
    })
  }
})

// ======================================================
// DELETE LEAD
// ======================================================

app.delete('/api/leads/:id', async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id)

    if (!lead) {
      return res.status(404).json({
        message: 'Lead not found.',
      })
    }

    res.json({
      message: 'Lead deleted successfully.',
      id: lead._id,
    })
  } catch (error) {
    console.error('DELETE /api/leads failed:', error)

    res.status(500).json({
      message: 'Unable to delete lead.',
    })
  }
})

// ======================================================
// ROOT ROUTE
// ======================================================

app.get('/', (req, res) => {
  res.send('LeadFlow backend is running. Try /api/health')
})

// ======================================================
// START SERVER
// ======================================================

async function startServer() {
  if (!process.env.MONGODB_URI) {
    console.error(
      'Missing MONGODB_URI. Add it to backend/.env before starting the server.'
    )

    process.exit(1)
  }

  if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 8) {
    console.error(
      'Missing ADMIN_PASSWORD (at least 8 characters). Add it to backend/.env.'
    )

    process.exit(1)
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI)

    console.log('Connected to MongoDB')

    app.listen(PORT, () => {
      console.log(`LeadFlow API running at http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
    process.exit(1)
  }
}
startServer()
