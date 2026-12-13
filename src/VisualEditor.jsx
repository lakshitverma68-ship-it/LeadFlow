import { useEffect, useRef, useState } from 'react'
import 'grapesjs/dist/css/grapes.min.css'

import {
  ArrowLeft, Monitor, Tablet, Smartphone, Undo2, Redo2,
  Save, Code2, Palette, ImagePlus, Trash2, Upload,
  Image, RotateCcw, Link2, MousePointer2, Type,
  Bold, Italic, Underline, AlignLeft, AlignCenter,
  AlignRight, AlignJustify, Copy, ChevronUp, ChevronDown, Layers, Globe
} from 'lucide-react'

const textColors = [
  '#ffffff', '#000000', '#f8fafc', '#64748b', '#ef4444', '#f97316',
  '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#10b981', '#14b8a6',
  '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7',
  '#d946ef', '#ec4899', '#f43f5e', '#78350f', '#92400e', '#334155',
]

const backgroundColors = [
  '#ffffff', '#f8fafc', '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b',
  '#475569', '#334155', '#1e293b', '#0f172a', '#020617', '#000000',
  '#fee2e2', '#ffedd5', '#fef3c7', '#ecfccb', '#dcfce7', '#ccfbf1',
  '#cffafe', '#dbeafe', '#e0e7ff', '#ede9fe', '#fae8ff', '#fce7f3',
]

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Poppins:wght@300;400;500;600;700;800&family=Roboto:wght@300;400;500;700&family=Montserrat:wght@300;400;500;600;700;800&family=Open+Sans:wght@300;400;500;600;700&family=Lato:wght@300;400;700;900&display=swap'

const fontFamilies = [
  'Inter', 'Arial', 'Poppins', 'Roboto', 'Montserrat',
  'Open Sans', 'Lato', 'Georgia', 'Times New Roman',
  'Verdana', 'Trebuchet MS',
]

// Converts "rgb(255, 255, 255)" to "#ffffff". Returns null for transparent.
const rgbToHex = (rgb) => {
  const m = rgb?.match(/\d+(\.\d+)?/g)
  if (!m || m.length < 3) return null
  if (m.length === 4 && Number(m[3]) === 0) return null // transparent
  return '#' + m.slice(0, 3)
    .map(n => Number(n).toString(16).padStart(2, '0'))
    .join('')
}

// Extracts the 11-character YouTube video id from common link formats.
const getYouTubeId = (url = '') =>
  url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1] || null

function VisualEditor({ pageId, pageName = 'Landing Page', onBack }) {
  const editorElement = useRef(null)
  const editorInstance = useRef(null)
  const deviceRef = useRef('Desktop')
  const fileInput = useRef(null)
  const replaceInput = useRef(null)
  const autoSaveTimer = useRef(null)

  const storageKey = `leadflow-editor-draft-${pageId || 'default'}`

  const [device, setDevice] = useState('Desktop')
  const [uploadedImages, setUploadedImages] = useState([])
  const [selectedTextColor, setSelectedTextColor] = useState('#ffffff')
  const [selectedBgColor, setSelectedBgColor] = useState('#ffffff')
  const [selectedImage, setSelectedImage] = useState(false)
  const [selectedLink, setSelectedLink] = useState(false)
  const [selectedText, setSelectedText] = useState(false)
  const [selectedVideo, setSelectedVideo] = useState(false)
  const [selectedFormField, setSelectedFormField] = useState(false)
  const [selectedFormContainer, setSelectedFormContainer] = useState(null)
  const [formSubmitText, setFormSubmitText] = useState('Submit')
  const [formSuccessMessage, setFormSuccessMessage] = useState('Thank you! Your details have been submitted successfully.')
  const [formOptionsText, setFormOptionsText] = useState('')
  const [formSettings, setFormSettings] = useState({
    label: '',
    placeholder: '',
    name: '',
    type: 'text',
    required: false,
  })
  const [videoUrl, setVideoUrl] = useState('')
  const [textContent, setTextContent] = useState('')
  const [saveStatus, setSaveStatus] = useState('All changes saved')
  const [importUrl, setImportUrl] = useState('')
  const [importingUrl, setImportingUrl] = useState(false)
  const [importMessage, setImportMessage] = useState('')
  const [sections, setSections] = useState([])
  const [selectedSectionId, setSelectedSectionId] = useState(null)
  const [toasts, setToasts] = useState([])

  const [seoSettings, setSeoSettings] = useState(() => {
    const defaults = {
      title: 'LeadFlow Landing Page',
      description: 'Discover our offer and take the next step with us.',
      keywords: '',
      canonicalUrl: '',
      ogTitle: '',
      ogDescription: '',
    }

    try {
      const saved = JSON.parse(
        localStorage.getItem(`leadflow-editor-draft-${pageId || 'default'}`) || '{}'
      )
      return { ...defaults, ...(saved.seoSettings || {}) }
    } catch {
      return defaults
    }
  })

  const seoSettingsRef = useRef(seoSettings)
  seoSettingsRef.current = seoSettings

  const [imageSettings, setImageSettings] = useState({
    width: '100%',
    height: 'auto',
    fit: 'contain',
    radius: '0px',
  })

  const [linkSettings, setLinkSettings] = useState({
    text: '',
    url: '',
    newTab: false,
    background: '#8b5cf6',
    color: '#ffffff',
    padding: '13px 25px',
    radius: '8px',
  })

  const [typography, setTypography] = useState({
    fontFamily: 'Inter',
    fontSize: '18px',
    fontWeight: '400',
    lineHeight: '1.6',
    letterSpacing: '0px',
    textAlign: 'left',
    textTransform: 'none',
    fontStyle: 'normal',
    textDecoration: 'none',
  })

  // TOAST MESSAGES (replace alert popups)
  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random()
    setToasts(current => [...current, { id, message, type }])
    setTimeout(() => {
      setToasts(current => current.filter(toast => toast.id !== id))
    }, 3500)
  }

  // SECTION MANAGEMENT HELPERS
  const getTopLevelSection = (component) => {
    const editor = editorInstance.current
    if (!editor || !component) return null

    const wrapper = editor.getWrapper()
    let current = component

    while (current && current.parent() && current.parent() !== wrapper) {
      current = current.parent()
    }

    return current && current.parent() === wrapper ? current : null
  }

  const refreshSections = () => {
    const editor = editorInstance.current
    if (!editor) return

    const wrapper = editor.getWrapper()
    const models = wrapper?.components()?.models || []

    const nextSections = models.map((component, index) => {
      const tag = (component.get('tagName') || 'div').toLowerCase()
      const ownText = component.get('content') || ''
      const childText = component.components()?.models
        ?.map(child => child.get('content') || '')
        .join(' ') || ''

      const plainText = `${ownText} ${childText}`
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()

      return {
        id: component.cid,
        component,
        label: plainText.slice(0, 42) || `${tag.toUpperCase()} ${index + 1}`,
        tag,
      }
    })

    setSections(nextSections)

    const selected = getTopLevelSection(editor.getSelected())
    setSelectedSectionId(selected?.cid || null)
  }

  const getSelectedManagedSection = () => {
    const editor = editorInstance.current
    if (!editor) return null

    const selected = editor.getSelected()
    const section = getTopLevelSection(selected)

    if (!section) {
      showToast('Select an element inside a page section first.', 'error')
      return null
    }

    return section
  }

  const selectManagedSection = (component) => {
    const editor = editorInstance.current
    if (!editor || !component) return

    editor.select(component)
    setSelectedSectionId(component.cid)
  }

  const duplicateSection = () => {
    const section = getSelectedManagedSection()
    if (!section) return

    const parent = section.parent()
    const collection = parent?.components?.()
    if (!collection) return

    const index = collection.indexOf(section)
    const duplicate = section.clone()

    collection.add(duplicate, { at: index + 1 })
    editorInstance.current.select(duplicate)
    refreshSections()
  }

  const deleteSection = () => {
    const section = getSelectedManagedSection()
    if (!section) return

    if (!window.confirm('Delete this entire section? This action cannot be undone except with Undo.')) {
      return
    }

    const parent = section.parent()
    parent?.components?.().remove(section)

    editorInstance.current.select(null)
    setSelectedSectionId(null)
    refreshSections()
  }

  const moveSection = (direction) => {
    const section = getSelectedManagedSection()
    if (!section) return

    const collection = section.parent()?.components?.()
    if (!collection) return

    const currentIndex = collection.indexOf(section)
    const nextIndex = currentIndex + direction

    if (nextIndex < 0 || nextIndex >= collection.length) return

    collection.remove(section)
    collection.add(section, { at: nextIndex })

    editorInstance.current.select(section)
    refreshSections()
  }

  const findFormAncestor = (component) => {
    let current = component

    while (current) {
      if ((current.get?.('tagName') || '').toLowerCase() === 'form') {
        return current
      }
      current = current.parent?.()
    }

    return null
  }

  const getFormDescendants = (component, result = []) => {
    const children = component?.components?.()?.models || []

    children.forEach(child => {
      result.push(child)
      getFormDescendants(child, result)
    })

    return result
  }

  // SAVE THIS PAGE'S DRAFT TO LOCAL STORAGE AND MONGODB
  const persistDraft = async () => {
    const editor = editorInstance.current
    if (!editor) return false

    if (!pageId) {
      console.error('LeadFlow save error: pageId is missing.')
      setSaveStatus('Save failed')
      return false
    }

    const html = editor.getHtml()
    const css = editor.getCss()
    const seo = seoSettingsRef.current

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ html, css, seoSettings: seo })
      )
    } catch (storageError) {
      console.warn('LeadFlow local backup could not be saved:', storageError)
    }

    try {
      setSaveStatus('Saving to database…')

      const response = await fetch(
        `${API_BASE}/api/pages/${encodeURIComponent(pageId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            html,
            css,
            settings: { seo },
          }),
        }
      )

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.message || 'Database save failed.')
      }

      setSaveStatus('Saved to database')
      return true
    } catch (error) {
      console.error('LeadFlow database save error:', error)
      setSaveStatus('Save failed')
      return false
    }
  }

  // EDITOR INITIALIZATION
 useEffect(() => {
    if (!editorElement.current || editorInstance.current) return

    let cleanupEditor = null
    let cancelled = false

    const initializeEditor = async () => {
      try {
        const { default: grapesjs } = await import('grapesjs')

        // Load the saved page from the database, so it opens on any
        // device. If the server is unreachable we fall back to the
        // copy stored in this browser.
        let databaseDraft = null

        if (pageId) {
          try {
            const response = await fetch(
              `${API_BASE}/api/pages/${encodeURIComponent(pageId)}`
            )

            if (response.ok) {
              const savedPage = await response.json()

              if (
                typeof savedPage.html === 'string' &&
                savedPage.html.trim().length > 0
              ) {
                databaseDraft = {
                  html: savedPage.html,
                  css: typeof savedPage.css === 'string' ? savedPage.css : '',
                  seoSettings: savedPage.settings?.seo || null,
                }
              }
            }
          } catch (error) {
            console.warn('Could not load the page from the database:', error)
          }
        }

        if (cancelled || !editorElement.current) return

    // GrapesJS renders the page inside its own iframe. The iframe width is
    // set by the selected device, so the page's @media rules react correctly.
    const editor = grapesjs.init({
      container: editorElement.current,
      height: '100%',
      width: '100%',
      storageManager: false,
      panels: { defaults: [] },
      canvas: { styles: [GOOGLE_FONTS_URL] },

      deviceManager: {
        devices: [
          {
            // No width = the frame uses the full available canvas width.
            name: 'Desktop',
          },
          {
            name: 'Tablet',
            width: '768px',
            widthMedia: '768px',
          },
          {
            name: 'Mobile',
            width: '375px',
            widthMedia: '375px',
          },
        ],
      },

      blockManager: {
        appendTo: '#lf-blocks',
        blocks: [
          {
            id: 'section',
            label: 'Section',
            category: 'Layout',
            content: '<section style="padding:40px 20px;min-height:150px;"><h2>New Section</h2><p>Add your content here.</p></section>',
          },
          {
            id: 'heading',
            label: 'Heading',
            category: 'Content',
            content: '<h2 style="font-size:32px;font-weight:700;">Your Heading</h2>',
          },
          {
            id: 'text',
            label: 'Text',
            category: 'Content',
            content: '<p style="font-size:16px;line-height:1.6;">Write your text here.</p>',
          },
          {
            id: 'button',
            label: 'Button',
            category: 'Content',
            content: '<a href="#" style="display:inline-block;padding:13px 25px;background:#8b5cf6;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">Get Started</a>',
          },
          {
            id: 'image',
            label: 'Image',
            category: 'Content',
            content: {
              type: 'image',
              style: {
                width: '100%',
                'max-width': '600px',
                height: 'auto',
              },
            },
          },
          {
            id: 'columns',
            label: '2 Columns',
            category: 'Layout',
            content: `<div style="display:flex;gap:20px;flex-wrap:wrap;">
              <div style="flex:1;min-width:150px;padding:20px;background:#f1f5f9;color:#111827;">Column 1</div>
              <div style="flex:1;min-width:150px;padding:20px;background:#e2e8f0;color:#111827;">Column 2</div>
            </div>`,
          },
          {
            id: 'lead-form',
            label: 'Lead Form',
            category: 'Forms',
            content: `<form data-leadflow-form="true" style="padding:24px;background:#f8fafc;color:#111827;border-radius:12px;max-width:420px;">
              <h3 style="margin-top:0;">Get in touch</h3>
              <input type="text" name="fullName" placeholder="Your name" style="display:block;width:100%;padding:12px;margin:10px 0;border:1px solid #cbd5e1;border-radius:6px;">
              <input type="email" name="email" placeholder="Email address" style="display:block;width:100%;padding:12px;margin:10px 0;border:1px solid #cbd5e1;border-radius:6px;">
              <input type="tel" name="phone" placeholder="Phone number" style="display:block;width:100%;padding:12px;margin:10px 0;border:1px solid #cbd5e1;border-radius:6px;">
              <button type="submit" style="padding:12px 20px;background:#7c3aed;color:white;border:0;border-radius:6px;">Submit</button>
            </form>`,
          },
          {
            id: 'html5-video',
            label: 'HTML5 Video',
            category: 'Media',
            content: {
              type: 'video',
              src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
              controls: true,
              loop: false,
              muted: false,
              autoplay: false,
              style: {
                width: '100%',
                'max-width': '720px',
                height: 'auto',
                'min-height': '220px',
                'background-color': '#111827',
                'border-radius': '12px',
              },
            },
          },
          {
            id: 'youtube-video',
            label: 'YouTube Video',
            category: 'Media',
            content: {
              type: 'video',
              provider: 'yt',
              videoId: 'ysz5S6PUM-U',
              style: {
                width: '100%',
                'max-width': '720px',
                height: '405px',
                'max-height': '56.25vw',
                'border-radius': '12px',
              },
            },
          },
          {
            id: 'feature-grid',
            label: 'Feature Grid',
            category: 'Advanced',
            content: `<section style="padding:64px 24px;background:#f8fafc;color:#111827;font-family:Arial,sans-serif;">
              <div style="max-width:1100px;margin:0 auto;text-align:center;">
                <p style="margin:0 0 10px;color:#7c3aed;font-weight:700;text-transform:uppercase;letter-spacing:2px;font-size:12px;">Why choose us</p>
                <h2 style="font-size:34px;margin:0 0 12px;">Everything you need to grow</h2>
                <p style="color:#64748b;margin:0 auto 32px;max-width:620px;line-height:1.7;">Show visitors the value of your product with a clear set of benefits.</p>
                <div class="lf-content-grid" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;text-align:left;">
                  <div style="padding:24px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;"><div style="font-size:28px;">⚡</div><h3 style="margin:14px 0 8px;">Fast & simple</h3><p style="color:#64748b;line-height:1.6;margin:0;">Make everyday work easier with a smooth experience.</p></div>
                  <div style="padding:24px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;"><div style="font-size:28px;">🔒</div><h3 style="margin:14px 0 8px;">Secure by design</h3><p style="color:#64748b;line-height:1.6;margin:0;">Give customers confidence at every step.</p></div>
                  <div style="padding:24px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;"><div style="font-size:28px;">💬</div><h3 style="margin:14px 0 8px;">Helpful support</h3><p style="color:#64748b;line-height:1.6;margin:0;">Let people know help is available when they need it.</p></div>
                </div>
              </div>
            </section>`,
          },
          {
            id: 'testimonial',
            label: 'Testimonial',
            category: 'Advanced',
            content: `<section style="padding:56px 24px;background:#ede9fe;color:#1e1b4b;text-align:center;font-family:Arial,sans-serif;">
              <div style="max-width:760px;margin:0 auto;">
                <div style="font-size:30px;color:#7c3aed;">★★★★★</div>
                <blockquote style="font-size:24px;line-height:1.55;font-weight:600;margin:18px 0;">“This made the whole process easier. The experience was smooth, clear and genuinely helpful.”</blockquote>
                <p style="margin:0;font-weight:700;">Alex Morgan</p>
                <p style="margin:5px 0 0;color:#6b7280;font-size:14px;">Customer · Example Company</p>
              </div>
            </section>`,
          },
          {
            id: 'pricing-card',
            label: 'Pricing Card',
            category: 'Advanced',
            content: `<section style="padding:44px 20px;background:#f8fafc;font-family:Arial,sans-serif;color:#111827;">
              <div style="max-width:360px;margin:0 auto;padding:30px;background:#fff;border:1px solid #ddd6fe;border-radius:18px;box-shadow:0 12px 35px rgba(30,27,75,.08);">
                <p style="color:#7c3aed;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;font-size:12px;margin:0;">Popular plan</p>
                <h2 style="font-size:25px;margin:12px 0 4px;">Growth</h2>
                <p style="color:#64748b;margin:0;">For teams ready to grow</p>
                <p style="font-size:42px;font-weight:800;margin:22px 0;">$29<span style="font-size:15px;color:#64748b;font-weight:400;"> / month</span></p>
                <ul style="padding-left:20px;line-height:2.1;color:#334155;"><li>All essential features</li><li>Priority support</li><li>Advanced reports</li></ul>
                <a href="#" style="display:block;text-align:center;padding:14px;background:#7c3aed;color:#fff;text-decoration:none;border-radius:9px;font-weight:700;margin-top:22px;">Choose this plan</a>
                <p style="font-size:12px;color:#94a3b8;text-align:center;margin:12px 0 0;">Replace this sample price and features.</p>
              </div>
            </section>`,
          },
          {
            id: 'faq-accordion',
            label: 'FAQ Accordion',
            category: 'Advanced',
            content: `<section style="padding:56px 24px;background:#fff;color:#111827;font-family:Arial,sans-serif;">
              <div style="max-width:760px;margin:0 auto;">
                <h2 style="font-size:32px;text-align:center;margin:0 0 28px;">Frequently asked questions</h2>
                <details open style="padding:18px 0;border-bottom:1px solid #e2e8f0;">
                  <summary style="font-weight:700;cursor:pointer;">How does it work?</summary>
                  <p style="color:#64748b;line-height:1.7;margin:12px 0 0;">Explain how your product or service works in a few simple sentences.</p>
                </details>
                <details style="padding:18px 0;border-bottom:1px solid #e2e8f0;">
                  <summary style="font-weight:700;cursor:pointer;">Can I get support?</summary>
                  <p style="color:#64748b;line-height:1.7;margin:12px 0 0;">Add your support hours and the best way to contact your team.</p>
                </details>
                <details style="padding:18px 0;border-bottom:1px solid #e2e8f0;">
                  <summary style="font-weight:700;cursor:pointer;">What is your refund policy?</summary>
                  <p style="color:#64748b;line-height:1.7;margin:12px 0 0;">Describe your actual refund or cancellation policy here.</p>
                </details>
              </div>
            </section>`,
          },
          {
            id: 'cta-banner',
            label: 'CTA Banner',
            category: 'Advanced',
            content: `<section style="padding:64px 24px;background:linear-gradient(120deg,#312e81,#7c3aed);color:#fff;text-align:center;font-family:Arial,sans-serif;border-radius:16px;">
              <div style="max-width:760px;margin:0 auto;">
                <h2 style="font-size:36px;margin:0 0 14px;">Ready to take the next step?</h2>
                <p style="font-size:17px;line-height:1.7;color:#ede9fe;margin:0 auto 25px;">Give visitors one clear reason to act today.</p>
                <a href="#" style="display:inline-block;padding:14px 28px;background:#fff;color:#5b21b6;text-decoration:none;border-radius:9px;font-weight:700;">Get started now →</a>
              </div>
            </section>`,
          },
          {
            id: 'stats-row',
            label: 'Stats Row',
            category: 'Advanced',
            content: `<section style="padding:42px 20px;background:#111827;color:#fff;font-family:Arial,sans-serif;">
              <div class="lf-content-grid lf-stats-grid" style="max-width:1000px;margin:0 auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;text-align:center;">
                <div><strong style="display:block;font-size:34px;color:#a78bfa;">10k+</strong><span style="color:#cbd5e1;font-size:14px;">Happy customers</span></div>
                <div><strong style="display:block;font-size:34px;color:#a78bfa;">98%</strong><span style="color:#cbd5e1;font-size:14px;">Satisfaction</span></div>
                <div><strong style="display:block;font-size:34px;color:#a78bfa;">24/7</strong><span style="color:#cbd5e1;font-size:14px;">Support</span></div>
              </div>
            </section>`,
          },
          {
            id: 'logo-strip',
            label: 'Logo Strip',
            category: 'Advanced',
            content: `<section style="padding:34px 20px;background:#fff;color:#64748b;text-align:center;font-family:Arial,sans-serif;">
              <p style="font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;margin:0 0 20px;">Trusted by growing teams</p>
              <div style="max-width:900px;margin:0 auto;display:flex;flex-wrap:wrap;justify-content:space-around;align-items:center;gap:24px;">
                <strong style="font-size:21px;color:#334155;">NORTHSTAR</strong>
                <strong style="font-size:21px;color:#334155;">vertex</strong>
                <strong style="font-size:21px;color:#334155;">orbit</strong>
                <strong style="font-size:21px;color:#334155;">PULSE</strong>
              </div>
            </section>`,
          },
          {
            id: 'form-container',
            label: 'Lead Form Container',
            category: 'Forms',
            content: `<form data-leadflow-form="true" style="max-width:520px;margin:20px auto;padding:28px;background:#ffffff;color:#111827;border:1px solid #e2e8f0;border-radius:16px;font-family:Arial,sans-serif;box-shadow:0 12px 35px rgba(15,23,42,.08);">
              <h2 style="margin:0 0 8px;font-size:26px;">Get in touch</h2>
              <p style="margin:0 0 22px;color:#64748b;line-height:1.6;">Fill in your details and our team will contact you.</p>
              <div style="margin-bottom:16px;"><label style="display:block;margin-bottom:7px;font-size:14px;font-weight:600;">Full name *</label><input type="text" name="fullName" placeholder="Enter your full name" required style="box-sizing:border-box;width:100%;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;"></div>
              <div style="margin-bottom:16px;"><label style="display:block;margin-bottom:7px;font-size:14px;font-weight:600;">Email address *</label><input type="email" name="email" placeholder="you@example.com" required style="box-sizing:border-box;width:100%;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;"></div>
              <div style="margin-bottom:18px;"><label style="display:block;margin-bottom:7px;font-size:14px;font-weight:600;">Phone number</label><input type="tel" name="phone" placeholder="+91 98765 43210" style="box-sizing:border-box;width:100%;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;"></div>
              <button type="submit" style="width:100%;padding:14px 20px;background:#7c3aed;color:#fff;border:0;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer;">Submit</button>
            </form>`,
          },
          {
            id: 'form-text-field',
            label: 'Text Field',
            category: 'Forms',
            content: `<div style="margin:12px 0;font-family:Arial,sans-serif;"><label style="display:block;margin-bottom:7px;font-size:14px;font-weight:600;color:#111827;">Full name *</label><input type="text" name="fullName" placeholder="Enter your name" required style="box-sizing:border-box;width:100%;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;"></div>`,
          },
          {
            id: 'form-email-field',
            label: 'Email Field',
            category: 'Forms',
            content: `<div style="margin:12px 0;font-family:Arial,sans-serif;"><label style="display:block;margin-bottom:7px;font-size:14px;font-weight:600;color:#111827;">Email address *</label><input type="email" name="email" placeholder="you@example.com" required style="box-sizing:border-box;width:100%;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;"></div>`,
          },
          {
            id: 'form-phone-field',
            label: 'Phone Field',
            category: 'Forms',
            content: `<div style="margin:12px 0;font-family:Arial,sans-serif;"><label style="display:block;margin-bottom:7px;font-size:14px;font-weight:600;color:#111827;">Phone number</label><input type="tel" name="phone" placeholder="+91 98765 43210" style="box-sizing:border-box;width:100%;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;"></div>`,
          },
          {
            id: 'form-textarea-field',
            label: 'Message Field',
            category: 'Forms',
            content: `<div style="margin:12px 0;font-family:Arial,sans-serif;"><label style="display:block;margin-bottom:7px;font-size:14px;font-weight:600;color:#111827;">Your message</label><textarea name="message" rows="4" placeholder="Write your message..." style="box-sizing:border-box;width:100%;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;resize:vertical;"></textarea></div>`,
          },
          {
            id: 'form-select-field',
            label: 'Dropdown',
            category: 'Forms',
            content: `<div style="margin:12px 0;font-family:Arial,sans-serif;"><label style="display:block;margin-bottom:7px;font-size:14px;font-weight:600;color:#111827;">Choose an option</label><select name="interest" style="box-sizing:border-box;width:100%;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;font-size:15px;"><option value="">Select one</option><option value="option-1">Option 1</option><option value="option-2">Option 2</option><option value="option-3">Option 3</option></select></div>`,
          },
          {
            id: 'form-checkbox-field',
            label: 'Checkbox',
            category: 'Forms',
            content: `<label style="display:flex;align-items:center;gap:9px;margin:12px 0;font-family:Arial,sans-serif;font-size:14px;color:#111827;"><input type="checkbox" name="consent" value="yes" required style="width:16px;height:16px;"> I agree to be contacted about this offer.</label>`,
          },
          {
            id: 'form-radio-field',
            label: 'Radio Options',
            category: 'Forms',
            content: `<fieldset style="margin:12px 0;padding:14px;border:1px solid #cbd5e1;border-radius:8px;font-family:Arial,sans-serif;color:#111827;"><legend style="padding:0 5px;font-size:14px;font-weight:600;">Preferred contact method</legend><label style="display:inline-flex;align-items:center;gap:7px;margin:7px 14px 7px 0;font-size:14px;"><input type="radio" name="contactMethod" value="email"> Email</label><label style="display:inline-flex;align-items:center;gap:7px;margin:7px 0;font-size:14px;"><input type="radio" name="contactMethod" value="phone"> Phone</label></fieldset>`,
          },
          {
            id: 'form-submit-button',
            label: 'Submit Button',
            category: 'Forms',
            content: `<button type="submit" style="display:block;width:100%;margin:14px 0;padding:14px 20px;background:#7c3aed;color:#fff;border:0;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer;">Send my details</button>`,
          },
          {
            id: 'divider',
            label: 'Divider',
            category: 'Layout',
            content: '<hr style="border:0;border-top:1px solid #cbd5e1;margin:24px 0;">',
          },
          {
            id: 'spacer',
            label: 'Spacer',
            category: 'Layout',
            content: '<div style="height:50px;"></div>',
          },
        ],
      },

      styleManager: {
        appendTo: '#lf-styles',
        sectors: [
          {
            name: 'Dimension',
            open: true,
            buildProps: ['width', 'min-height', 'padding', 'margin'],
          },
          {
            name: 'Typography',
            open: false,
            buildProps: [
              'font-family',
              'font-size',
              'font-weight',
              'letter-spacing',
              'line-height',
              'text-align',
            ],
          },
          {
            name: 'Decorations',
            open: false,
            buildProps: [
              'background-color',
              'color',
              'border',
              'border-radius',
              'box-shadow',
            ],
          },
        ],
      },
    })

    editorInstance.current = editor

    // Builder-only layout fixes inside the GrapesJS canvas iframe.
    const applyCanvasLayoutStyles = () => {
      const frame = editorElement.current?.querySelector('iframe.gjs-frame')
      const frameDocument = frame?.contentDocument
      if (!frameDocument?.head) return

      let styleElement = frameDocument.getElementById('leadflow-canvas-layout-fixes')
      if (!styleElement) {
        styleElement = frameDocument.createElement('style')
        styleElement.id = 'leadflow-canvas-layout-fixes'
        frameDocument.head.appendChild(styleElement)
      }

      styleElement.textContent = `
        *, *::before, *::after { box-sizing: border-box; }
        html, body { width: 100%; min-height: 100%; margin: 0; overflow-x: hidden; }
        img, video, iframe { max-width: 100%; }
        .lf-content-grid {
          display: grid !important;
          width: 100%;
          grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
          align-items: stretch;
          gap: 18px;
        }
        .lf-content-grid > * { min-width: 0; max-width: 100%; }
        @media (max-width: 900px) {
          .lf-content-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        }
        @media (max-width: 560px) {
          .lf-content-grid { grid-template-columns: minmax(0, 1fr) !important; }
        }
      `
    }

    // GrapesJS sizes the frame by itself when the device changes, so we only
    // need to re-apply our layout styles whenever the frame (re)loads.
    editor.on('load', applyCanvasLayoutStyles)
    editor.on('canvas:frame:load', applyCanvasLayoutStyles)
    requestAnimationFrame(applyCanvasLayoutStyles)

    // Recover only the draft belonging to this page.
    let draftRecovered = false

    try {
      const savedDraft = databaseDraft
        ? JSON.stringify(databaseDraft)
        : localStorage.getItem(storageKey)

      if (savedDraft) {
        const draft = JSON.parse(savedDraft)

        if (typeof draft.html === 'string' && draft.html.trim().length > 0) {
          editor.setComponents(draft.html)
          editor.setStyle(typeof draft.css === 'string' ? draft.css : '')

          if (draft.seoSettings && typeof draft.seoSettings === 'object') {
            setSeoSettings(current => ({
              ...current,
              ...draft.seoSettings,
            }))
          }

          draftRecovered = true
          setSaveStatus(
            databaseDraft ? 'Loaded from database' : 'Draft recovered'
          )
        }
      }
    } catch (error) {
      console.error('Draft recovery failed:', error)
      setSaveStatus('Recovery failed')
    }

    // Fresh page gets a fresh starter design.
    if (!draftRecovered) {
      editor.setComponents(`
        <section style="padding:80px 25px;text-align:center;background:#111827;color:#ffffff;">
          <h1 style="font-size:48px;font-weight:800;margin:0 0 18px;">Build Your Next Big Idea</h1>
          <p style="font-size:18px;line-height:1.6;max-width:650px;margin:0 auto 28px;">
            Create a beautiful landing page and turn visitors into customers.
          </p>
          <a href="#" style="display:inline-block;padding:14px 28px;background:#8b5cf6;color:white;border-radius:8px;text-decoration:none;font-weight:700;">
            Get Started
          </a>
        </section>
      `)
    }

    editor.setDevice('Desktop')
    deviceRef.current = 'Desktop'
    setDevice('Desktop')

    const updateSelection = (component) => {
      const tag = component?.get?.('tagName')?.toLowerCase()

      // Show the real colours of the selected element in the colour panels.
      const el = component?.getEl?.()
      const view = el?.ownerDocument?.defaultView
      if (el && view) {
        const cs = view.getComputedStyle(el)
        const textHex = rgbToHex(cs.color)
        const bgHex = rgbToHex(cs.backgroundColor)
        if (textHex) setSelectedTextColor(textHex)
        if (bgHex) setSelectedBgColor(bgHex)
      }

      const isImage = component &&
        (component.is?.('image') || tag === 'img')

      const isLink = component && ['a', 'button'].includes(tag)

      const isVideo = component &&
        (tag === 'video' || tag === 'iframe' || component.get('type') === 'video')

      const isFormField = component &&
        ['input', 'textarea', 'select'].includes(tag)

      const formAncestor = component ? findFormAncestor(component) : null
      setSelectedFormContainer(formAncestor)

      if (formAncestor) {
        const formAttributes = formAncestor.getAttributes() || {}

        const submitButton = getFormDescendants(formAncestor).find(item => {
          const itemTag = (item.get('tagName') || '').toLowerCase()
          const attrs = item.getAttributes?.() || {}
          return itemTag === 'button' && attrs.type === 'submit'
        })

        const submitContent = submitButton?.get('content') ||
          submitButton?.components?.()?.models
            ?.map(item => item.get('content') || '')
            .join('') ||
          'Submit'

        setFormSubmitText(submitContent)

        setFormSuccessMessage(
          formAttributes['data-success-message'] ||
          'Thank you! Your details have been submitted successfully.'
        )
      }

      const isText = component &&
        ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'label', 'li'].includes(tag)

      setSelectedImage(Boolean(isImage))
      setSelectedLink(Boolean(isLink))
      setSelectedText(Boolean(isText))
      setSelectedVideo(Boolean(isVideo))
      setSelectedFormField(Boolean(isFormField))

      if (isFormField) {
        const attributes = component.getAttributes() || {}
        const parent = component.parent?.()

        const labelComponent = parent?.components?.()?.models?.find(
          item => item.get('tagName')?.toLowerCase() === 'label'
        )

        const labelText = labelComponent?.get('content') ||
          labelComponent?.components?.()?.models
            ?.map(item => item.get('content') || '')
            .join('') ||
          ''

        setFormSettings({
          label: labelText.replace(/\s*\*\s*$/, '').trim(),
          placeholder: attributes.placeholder || '',
          name: attributes.name || '',
          type: attributes.type || (
            tag === 'textarea' ? 'textarea' :
            tag === 'select' ? 'select' : 'text'
          ),
          required: Object.prototype.hasOwnProperty.call(attributes, 'required'),
        })

        if (tag === 'select') {
          const options = component.components()?.models || []

          setFormOptionsText(
            options.map(option => {
              const attrs = option.getAttributes?.() || {}
              const value = attrs.value

              return value === undefined || value === null
                ? option.get('content') || ''
                : value
            })
              .filter(value => String(value).trim() !== '')
              .join('\n')
          )
        } else {
          setFormOptionsText('')
        }
      }

      if (isVideo) {
        const attributes = component.getAttributes() || {}
        const ytId = component.get('videoId')
        setVideoUrl(
          component.get('provider') === 'yt' && ytId
            ? `https://www.youtube.com/watch?v=${ytId}`
            : component.get('src') || attributes.src || ''
        )
      }

      if (isImage) {
        const styles = component.getStyle() || {}

        setImageSettings({
          width: styles.width || '100%',
          height: styles.height || 'auto',
          fit: styles['object-fit'] || 'contain',
          radius: styles['border-radius'] || '0px',
        })
      }

      if (isLink) {
        const attributes = component.getAttributes() || {}
        const styles = component.getStyle() || {}

        setLinkSettings({
          text: component.get('content') ||
            component.components()?.models
              ?.map(item => item.get('content') || '')
              .join('') ||
            '',
          url: attributes.href || '',
          newTab: attributes.target === '_blank',
          background: styles['background-color'] || '#8b5cf6',
          color: styles.color || '#ffffff',
          padding: styles.padding || '13px 25px',
          radius: styles['border-radius'] || '8px',
        })
      }

      if (isText) {
        setTextContent(
          component.get('content') ||
          component.components()?.models
            ?.map(item => item.get('content') || '')
            .join('') ||
          ''
        )

        const styles = component.getStyle() || {}

        setTypography({
          fontFamily: styles['font-family'] || 'Inter',
          fontSize: styles['font-size'] || '18px',
          fontWeight: styles['font-weight'] || '400',
          lineHeight: styles['line-height'] || '1.6',
          letterSpacing: styles['letter-spacing'] || '0px',
          textAlign: styles['text-align'] || 'left',
          textTransform: styles['text-transform'] || 'none',
          fontStyle: styles['font-style'] || 'normal',
          textDecoration: styles['text-decoration'] || 'none',
        })
      }
    }

    const handleDeselect = () => {
      setSelectedImage(false)
      setSelectedLink(false)
      setSelectedText(false)
      setSelectedVideo(false)
      setSelectedFormField(false)
      setSelectedFormContainer(null)
      setFormOptionsText('')
      setVideoUrl('')
      setTextContent('')
    }

    const handleAutoSave = () => {
      setSaveStatus('Saving…')

      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current)
      }

      autoSaveTimer.current = setTimeout(() => {
        persistDraft()
      }, 1000)
    }

    const handleComponentDoubleClick = (component) => {
      const tag = component?.get?.('tagName')?.toLowerCase()

      if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'label', 'li'].includes(tag)) {
        editor.select(component)
        editor.runCommand('core:component-edit')
      }
    }

    editor.on('component:selected', updateSelection)
    editor.on('component:selected', refreshSections)
    editor.on('component:deselected', handleDeselect)
    editor.on('component:deselected', refreshSections)
    editor.on('component:dblclick', handleComponentDoubleClick)
    editor.on('update', handleAutoSave)
    editor.on('update', refreshSections)

    refreshSections()

    cleanupEditor = () => {
      editor.off('component:selected', updateSelection)
      editor.off('component:selected', refreshSections)
      editor.off('component:deselected', handleDeselect)
      editor.off('component:deselected', refreshSections)
      editor.off('component:dblclick', handleComponentDoubleClick)
      editor.off('load', applyCanvasLayoutStyles)
      editor.off('canvas:frame:load', applyCanvasLayoutStyles)
      editor.off('update', handleAutoSave)
      editor.off('update', refreshSections)

      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current)
        autoSaveTimer.current = null
      }

      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({
            html: editor.getHtml(),
            css: editor.getCss(),
            seoSettings: seoSettingsRef.current,
          })
        )
      } catch (error) {
        console.error('Final draft save failed:', error)
      }
      editor.destroy()
      editorInstance.current = null
    }
      } catch (error) {
        console.error('GrapesJS initialization failed:', error)
        setSaveStatus('Editor failed to load')
      }
    }

    initializeEditor()

    return () => {
      cancelled = true
      cleanupEditor?.()
    }
  }, [pageId])

  // IMPORT A PUBLIC WEBSITE INTO THE GRAPESJS CANVAS
  const importWebsite = async () => {
    const value = importUrl.trim()

    if (!value) {
      setImportMessage('Paste a website URL first.')
      return
    }

    let parsed

    try {
      parsed = new URL(value)
    } catch {
      setImportMessage('Enter a complete URL, for example https://example.com')
      return
    }

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      setImportMessage('Only public HTTP or HTTPS websites are supported.')
      return
    }

    setImportingUrl(true)
    setImportMessage('Fetching and cleaning the webpage…')

    try {
      const response = await fetch(`${API_BASE}/api/import-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: parsed.href }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Website import failed.')
      }

      const parser = new DOMParser()
      const importedDocument = parser.parseFromString(
        result.html || '',
        'text/html'
      )

      const importedBody = importedDocument.body?.innerHTML?.trim()

      if (!importedBody) {
        throw new Error('No editable page content was found on this website.')
      }

      const importedCss = Array.from(
        importedDocument.querySelectorAll('style')
      )
        .map(style => style.textContent || '')
        .join('\n')

      const bodyStyle = importedDocument.body.getAttribute('style')

      const editor = editorInstance.current

      if (!editor) {
        throw new Error('The visual editor is not ready yet.')
      }

      if (!window.confirm(
        'Import this website into your current canvas? Your current canvas content will be replaced. Save a copy first if you need it.'
      )) {
        return
      }

      editor.setComponents(importedBody)
      editor.setStyle(
        importedCss + (bodyStyle ? `\nbody{${bodyStyle}}` : '')
      )

      requestAnimationFrame(() => {
        const frame = editorElement.current?.querySelector('iframe.gjs-frame')
        const frameDocument = frame?.contentDocument
        if (frameDocument?.head) {
          let styleElement = frameDocument.getElementById('leadflow-canvas-layout-fixes')
          if (!styleElement) {
            styleElement = frameDocument.createElement('style')
            styleElement.id = 'leadflow-canvas-layout-fixes'
            frameDocument.head.appendChild(styleElement)
          }
          styleElement.textContent = `.lf-content-grid { display:grid !important; width:100%; grid-template-columns:repeat(3,minmax(0,1fr)) !important; gap:18px; } .lf-content-grid > * { min-width:0; max-width:100%; } @media(max-width:900px){.lf-content-grid{grid-template-columns:repeat(2,minmax(0,1fr)) !important;}} @media(max-width:560px){.lf-content-grid{grid-template-columns:minmax(0,1fr) !important;}}`
        }
      })

      setSeoSettings(current => ({
        ...current,
        title: result.title || current.title,
      }))

      setImportMessage(
        'Website imported! You can now edit its sections, text, images and styles.'
      )

      setSaveStatus('Saving…')

      setTimeout(() => persistDraft(), 300)
      refreshSections()
    } catch (error) {
      setImportMessage(error.message || 'Unable to import this website.')
    } finally {
      setImportingUrl(false)
    }
  }

  // DEVICE CONTROLS
  // GrapesJS resizes the canvas frame itself, so the page's @media rules
  // react to the real device width (Desktop = full, Tablet 768, Mobile 375).
  const changeDevice = (name) => {
    const editor = editorInstance.current
    if (!editor) return

    deviceRef.current = name
    editor.setDevice(name)
    setDevice(name)
  }

  // COLOUR SETTINGS
  const applyColor = (property, color) => {
    const selected = editorInstance.current?.getSelected()

    if (!selected) {
      showToast('Please select an element on the canvas first.', 'error')
      return
    }

    selected.addStyle({ [property]: color })

    if (property === 'color') setSelectedTextColor(color)
    if (property === 'background-color') setSelectedBgColor(color)
  }

  const renderPalette = (colors, property, selectedColor) => (
    <div className="lf-color-grid">
      {colors.map(color => (
        <button
          key={color}
          type="button"
          title={color}
          aria-label={`Apply ${color}`}
          className={`lf-color-swatch ${selectedColor === color ? 'selected' : ''}`}
          style={{ backgroundColor: color }}
          onClick={() => applyColor(property, color)}
        />
      ))}
    </div>
  )

  // IMAGE UPLOAD
  const uploadImages = (event) => {
    const files = Array.from(event.target.files || [])

    const validFiles = files.filter(file =>
      ['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)
    )

    validFiles.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        showToast(`${file.name} is larger than 5 MB and was skipped.`, 'error')
        return
      }

      const reader = new FileReader()

      reader.onload = () => {
        setUploadedImages(current => [
          ...current,
          {
            id: `${Date.now()}-${Math.random()}`,
            name: file.name,
            src: reader.result,
          },
        ])
      }

      reader.readAsDataURL(file)
    })

    event.target.value = ''
  }

  const insertImage = (image) => {
    const editor = editorInstance.current
    if (!editor) return

    const selected = editor.getSelected()
    const tag = selected?.get?.('tagName')?.toLowerCase()

    if (selected && (selected.is?.('image') || tag === 'img')) {
      selected.addAttributes({
        src: image.src,
        alt: image.name,
      })
    } else {
      const imageComponent = {
        type: 'image',
        attributes: {
          src: image.src,
          alt: image.name,
        },
        style: {
          width: '100%',
          'max-width': '600px',
          height: 'auto',
          display: 'block',
          margin: 'auto',
        },
      }

      const canAppend = selected &&
        ['section', 'div', 'article', 'main'].includes(tag)

      if (canAppend) {
        selected.append(imageComponent)
      } else {
        editor.getWrapper().append(imageComponent)
      }
    }
  }

  const removeImage = (imageId) => {
    setUploadedImages(current =>
      current.filter(image => image.id !== imageId)
    )
  }

  // FORM FIELD SETTINGS
  const updateFormSetting = (field, value) => {
    setFormSettings(current => ({
      ...current,
      [field]: value,
    }))

    const selected = editorInstance.current?.getSelected()
    if (!selected) return

    const tag = selected.get('tagName')?.toLowerCase()
    const attributes = { ...(selected.getAttributes() || {}) }

    if (field === 'placeholder') {
      if (value) attributes.placeholder = value
      else delete attributes.placeholder

      selected.addAttributes(attributes)
    }

    if (field === 'name') {
      if (value) attributes.name = value
      else delete attributes.name

      selected.addAttributes(attributes)
    }

    if (field === 'type' && tag === 'input') {
      attributes.type = value
      selected.addAttributes(attributes)
    }

    if (field === 'required') {
      if (value) attributes.required = 'required'
      else delete attributes.required

      selected.addAttributes(attributes)
    }

    if (field === 'label') {
      const parent = selected.parent?.()

      const labelComponent = parent?.components?.()?.models?.find(
        item => item.get('tagName')?.toLowerCase() === 'label'
      )

      if (labelComponent) {
        labelComponent.components(
          `${value}${formSettings.required ? ' *' : ''}`
        )
      } else if (parent && value) {
        parent.components().add({
          tagName: 'label',
          content: `${value}${formSettings.required ? ' *' : ''}`,
          style: {
            display: 'block',
            'margin-bottom': '7px',
            'font-size': '14px',
            'font-weight': '600',
          },
        }, { at: 0 })
      }
    }

    setSaveStatus('Saving…')
  }

  // FORM BUILDER
  const getActiveForm = () => {
    const editor = editorInstance.current
    const selected = editor?.getSelected()

    return selectedFormContainer || findFormAncestor(selected)
  }

  const updateFormBuilderSetting = (field, value) => {
    const form = getActiveForm()

    if (!form) {
      showToast('Select a form or one of its fields on the canvas first.', 'error')
      return
    }

    if (field === 'successMessage') {
      setFormSuccessMessage(value)
      form.addAttributes({ 'data-success-message': value })
    }

    if (field === 'submitText') {
      setFormSubmitText(value)

      const submitButton = getFormDescendants(form).find(item => {
        const attrs = item.getAttributes?.() || {}

        return (
          (item.get('tagName') || '').toLowerCase() === 'button' &&
          attrs.type === 'submit'
        )
      })

      if (submitButton) {
        submitButton.components(value || 'Submit')
      }
    }

    setSaveStatus('Saving…')
  }

  const addCustomFormField = (kind) => {
    const editor = editorInstance.current
    const form = getActiveForm()

    if (!form) {
      showToast('First click a form field or the form itself on the canvas. Then add fields here.', 'error')
      return
    }

    form.addAttributes({ 'data-leadflow-form': 'true' })

    const uniqueSuffix = Date.now()

    const definitions = {
      text: {
        label: 'Your question',
        name: `customText${uniqueSuffix}`,
        control: `<input type="text" name="customText${uniqueSuffix}" placeholder="Enter your answer" style="box-sizing:border-box;width:100%;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;">`,
        required: false,
      },
      number: {
        label: 'Your number',
        name: `customNumber${uniqueSuffix}`,
        control: `<input type="number" name="customNumber${uniqueSuffix}" placeholder="Enter a number" style="box-sizing:border-box;width:100%;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;">`,
        required: false,
      },
      dropdown: {
        label: 'Choose an option',
        name: `customChoice${uniqueSuffix}`,
        control: `<select name="customChoice${uniqueSuffix}" style="box-sizing:border-box;width:100%;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;font-size:15px;"><option value="">Select one</option><option value="Option 1">Option 1</option><option value="Option 2">Option 2</option><option value="Option 3">Option 3</option></select>`,
        required: false,
      },
      textarea: {
        label: 'Your message',
        name: `customMessage${uniqueSuffix}`,
        control: `<textarea name="customMessage${uniqueSuffix}" rows="4" placeholder="Write your message..." style="box-sizing:border-box;width:100%;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;resize:vertical;"></textarea>`,
        required: false,
      },
      checkbox: {
        label: 'I agree to the terms',
        name: `customConsent${uniqueSuffix}`,
        control: `<div style="display:flex;align-items:center;gap:9px;"><input type="checkbox" name="customConsent${uniqueSuffix}" value="Yes" style="width:16px;height:16px;"><label>I agree to the terms</label></div>`,
        required: false,
        standalone: true,
      },
    }

    const definition = definitions[kind]
    if (!definition) return

    const fieldMarkup = definition.standalone
      ? `<div data-leadflow-field="true" style="margin:12px 0;font-family:Arial,sans-serif;">${definition.control}</div>`
      : `<div data-leadflow-field="true" style="margin:12px 0;font-family:Arial,sans-serif;"><label style="display:block;margin-bottom:7px;font-size:14px;font-weight:600;color:#111827;">${definition.label}</label>${definition.control}</div>`

    const added = form.components().add(fieldMarkup)
    const addedModel = Array.isArray(added) ? added[0] : added

    const dropdownInput = addedModel
      ? getFormDescendants(addedModel).find(
          item => (item.get('tagName') || '').toLowerCase() === 'select'
        )
      : null

    setSelectedFormContainer(form)

    if (kind === 'dropdown' && dropdownInput) {
      editor.select(dropdownInput)
    } else if (addedModel) {
      editor.select(addedModel)
    }

    setSaveStatus('Saving…')
  }

  const applyDropdownOptions = () => {
    const selected = editorInstance.current?.getSelected()

    if (
      !selected ||
      (selected.get('tagName') || '').toLowerCase() !== 'select'
    ) {
      showToast('Select a dropdown field on the canvas first.', 'error')
      return
    }

    const values = formOptionsText
      .split('\n')
      .map(value => value.trim())
      .filter(Boolean)

    if (!values.length) {
      showToast('Add at least one dropdown option.', 'error')
      return
    }

    const escapeText = value => String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')

    selected.components(
      `<option value="">Select one</option>${values.map(value => {
        const safe = escapeText(value)
        return `<option value="${safe}">${safe}</option>`
      }).join('')}`
    )

    setSaveStatus('Saving…')
  }

  const removeSelectedFormField = () => {
    const editor = editorInstance.current
    const form = getActiveForm()
    let selected = editor?.getSelected()

    if (!form || !selected || selected === form) {
      showToast('Select a field inside the form before removing it.', 'error')
      return
    }

    while (selected.parent?.() && selected.parent() !== form) {
      selected = selected.parent()
    }

    if (selected.parent?.() === form) {
      selected.remove()
      editor.select(form)
      setSelectedFormContainer(form)
      setSelectedFormField(false)
      setSaveStatus('Saving…')
    }
  }

  // VIDEO SETTINGS (YouTube uses provider "yt", normal files use "so")
  const updateVideoUrl = (value) => {
    setVideoUrl(value)

    const selected = editorInstance.current?.getSelected()
    if (!selected) return

    const id = getYouTubeId(value)

    if (id) {
      selected.set({ provider: 'yt', videoId: id })
    } else {
      selected.set({ provider: 'so', src: value })
      selected.addAttributes({ src: value })
    }
  }

  const updateImageSetting = (property, value) => {
    const selected = editorInstance.current?.getSelected()
    if (!selected) return

    const styleProperty = {
      width: 'width',
      height: 'height',
      fit: 'object-fit',
      radius: 'border-radius',
    }[property]

    selected.addStyle({ [styleProperty]: value })

    setImageSettings(current => ({
      ...current,
      [property]: value,
    }))
  }

  const replaceSelectedImage = (event) => {
    const file = event.target.files?.[0]
    const selected = editorInstance.current?.getSelected()

    if (!file || !selected) return

    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      showToast('Choose a valid image smaller than 5 MB.', 'error')
      event.target.value = ''
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      selected.addAttributes({
        src: reader.result,
        alt: file.name,
      })
    }

    reader.readAsDataURL(file)
    event.target.value = ''
  }

  const resetImageSettings = () => {
    const defaults = {
      width: '100%',
      height: 'auto',
      fit: 'contain',
      radius: '0px',
    }

    const selected = editorInstance.current?.getSelected()
    if (!selected) return

    selected.addStyle({
      width: defaults.width,
      height: defaults.height,
      'object-fit': defaults.fit,
      'border-radius': defaults.radius,
    })

    setImageSettings(defaults)
  }

  // BUTTON AND LINK SETTINGS
  const updateLinkField = (property, value) => {
    setLinkSettings(current => ({
      ...current,
      [property]: value,
    }))
  }

  const applyLinkSettings = () => {
    const selected = editorInstance.current?.getSelected()
    if (!selected) return

    const tag = selected.get('tagName')?.toLowerCase()
    if (!['a', 'button'].includes(tag)) return

    const attributes = { ...selected.getAttributes() }

    if (tag === 'a') {
      attributes.href = linkSettings.url || '#'
      attributes.target = linkSettings.newTab ? '_blank' : '_self'

      if (linkSettings.newTab) {
        attributes.rel = 'noopener noreferrer'
      } else {
        delete attributes.rel
      }
    }

    selected.addAttributes(attributes)

    if (linkSettings.text.trim()) {
      selected.components(linkSettings.text)
    }

    selected.addStyle({
      display: 'inline-block',
      'background-color': linkSettings.background,
      color: linkSettings.color,
      padding: linkSettings.padding,
      'border-radius': linkSettings.radius,
      'text-decoration': 'none',
      cursor: 'pointer',
    })
  }

  const updateLinkColour = (property, value) => {
    updateLinkField(property, value)

    const selected = editorInstance.current?.getSelected()
    if (!selected) return

    const styleProperty = property === 'background'
      ? 'background-color'
      : 'color'

    selected.addStyle({ [styleProperty]: value })
  }

  const resetLinkSettings = () => {
    const defaults = {
      text: 'Get Started',
      url: '#',
      newTab: false,
      background: '#8b5cf6',
      color: '#ffffff',
      padding: '13px 25px',
      radius: '8px',
    }

    setLinkSettings(defaults)

    const selected = editorInstance.current?.getSelected()
    if (!selected) return

    selected.addAttributes({
      href: '#',
      target: '_self',
    })

    selected.components(defaults.text)

    selected.addStyle({
      display: 'inline-block',
      'background-color': defaults.background,
      color: defaults.color,
      padding: defaults.padding,
      'border-radius': defaults.radius,
      'text-decoration': 'none',
    })
  }

  // EDIT TEXT CONTENT DIRECTLY FROM THE SIDEBAR
  const updateTextContent = (value) => {
    setTextContent(value)

    const selected = editorInstance.current?.getSelected()
    if (!selected) return

    selected.set('content', value)
  }

  // ADVANCED TYPOGRAPHY
  const updateTypography = (property, value) => {
    setTypography(current => ({
      ...current,
      [property]: value,
    }))

    const selected = editorInstance.current?.getSelected()
    if (!selected) return

    const styleProperties = {
      fontFamily: 'font-family',
      fontSize: 'font-size',
      fontWeight: 'font-weight',
      lineHeight: 'line-height',
      letterSpacing: 'letter-spacing',
      textAlign: 'text-align',
      textTransform: 'text-transform',
      fontStyle: 'font-style',
      textDecoration: 'text-decoration',
    }

    selected.addStyle({
      [styleProperties[property]]: value,
    })
  }

  const toggleTypography = (property, value) => {
    updateTypography(
      property,
      typography[property] === value
        ? (property === 'fontWeight' ? '400' : 'normal')
        : value
    )
  }

  const resetTypography = () => {
    const defaults = {
      fontFamily: 'Inter',
      fontSize: '18px',
      fontWeight: '400',
      lineHeight: '1.6',
      letterSpacing: '0px',
      textAlign: 'left',
      textTransform: 'none',
      fontStyle: 'normal',
      textDecoration: 'none',
    }

    setTypography(defaults)

    const selected = editorInstance.current?.getSelected()
    if (!selected) return

    selected.addStyle({
      'font-family': defaults.fontFamily,
      'font-size': defaults.fontSize,
      'font-weight': defaults.fontWeight,
      'line-height': defaults.lineHeight,
      'letter-spacing': defaults.letterSpacing,
      'text-align': defaults.textAlign,
      'text-transform': defaults.textTransform,
      'font-style': defaults.fontStyle,
      'text-decoration': defaults.textDecoration,
    })
  }

  // MANUAL SAVE
  const saveDraft = async () => {
    if (autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current)
      autoSaveTimer.current = null
    }

    const success = await persistDraft()

    if (success) {
      showToast('Draft saved to the database!', 'success')
    } else {
      showToast('Could not save. Is your backend running?', 'error')
    }
  }

  // SEO SETTINGS
  const updateSeoSetting = (field, value) => {
    setSeoSettings(current => ({
      ...current,
      [field]: value,
    }))

    setSaveStatus('Saving…')

    if (autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current)
    }

    autoSaveTimer.current = setTimeout(() => {
      persistDraft()
    }, 700)
  }

  const escapeHtmlAttribute = (value = '') => String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  // EXPORT HTML
  const exportHTML = () => {
    const editor = editorInstance.current
    if (!editor) return

    if (/localhost|127\.0\.0\.1/.test(API_BASE)) {
      const ok = window.confirm(
        'Your forms still point to localhost, so they will only work on your computer. Export anyway?'
      )
      if (!ok) return
    }

    const pageIdValue = JSON.stringify(String(pageId || ''))
    const pageNameValue = JSON.stringify(String(pageName || 'Landing Page'))
    const apiBaseValue = JSON.stringify(String(API_BASE).replace(/\/$/, ''))

    const submissionScript = `<script>
(() => {
  const API_BASE = ${apiBaseValue};
  const PAGE_ID = ${pageIdValue};
  const PAGE_NAME = ${pageNameValue};

  document.querySelectorAll('form[data-leadflow-form]').forEach((form) => {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const submitButton = form.querySelector('[type="submit"]');
      const originalText = submitButton ? submitButton.textContent : '';

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Submitting...';
      }

      const formValues = Object.fromEntries(new FormData(form).entries());

      try {
        const response = await fetch(API_BASE + '/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...formValues,
            pageId: PAGE_ID,
            page: PAGE_NAME
          })
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Unable to submit your details.');
        }

        form.reset();

        alert(
          form.getAttribute('data-success-message') ||
          'Thank you! Your details have been submitted successfully.'
        );
      } catch (error) {
        console.error('LeadFlow form submission failed:', error);
        alert('Sorry, your details could not be submitted. Please try again later.');
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = originalText || 'Submit';
        }
      }
    });
  });
})();
</script>`

    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtmlAttribute(seoSettings.title || 'LeadFlow Landing Page')}</title>
<meta name="description" content="${escapeHtmlAttribute(seoSettings.description)}">
${seoSettings.keywords ? `<meta name="keywords" content="${escapeHtmlAttribute(seoSettings.keywords)}">` : ''}
${seoSettings.canonicalUrl ? `<link rel="canonical" href="${escapeHtmlAttribute(seoSettings.canonicalUrl)}">` : ''}
<meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtmlAttribute(seoSettings.ogTitle || seoSettings.title)}">
<meta property="og:description" content="${escapeHtmlAttribute(seoSettings.ogDescription || seoSettings.description)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtmlAttribute(seoSettings.ogTitle || seoSettings.title)}">
<meta name="twitter:description" content="${escapeHtmlAttribute(seoSettings.ogDescription || seoSettings.description)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${GOOGLE_FONTS_URL}" rel="stylesheet">
<style>
${editor.getCss()}
</style>
</head>
<body>
${editor.getHtml()}
${submissionScript}
</body>
</html>`

    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'leadflow-landing-page.html'
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="lf-editor">
      <style>{`
        /* Full-screen editor shell: keep every panel inside the viewport. */
        .lf-editor,
        .lf-editor * {
          box-sizing: border-box;
        }

        .lf-editor {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100vh;
          height: 100dvh;
          min-width: 0;
          min-height: 0;
          overflow: hidden;
          background: #0b0f19;
          color: #e5e7eb;
          font-family: Inter, system-ui, Arial, sans-serif;
        }

        .lf-editor-header {
          position: relative;
          z-index: 2;
          display: flex;
          flex: 0 0 auto;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          width: 100%;
          min-width: 0;
          min-height: 76px;
          padding: 12px 20px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.18);
          background: #0d111c;
        }

        .lf-editor-brand {
          display: flex;
          flex: 1 1 auto;
          align-items: center;
          gap: 14px;
          min-width: 0;
        }

        .lf-editor-brand > div {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
        }

        .lf-editor-brand strong {
          color: #f8fafc;
          font-size: 16px;
          font-weight: 750;
          line-height: 1.25;
        }

        .lf-editor-brand span {
          color: #94a3b8;
          font-size: 12px;
          line-height: 1.35;
        }

        .lf-editor-back {
          display: inline-flex;
          flex: 0 0 40px;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border: 1px solid #293449;
          border-radius: 10px;
          background: #151c2b;
          color: #cbd5e1;
          cursor: pointer;
        }

        .lf-editor-toolbar {
          display: flex;
          flex: 0 1 auto;
          align-items: center;
          justify-content: flex-end;
          gap: 9px;
          min-width: 0;
        }

        .lf-save-status {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-right: 6px;
          color: #a5b4fc;
          font-size: 12px;
          white-space: nowrap;
        }

        .lf-save-dot {
          width: 8px;
          height: 8px;
          flex: 0 0 8px;
          border-radius: 50%;
          background: #f59e0b;
        }

        .lf-save-dot.saved { background: #22c55e; }
        .lf-save-dot.failed { background: #ef4444; }
        .lf-save-dot.saving { background: #f59e0b; }

        .lf-editor-device-controls {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 4px;
          border: 1px solid #293449;
          border-radius: 10px;
          background: #111827;
        }

        .lf-editor-device-controls button,
        .lf-editor-save,
        .lf-editor-export {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 38px;
          padding: 8px 11px;
          border: 1px solid #293449;
          border-radius: 9px;
          background: #151c2b;
          color: #dbe4f0;
          font-size: 12px;
          font-weight: 600;
          line-height: 1;
          white-space: nowrap;
          cursor: pointer;
        }

        .lf-editor-device-controls button { min-width: 36px; padding: 8px; }
        .lf-editor-device-controls button.active {
          border-color: #8b5cf6;
          background: rgba(139, 92, 246, 0.2);
          color: #c4b5fd;
        }

        .lf-editor-save {
          border-color: #6d4bd1;
          background: #6d4bd1;
          color: #fff;
        }

        .lf-editor-export { background: #172033; }

        .lf-editor-workspace {
          display: grid;
          grid-template-columns: 250px minmax(0, 1fr);
          flex: 1 1 auto;
          width: 100%;
          min-width: 0;
          min-height: 0;
          overflow: hidden;
        }

        .lf-editor-sidebar {
          display: flex;
          flex-direction: column;
          gap: 14px;
          width: 250px;
          min-width: 0;
          min-height: 0;
          height: 100%;
          padding: 14px;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          border-right: 1px solid rgba(148, 163, 184, 0.18);
          background: #111827;
          scrollbar-width: thin;
          scrollbar-color: #475569 transparent;
        }

        .lf-editor-panel {
          flex: 0 0 auto;
          width: 100%;
          min-width: 0;
          padding: 12px;
          border: 1px solid rgba(148, 163, 184, 0.16);
          border-radius: 11px;
          background: #151c2b;
          color: #dbe4f0;
        }

        .lf-editor-canvas-area,
        .lf-editor-canvas {
          min-width: 0;
          box-sizing: border-box;
        }

        .lf-editor-canvas-area {
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: 0;
          height: 100%;
          overflow: hidden;
          background: #0b0f19;
        }

        .lf-editor-canvas-label {
          display: flex;
          flex: 0 0 auto;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          min-height: 42px;
          padding: 10px 14px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.14);
          color: #cbd5e1;
          font-size: 12px;
          font-weight: 600;
        }

        .lf-editor-canvas {
          position: relative;
          flex: 1 1 0%;
          width: 100%;
          height: 100%;
          min-height: 0;
          overflow: hidden;
          background: #0b0f19 !important;
        }

        .lf-editor-canvas .gjs-cv-canvas {
          width: 100% !important;
          height: 100% !important;
          top: 0 !important;
          left: 0 !important;
          background: #0b0f19 !important;
          overflow-x: hidden !important;
          overflow-y: auto !important;
        }

        .lf-editor-canvas .gjs-cv-canvas__frames {
          min-height: 100%;
          overflow: visible !important;
          background: #0b0f19 !important;
        }

        /* Centre the device frame (Tablet / Mobile) inside the canvas area. */
        .lf-editor-canvas .gjs-frame-wrapper {
          left: 0;
          right: 0;
          margin-left: auto;
          margin-right: auto;
          max-width: 100%;
        }

        .lf-section-actions {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }

        .lf-section-actions .lf-upload-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-width: 0;
        }

        .lf-section-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 16px;
        }

        .lf-section-list > strong {
          font-size: 12px;
          font-weight: 700;
          color: inherit;
        }

        .lf-section-item {
          display: flex;
          width: 100%;
          flex-direction: column;
          align-items: flex-start;
          gap: 5px;
          padding: 10px 12px;
          border: 1px solid rgba(148, 163, 184, 0.22);
          border-radius: 9px;
          background: rgba(148, 163, 184, 0.06);
          color: inherit;
          cursor: pointer;
          text-align: left;
          transition: border-color 0.2s ease, background 0.2s ease;
        }

        .lf-section-item:hover {
          border-color: rgba(139, 92, 246, 0.65);
        }

        .lf-section-item.active {
          border-color: #8b5cf6;
          background: rgba(139, 92, 246, 0.13);
        }

        .lf-section-item span {
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
        }

        .lf-section-item small {
          display: block;
          width: 100%;
          overflow: hidden;
          color: inherit;
          opacity: 0.68;
          font-size: 11px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* Elements panel: show blocks in rows and columns */
        .lf-editor-sidebar .gjs-blocks-c {
          display: grid !important;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          padding: 8px 0;
        }

        .lf-editor-sidebar .gjs-block {
          width: auto !important;
          min-width: 0;
          min-height: 78px;
          margin: 0 !important;
          padding: 10px 6px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          border: 1px solid rgba(148, 163, 184, 0.22);
          border-radius: 9px;
          background: rgba(148, 163, 184, 0.06);
          box-shadow: none;
        }

        .lf-editor-sidebar .gjs-block:hover {
          border-color: #8b5cf6;
          background: rgba(139, 92, 246, 0.13);
        }

        .lf-editor-sidebar .gjs-block-label {
          font-size: 11px;
          line-height: 1.3;
          word-break: break-word;
        }

        /* Toast messages */
        .lf-toasts {
          position: fixed;
          right: 20px;
          bottom: 20px;
          z-index: 10000;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .lf-toast {
          max-width: 320px;
          padding: 12px 16px;
          border-radius: 10px;
          border-left: 4px solid #8b5cf6;
          background: #1e293b;
          color: #f8fafc;
          font-size: 13px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
        }

        .lf-toast.success { border-left-color: #22c55e; }
        .lf-toast.error { border-left-color: #ef4444; }

        @media (max-width: 768px) {
          .lf-editor {
            width: 100%;
            max-width: 100%;
            min-width: 0;
            overflow: hidden;
          }

          .lf-editor-header {
            display: flex;
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
            padding: 12px;
          }

          .lf-editor-brand {
            width: 100%;
            min-width: 0;
          }

          .lf-editor-brand > div {
            min-width: 0;
          }

          .lf-editor-brand strong,
          .lf-editor-brand span {
            overflow-wrap: anywhere;
          }

          .lf-editor-toolbar {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
            width: 100%;
            min-width: 0;
          }

          .lf-save-status {
            width: 100%;
            min-width: 0;
          }

          .lf-editor-device-controls {
            display: flex;
            gap: 6px;
          }

          .lf-editor-save,
          .lf-editor-export {
            flex: 1 1 130px;
            justify-content: center;
            min-width: 0;
            white-space: nowrap;
          }

          .lf-editor-workspace {
            display: flex;
            flex-direction: column;
            flex: 1 1 auto;
            width: 100%;
            min-width: 0;
            min-height: 0;
            gap: 10px;
            overflow-y: auto;
            overflow-x: hidden;
          }

          .lf-editor-sidebar {
            flex: 0 0 auto;
            width: 100%;
            max-width: 100%;
            min-width: 0;
            max-height: 42vh;
            overflow-y: auto;
            overflow-x: hidden;
          }

          .lf-editor-canvas-area {
            flex: 1 0 420px;
            width: 100%;
            max-width: 100%;
            min-width: 0;
            min-height: 420px;
            overflow: hidden;
          }

          .lf-editor-canvas-label {
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            gap: 8px;
            padding: 12px;
          }

          .lf-editor-canvas {
            width: 100%;
            min-width: 0;
            min-height: 0;
            overflow: hidden;
          }

          .lf-editor-panel {
            width: 100%;
            min-width: 0;
            box-sizing: border-box;
          }

          .lf-editor input,
          .lf-editor select,
          .lf-editor textarea {
            max-width: 100%;
            box-sizing: border-box;
          }
        }

        @media (max-width: 380px) {
          .lf-editor-header {
            padding: 9px;
          }

          .lf-editor-toolbar {
            gap: 6px;
          }

          .lf-editor-toolbar button {
            min-height: 36px;
          }

          .lf-editor-save,
          .lf-editor-export {
            flex-basis: 100%;
            width: 100%;
          }

          .lf-editor-sidebar {
            max-height: 50vh;
          }
        }
      `}</style>

      <header className="lf-editor-header">
        <div className="lf-editor-brand">
          <button
            className="lf-editor-back"
            onClick={onBack}
            title="Back"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <strong>LeadFlow Editor</strong>
            <span>Visual Landing Page Builder</span>
          </div>
        </div>

        <div className="lf-editor-toolbar">
          <div className="lf-save-status">
            <span
              className={`lf-save-dot ${
                saveStatus === 'Saved' ||
                saveStatus === 'Saved to database' ||
                saveStatus === 'Draft recovered' ||
                saveStatus === 'Loaded from database'
                  ? 'saved'
                  : saveStatus === 'Save failed' ||
                    saveStatus === 'Recovery failed'
                    ? 'failed'
                    : 'saving'
              }`}
            />
            <span>{saveStatus}</span>
          </div>

          <button
            onClick={() => editorInstance.current?.UndoManager.undo()}
            title="Undo"
          >
            <Undo2 size={17} />
          </button>

          <button
            onClick={() => editorInstance.current?.UndoManager.redo()}
            title="Redo"
          >
            <Redo2 size={17} />
          </button>

          <div className="lf-editor-device-controls">
            <button
              className={device === 'Desktop' ? 'active' : ''}
              onClick={() => changeDevice('Desktop')}
              title="Desktop"
            >
              <Monitor size={17} />
            </button>

            <button
              className={device === 'Tablet' ? 'active' : ''}
              onClick={() => changeDevice('Tablet')}
              title="Tablet"
            >
              <Tablet size={17} />
            </button>

            <button
              className={device === 'Mobile' ? 'active' : ''}
              onClick={() => changeDevice('Mobile')}
              title="Mobile"
            >
              <Smartphone size={17} />
            </button>
          </div>

          <button className="lf-editor-save" onClick={saveDraft}>
            <Save size={16} /> Save Draft
          </button>

          <button className="lf-editor-export" onClick={exportHTML}>
            <Code2 size={16} /> Export HTML
          </button>
        </div>
      </header>

      <div className="lf-editor-workspace">
        <aside className="lf-editor-sidebar">

          {/* WEBSITE IMPORT */}
          <section className="lf-editor-panel">
            <div className="lf-color-heading">
              <Globe size={17} />
              <h3>Import Landing Page by URL</h3>
            </div>

            <p className="lf-color-description">
              Paste a public webpage URL to bring its accessible HTML
              structure into this editor. Only import pages you own or
              have permission to reuse.
            </p>

            <div className="lf-image-field">
              <label>Website URL</label>
              <input
                type="url"
                value={importUrl}
                onChange={event => setImportUrl(event.target.value)}
                placeholder="https://example.com"
              />
            </div>

            <button
              className="lf-upload-button"
              onClick={importWebsite}
              disabled={importingUrl}
            >
              <Globe size={15} />
              {importingUrl ? 'Importing website…' : 'Import Website'}
            </button>

            {importMessage && (
              <p className="lf-color-description" role="status">
                {importMessage}
              </p>
            )}

            <p className="lf-media-empty">
              Note: JavaScript-heavy pages, protected sites and external
              stylesheets may not reproduce exactly.
            </p>
          </section>

          {/* SECTION MANAGEMENT */}
          <section className="lf-editor-panel">
            <div className="lf-color-heading">
              <Layers size={17} />
              <h3>Section Management</h3>
            </div>

            <p className="lf-color-description">
              Select a section on the canvas, then manage its position
              or make a copy.
            </p>

            <div className="lf-section-actions">
              <button className="lf-upload-button" onClick={duplicateSection}>
                <Copy size={15} /> Duplicate
              </button>

              <button className="lf-upload-button" onClick={deleteSection}>
                <Trash2 size={15} /> Delete
              </button>

              <button
                className="lf-upload-button"
                onClick={() => moveSection(-1)}
              >
                <ChevronUp size={15} /> Move Up
              </button>

              <button
                className="lf-upload-button"
                onClick={() => moveSection(1)}
              >
                <ChevronDown size={15} /> Move Down
              </button>
            </div>

            <div className="lf-section-list">
              <strong>Page Sections ({sections.length})</strong>

              {sections.length > 0 ? (
                sections.map((section, index) => (
                  <button
                    type="button"
                    key={section.id}
                    className={`lf-section-item ${
                      selectedSectionId === section.id ? 'active' : ''
                    }`}
                    onClick={() => selectManagedSection(section.component)}
                    title={section.label}
                  >
                    <span>
                      {index + 1}. {section.tag}
                    </span>
                    <small>{section.label}</small>
                  </button>
                ))
              ) : (
                <p className="lf-media-empty">
                  Add a section to your page to see it here.
                </p>
              )}
            </div>
          </section>

          {/* SEO SETTINGS */}
          <section className="lf-editor-panel">
            <div className="lf-color-heading">
              <Code2 size={17} />
              <h3>SEO & Social Settings</h3>
            </div>

            <p className="lf-color-description">
              Add search engine details and control how your page
              appears when shared.
            </p>

            <div className="lf-custom-color">
              <label>Page title</label>
              <input
                type="text"
                maxLength={60}
                value={seoSettings.title}
                onChange={event =>
                  updateSeoSetting('title', event.target.value)
                }
                placeholder="Your page title"
              />
              <small>{seoSettings.title.length}/60 characters</small>
            </div>

            <div className="lf-custom-color">
              <label>Meta description</label>
              <textarea
                rows={3}
                maxLength={160}
                value={seoSettings.description}
                onChange={event =>
                  updateSeoSetting('description', event.target.value)
                }
                placeholder="Briefly describe this landing page"
              />
              <small>{seoSettings.description.length}/160 characters</small>
            </div>

            <div className="lf-custom-color">
              <label>Keywords (optional)</label>
              <input
                type="text"
                value={seoSettings.keywords}
                onChange={event =>
                  updateSeoSetting('keywords', event.target.value)
                }
                placeholder="landing page, product, service"
              />
            </div>

            <div className="lf-custom-color">
              <label>Canonical URL (optional)</label>
              <input
                type="url"
                value={seoSettings.canonicalUrl}
                onChange={event =>
                  updateSeoSetting('canonicalUrl', event.target.value)
                }
                placeholder="https://example.com/page"
              />
            </div>

            <div className="lf-custom-color">
              <label>Social sharing title</label>
              <input
                type="text"
                maxLength={90}
                value={seoSettings.ogTitle}
                onChange={event =>
                  updateSeoSetting('ogTitle', event.target.value)
                }
                placeholder="Leave blank to use page title"
              />
            </div>

            <div className="lf-custom-color">
              <label>Social sharing description</label>
              <textarea
                rows={3}
                maxLength={200}
                value={seoSettings.ogDescription}
                onChange={event =>
                  updateSeoSetting('ogDescription', event.target.value)
                }
                placeholder="Leave blank to use meta description"
              />
            </div>

            <div className="lf-media-empty">
              These details are included when you export your HTML file.
              Search ranking still depends on your published site and its content.
            </div>
          </section>

          {/* VIDEO SETTINGS */}
          {selectedVideo && (
            <section className="lf-editor-panel">
              <div className="lf-color-heading">
                <ImagePlus size={17} />
                <h3>Video Settings</h3>
              </div>

              <p className="lf-color-description">
                Paste a direct MP4/WebM video URL or a YouTube video link.
              </p>

              <div className="lf-custom-color">
                <label>Video URL</label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={event => updateVideoUrl(event.target.value)}
                  placeholder="https://..."
                />
              </div>

              <p className="lf-media-empty">
                Use a direct video file link for HTML5 videos.
                YouTube watch and share links are also supported.
              </p>
            </section>
          )}

          {/* FORM FIELD SETTINGS */}
          {selectedFormField && (
            <section className="lf-editor-panel">
              <div className="lf-color-heading">
                <MousePointer2 size={17} />
                <h3>Form Field Settings</h3>
              </div>

              <p className="lf-color-description">
                Select a form input on the canvas to customize its
                label and validation.
              </p>

              <div className="lf-image-field">
                <label>Field Label</label>
                <input
                  value={formSettings.label}
                  onChange={event =>
                    updateFormSetting('label', event.target.value)
                  }
                  placeholder="Full name"
                />
              </div>

              <div className="lf-image-field">
                <label>Placeholder</label>
                <input
                  value={formSettings.placeholder}
                  onChange={event =>
                    updateFormSetting('placeholder', event.target.value)
                  }
                  placeholder="Enter your details"
                />
              </div>

              <div className="lf-image-field">
                <label>Field Name (used when collecting leads)</label>
                <input
                  value={formSettings.name}
                  onChange={event =>
                    updateFormSetting('name', event.target.value)
                  }
                  placeholder="fullName"
                />
              </div>

              {editorInstance.current
                ?.getSelected()
                ?.get('tagName')
                ?.toLowerCase() === 'input' && (
                <div className="lf-image-field">
                  <label>Input Type</label>
                  <select
                    value={formSettings.type}
                    onChange={event =>
                      updateFormSetting('type', event.target.value)
                    }
                  >
                    <option value="text">Text</option>
                    <option value="email">Email</option>
                    <option value="tel">Phone</option>
                    <option value="number">Number</option>
                    <option value="url">Website URL</option>
                    <option value="date">Date</option>
                  </select>
                </div>
              )}

              <label className="lf-link-checkbox">
                <input
                  type="checkbox"
                  checked={formSettings.required}
                  onChange={event =>
                    updateFormSetting('required', event.target.checked)
                  }
                />
                Make this field required
              </label>

              <p className="lf-media-empty">
                Required fields use the browser's built-in validation.
                Email fields also validate email format.
              </p>
            </section>
          )}

          {/* FORM BUILDER */}
          {selectedFormContainer && (
            <section className="lf-editor-panel">
              <div className="lf-color-heading">
                <MousePointer2 size={17} />
                <h3>Form Builder</h3>
              </div>

              <p className="lf-color-description">
                Add fields to the selected form, customize its submit
                button and choose the message visitors see after submitting.
              </p>

              <div className="lf-custom-color">
                <label>Submit Button Text</label>
                <input
                  value={formSubmitText}
                  onChange={event =>
                    updateFormBuilderSetting('submitText', event.target.value)
                  }
                  placeholder="Send my details"
                />
              </div>

              <div className="lf-custom-color">
                <label>Success Message</label>
                <textarea
                  rows={3}
                  value={formSuccessMessage}
                  onChange={event =>
                    updateFormBuilderSetting('successMessage', event.target.value)
                  }
                  placeholder="Thank you for contacting us!"
                />
              </div>

              <div className="lf-section-actions">
                <button
                  type="button"
                  className="lf-upload-button"
                  onClick={() => addCustomFormField('text')}
                >
                  + Text
                </button>

                <button
                  type="button"
                  className="lf-upload-button"
                  onClick={() => addCustomFormField('number')}
                >
                  + Number
                </button>

                <button
                  type="button"
                  className="lf-upload-button"
                  onClick={() => addCustomFormField('dropdown')}
                >
                  + Dropdown
                </button>

                <button
                  type="button"
                  className="lf-upload-button"
                  onClick={() => addCustomFormField('textarea')}
                >
                  + Message
                </button>

                <button
                  type="button"
                  className="lf-upload-button"
                  onClick={() => addCustomFormField('checkbox')}
                >
                  + Checkbox
                </button>
              </div>

              {selectedFormField && formSettings.type === 'select' && (
                <div className="lf-custom-color">
                  <label>Dropdown Options (one option per line)</label>
                  <textarea
                    rows={5}
                    value={formOptionsText}
                    onChange={event => setFormOptionsText(event.target.value)}
                    placeholder={'Beginner\nIntermediate\nAdvanced'}
                  />

                  <button
                    type="button"
                    className="lf-upload-button"
                    onClick={applyDropdownOptions}
                  >
                    Apply Dropdown Options
                  </button>
                </div>
              )}

              <button
                type="button"
                className="lf-upload-button"
                onClick={removeSelectedFormField}
              >
                <Trash2 size={15} /> Remove Selected Field
              </button>

              <p className="lf-media-empty">
                Tip: Click an existing field inside the form to edit its
                label, placeholder, name and required setting. Select a
                dropdown to edit its options.
              </p>
            </section>
          )}

          {/* GRAPESJS BLOCKS */}
          <section className="lf-editor-panel">
            <h3>Elements</h3>
            <div id="lf-blocks" />
          </section>

          {/* GRAPESJS STYLE MANAGER */}
          <section className="lf-editor-panel">
            <h3>Style Settings</h3>
            <div id="lf-styles" />
          </section>

          {/* TEXT COLOURS */}
          <section className="lf-editor-panel">
            <div className="lf-color-panel">
              <div className="lf-color-heading">
                <Palette size={17} />
                <h3>Typography Colour</h3>
              </div>

              <p className="lf-color-description">
                Select an element, then choose its text colour.
              </p>

              {renderPalette(textColors, 'color', selectedTextColor)}

              <div className="lf-custom-color">
                <label>Custom text colour</label>
                <div className="lf-custom-color-control">
                  <input
                    type="color"
                    value={selectedTextColor}
                    onChange={event =>
                      applyColor('color', event.target.value)
                    }
                  />
                  <span>{selectedTextColor.toUpperCase()}</span>
                </div>
              </div>
            </div>
          </section>

          {/* BACKGROUND COLOURS */}
          <section className="lf-editor-panel">
            <div className="lf-color-panel">
              <div className="lf-color-heading">
                <Palette size={17} />
                <h3>Background Colour</h3>
              </div>

              <p className="lf-color-description">
                Change the selected element's background.
              </p>

              {renderPalette(
                backgroundColors,
                'background-color',
                selectedBgColor
              )}

              <div className="lf-custom-color">
                <label>Custom background colour</label>
                <div className="lf-custom-color-control">
                  <input
                    type="color"
                    value={selectedBgColor}
                    onChange={event =>
                      applyColor('background-color', event.target.value)
                    }
                  />
                  <span>{selectedBgColor.toUpperCase()}</span>
                </div>
              </div>
            </div>
          </section>

          {/* MEDIA LIBRARY */}
          <section className="lf-editor-panel">
            <div className="lf-media-panel">
              <div className="lf-color-heading">
                <ImagePlus size={17} />
                <h3>Media Library</h3>
              </div>

              <button
                className="lf-upload-button"
                onClick={() => fileInput.current?.click()}
              >
                <Upload size={16} /> Upload Images
              </button>

              <input
                ref={fileInput}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                multiple
                hidden
                onChange={uploadImages}
              />

              <div className="lf-media-grid">
                {uploadedImages.map(image => (
                  <div className="lf-media-item" key={image.id}>
                    <button
                      className="lf-media-insert"
                      onClick={() => insertImage(image)}
                    >
                      <img src={image.src} alt={image.name} />
                      <span>Insert Image</span>
                    </button>

                    <p title={image.name}>{image.name}</p>

                    <button
                      className="lf-media-delete"
                      onClick={() => removeImage(image.id)}
                      title="Remove from library"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>

              {uploadedImages.length === 0 && (
                <p className="lf-media-empty">
                  Your uploaded images will appear here.
                </p>
              )}
            </div>
          </section>

          {/* IMAGE EDITING */}
          <section className="lf-editor-panel">
            <div className="lf-image-controls">
              <div className="lf-color-heading">
                <Image size={17} />
                <h3>Image Editing</h3>
              </div>

              {selectedImage ? (
                <>
                  <p className="lf-color-description">
                    Customize the selected image.
                  </p>

                  <button
                    className="lf-upload-button"
                    onClick={() => replaceInput.current?.click()}
                  >
                    <Upload size={15} /> Replace Selected Image
                  </button>

                  <input
                    ref={replaceInput}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={replaceSelectedImage}
                  />

                  <div className="lf-image-field">
                    <label>Width</label>
                    <input
                      value={imageSettings.width}
                      onChange={event =>
                        setImageSettings(current => ({
                          ...current,
                          width: event.target.value,
                        }))
                      }
                      onBlur={() =>
                        updateImageSetting('width', imageSettings.width)
                      }
                    />
                  </div>

                  <div className="lf-image-field">
                    <label>Height</label>
                    <input
                      value={imageSettings.height}
                      onChange={event =>
                        setImageSettings(current => ({
                          ...current,
                          height: event.target.value,
                        }))
                      }
                      onBlur={() =>
                        updateImageSetting('height', imageSettings.height)
                      }
                    />
                  </div>

                  <div className="lf-image-field">
                    <label>Image Fit</label>
                    <select
                      value={imageSettings.fit}
                      onChange={event =>
                        updateImageSetting('fit', event.target.value)
                      }
                    >
                      <option value="contain">Contain</option>
                      <option value="cover">Cover</option>
                      <option value="fill">Fill</option>
                      <option value="none">None</option>
                    </select>
                  </div>

                  <div className="lf-image-field">
                    <label>Corner Radius</label>
                    <input
                      value={imageSettings.radius}
                      onChange={event =>
                        setImageSettings(current => ({
                          ...current,
                          radius: event.target.value,
                        }))
                      }
                      onBlur={() =>
                        updateImageSetting('radius', imageSettings.radius)
                      }
                    />
                  </div>

                  <button
                    className="lf-upload-button"
                    onClick={resetImageSettings}
                  >
                    <RotateCcw size={15} /> Reset Image Settings
                  </button>
                </>
              ) : (
                <p className="lf-media-empty">
                  Select an image on the canvas to edit it.
                </p>
              )}
            </div>
          </section>

          {/* BUTTON AND LINK SETTINGS */}
          <section className="lf-editor-panel">
            <div className="lf-image-controls">
              <div className="lf-color-heading">
                <Link2 size={17} />
                <h3>Button & Link Settings</h3>
              </div>

              {selectedLink ? (
                <>
                  <p className="lf-color-description">
                    Customize the selected button or link.
                  </p>

                  <div className="lf-image-field">
                    <label>Button Text</label>
                    <input
                      value={linkSettings.text}
                      onChange={event =>
                        updateLinkField('text', event.target.value)
                      }
                      onBlur={applyLinkSettings}
                      placeholder="Get Started"
                    />
                  </div>

                  <div className="lf-image-field">
                    <label>Destination URL</label>
                    <input
                      value={linkSettings.url}
                      onChange={event =>
                        updateLinkField('url', event.target.value)
                      }
                      onBlur={applyLinkSettings}
                      placeholder="https://example.com"
                    />
                  </div>

                  <label className="lf-link-checkbox">
                    <input
                      type="checkbox"
                      checked={linkSettings.newTab}
                      onChange={event => {
                        const value = event.target.checked

                        setLinkSettings(current => ({
                          ...current,
                          newTab: value,
                        }))

                        const selected = editorInstance.current?.getSelected()

                        if (selected) {
                          selected.addAttributes({
                            target: value ? '_blank' : '_self',
                            rel: value ? 'noopener noreferrer' : '',
                          })
                        }
                      }}
                    />
                    Open link in a new tab
                  </label>

                  <div className="lf-image-field">
                    <label>Button Background</label>
                    <div className="lf-custom-color-control">
                      <input
                        type="color"
                        value={linkSettings.background}
                        onChange={event =>
                          updateLinkColour('background', event.target.value)
                        }
                      />
                      <span>{linkSettings.background.toUpperCase()}</span>
                    </div>
                  </div>

                  <div className="lf-image-field">
                    <label>Button Text Colour</label>
                    <div className="lf-custom-color-control">
                      <input
                        type="color"
                        value={linkSettings.color}
                        onChange={event =>
                          updateLinkColour('color', event.target.value)
                        }
                      />
                      <span>{linkSettings.color.toUpperCase()}</span>
                    </div>
                  </div>

                  <div className="lf-image-field">
                    <label>Button Padding</label>
                    <input
                      value={linkSettings.padding}
                      onChange={event =>
                        updateLinkField('padding', event.target.value)
                      }
                      onBlur={applyLinkSettings}
                      placeholder="13px 25px"
                    />
                  </div>

                  <div className="lf-image-field">
                    <label>Corner Radius</label>
                    <input
                      value={linkSettings.radius}
                      onChange={event =>
                        updateLinkField('radius', event.target.value)
                      }
                      onBlur={applyLinkSettings}
                      placeholder="8px"
                    />
                  </div>

                  <button
                    className="lf-upload-button"
                    onClick={applyLinkSettings}
                  >
                    <MousePointer2 size={15} /> Apply Button Settings
                  </button>

                  <button
                    className="lf-upload-button"
                    onClick={resetLinkSettings}
                  >
                    <RotateCcw size={15} /> Reset Button Settings
                  </button>
                </>
              ) : (
                <p className="lf-media-empty">
                  Select a button or link on the canvas to edit it.
                </p>
              )}
            </div>
          </section>

          {/* TEXT CONTENT EDITOR */}
          <section className="lf-editor-panel">
            <div className="lf-image-controls">
              <div className="lf-color-heading">
                <Type size={17} />
                <h3>Text Content Editor</h3>
              </div>

              {selectedText ? (
                <>
                  <p className="lf-color-description">
                    Select text on the canvas, then write or edit it here.
                    Changes save automatically.
                  </p>

                  <div className="lf-image-field">
                    <label>Text Content</label>
                    <textarea
                      value={textContent}
                      onChange={event =>
                        updateTextContent(event.target.value)
                      }
                      rows={5}
                      placeholder="Type your heading or paragraph..."
                    />
                  </div>
                </>
              ) : (
                <p className="lf-media-empty">
                  Click a heading or paragraph on the canvas to start
                  editing its text.
                </p>
              )}
            </div>
          </section>

          {/* ADVANCED TYPOGRAPHY */}
          <section className="lf-editor-panel">
            <div className="lf-image-controls">
              <div className="lf-color-heading">
                <Type size={17} />
                <h3>Advanced Typography</h3>
              </div>

              {selectedText ? (
                <>
                  <p className="lf-color-description">
                    Customize the selected heading or text element.
                  </p>

                  <div className="lf-image-field">
                    <label>Font Family</label>
                    <select
                      value={typography.fontFamily}
                      onChange={event =>
                        updateTypography('fontFamily', event.target.value)
                      }
                    >
                      {fontFamilies.map(font => (
                        <option key={font} value={font}>
                          {font}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lf-image-field">
                    <label>Font Size</label>
                    <input
                      type="text"
                      value={typography.fontSize}
                      onChange={event =>
                        setTypography(current => ({
                          ...current,
                          fontSize: event.target.value,
                        }))
                      }
                      onBlur={() =>
                        updateTypography('fontSize', typography.fontSize)
                      }
                      placeholder="18px, 2rem, etc."
                    />
                  </div>

                  <div className="lf-image-field">
                    <label>Font Weight</label>
                    <select
                      value={typography.fontWeight}
                      onChange={event =>
                        updateTypography('fontWeight', event.target.value)
                      }
                    >
                      <option value="300">Light</option>
                      <option value="400">Regular</option>
                      <option value="500">Medium</option>
                      <option value="600">Semi Bold</option>
                      <option value="700">Bold</option>
                      <option value="800">Extra Bold</option>
                      <option value="900">Black</option>
                    </select>
                  </div>

                  <label className="lf-typography-label">
                    Text Formatting
                  </label>

                  <div className="lf-typography-toolbar">
                    <button
                      className={typography.fontWeight === '700' ? 'active' : ''}
                      onClick={() =>
                        toggleTypography('fontWeight', '700')
                      }
                      title="Bold"
                    >
                      <Bold size={16} />
                    </button>

                    <button
                      className={typography.fontStyle === 'italic' ? 'active' : ''}
                      onClick={() =>
                        toggleTypography('fontStyle', 'italic')
                      }
                      title="Italic"
                    >
                      <Italic size={16} />
                    </button>

                    <button
                      className={typography.textDecoration === 'underline' ? 'active' : ''}
                      onClick={() =>
                        toggleTypography('textDecoration', 'underline')
                      }
                      title="Underline"
                    >
                      <Underline size={16} />
                    </button>
                  </div>

                  <label className="lf-typography-label">
                    Text Alignment
                  </label>

                  <div className="lf-typography-toolbar">
                    {[
                      ['left', AlignLeft],
                      ['center', AlignCenter],
                      ['right', AlignRight],
                      ['justify', AlignJustify],
                    ].map(([value, Icon]) => (
                      <button
                        key={value}
                        className={typography.textAlign === value ? 'active' : ''}
                        onClick={() =>
                          updateTypography('textAlign', value)
                        }
                        title={value}
                      >
                        <Icon size={16} />
                      </button>
                    ))}
                  </div>

                  <div className="lf-image-field">
                    <label>Line Height</label>
                    <input
                      type="text"
                      value={typography.lineHeight}
                      onChange={event =>
                        setTypography(current => ({
                          ...current,
                          lineHeight: event.target.value,
                        }))
                      }
                      onBlur={() =>
                        updateTypography('lineHeight', typography.lineHeight)
                      }
                      placeholder="1.6"
                    />
                  </div>

                  <div className="lf-image-field">
                    <label>Letter Spacing</label>
                    <input
                      type="text"
                      value={typography.letterSpacing}
                      onChange={event =>
                        setTypography(current => ({
                          ...current,
                          letterSpacing: event.target.value,
                        }))
                      }
                      onBlur={() =>
                        updateTypography('letterSpacing', typography.letterSpacing)
                      }
                      placeholder="0px"
                    />
                  </div>

                  <div className="lf-image-field">
                    <label>Text Transform</label>
                    <select
                      value={typography.textTransform}
                      onChange={event =>
                        updateTypography('textTransform', event.target.value)
                      }
                    >
                      <option value="none">Normal</option>
                      <option value="uppercase">UPPERCASE</option>
                      <option value="lowercase">lowercase</option>
                      <option value="capitalize">Capitalize</option>
                    </select>
                  </div>

                  <button
                    className="lf-upload-button"
                    onClick={resetTypography}
                  >
                    <RotateCcw size={15} /> Reset Typography
                  </button>
                </>
              ) : (
                <p className="lf-media-empty">
                  Select a heading or text element on the canvas to
                  customize its typography.
                </p>
              )}
            </div>
          </section>
        </aside>

        {/* PAGE CANVAS */}
        <main className="lf-editor-canvas-area">
          <div className="lf-editor-canvas-label">
            <span>Page Canvas</span>
            <span>{device} Preview</span>
          </div>

          <div
            className="lf-editor-canvas"
            ref={editorElement}
          />
        </main>
      </div>

      {/* TOAST MESSAGES */}
      <div className="lf-toasts">
        {toasts.map(toast => (
          <div key={toast.id} className={`lf-toast ${toast.type}`}>
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  )
}

export default VisualEditor