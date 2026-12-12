
import { useCallback, useEffect, useState, lazy, Suspense } from 'react'

import Templates from './Templates'
import Leads from './Leads'
import CreateLandingPage from './CreateLandingPage'

const Analytics = lazy(() => import('./Analytics'))
const VisualEditor = lazy(() => import('./VisualEditor'))

import {
  LayoutDashboard,
  PanelsTopLeft,
  Users,
  BarChart3,
  Settings,
  Plus,
  Search,
  Bell,
  MousePointerClick,
  Eye,
  TrendingUp,
  Menu,
  X,
  MoreHorizontal,
  Globe,
  Sparkles,
  Moon,
  Sun,
  ChevronRight,
} from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Static navigation configuration outside the component
const NAVIGATION = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'My Pages', icon: PanelsTopLeft },
  { name: 'Templates', icon: PanelsTopLeft },
  { name: 'Leads', icon: Users },
  { name: 'Analytics', icon: BarChart3 },
  { name: 'Settings', icon: Settings },
]

function escapeTemplateText(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]))
}

function buildTemplateMarkup(template) {
  const name = template?.name || 'Landing Page'
  const category = template?.category || 'Business'
  const headline = template?.headline || `Grow your ${category.toLowerCase()} business`
  const subheading =
    template?.subheading ||
    template?.description ||
    'Give visitors a clear reason to take the next step.'

  const button = template?.button || 'Get Started'

  const features =
    Array.isArray(template?.features) && template.features.length
      ? template.features
      : [
          'Simple and effective experience',
          'Designed to convert visitors',
          'Easy to customize',
        ]

  const normalized = `${name} ${category}`.toLowerCase()

  let accent = '#7c3aed'
  let accentDark = '#4f46e5'
  let background = '#0b1020'
  let surface = '#151c31'
  let eyebrow = 'A BETTER WAY TO GET STARTED'

  if (normalized.includes('gym') || normalized.includes('fitness')) {
    accent = '#f97316'
    accentDark = '#dc2626'
    background = '#111318'
    surface = '#1d222b'
    eyebrow = 'TRAIN STRONGER · LIVE BETTER'
  } else if (
    normalized.includes('real estate') ||
    normalized.includes('propert')
  ) {
    accent = '#c49a55'
    accentDark = '#8b6b35'
    background = '#111827'
    surface = '#1f2937'
    eyebrow = 'FIND A PLACE TO CALL HOME'
  } else if (
    normalized.includes('course') ||
    normalized.includes('education')
  ) {
    accent = '#6366f1'
    accentDark = '#8b5cf6'
    background = '#111329'
    surface = '#1d2042'
    eyebrow = 'LEARN · BUILD · ACHIEVE'
  } else if (normalized.includes('event')) {
    accent = '#ec4899'
    accentDark = '#8b5cf6'
    background = '#171126'
    surface = '#281b3b'
    eyebrow = 'SAVE YOUR SPOT'
  } else if (normalized.includes('product')) {
    accent = '#06b6d4'
    accentDark = '#2563eb'
    background = '#071522'
    surface = '#10283a'
    eyebrow = 'INTRODUCING SOMETHING NEW'
  }

  const featureCards = features
    .map(
      (feature, index) => `
        <div class="lf-feature">
          <div class="lf-feature-icon">
            ${['✦', '↗', '✓', '◎'][index % 4]}
          </div>
          <h3>${escapeTemplateText(feature)}</h3>
          <p>
            Make the most of every opportunity with a clear,
            simple experience.
          </p>
        </div>
      `
    )
    .join('')

  const testimonials = [
    {
      name: 'Alex Morgan',
      role: 'Happy Customer',
      quote:
        'The experience was smooth, simple and exactly what I was looking for.',
    },
    {
      name: 'Sarah Williams',
      role: 'Verified Client',
      quote:
        'Everything was clearly explained. Getting started was easier than expected.',
    },
    {
      name: 'James Anderson',
      role: 'Satisfied Customer',
      quote:
        'A professional experience from beginning to end. Highly recommended.',
    },
  ]

  const testimonialCards = testimonials
    .map(
      item => `
        <div class="lf-testimonial-card">
          <div class="lf-testimonial-stars">★★★★★</div>
          <p>"${escapeTemplateText(item.quote)}"</p>
          <div class="lf-review-person">
            <div class="lf-review-avatar">
              ${escapeTemplateText(item.name.charAt(0))}
            </div>
            <div>
              <strong>${escapeTemplateText(item.name)}</strong>
              <span>${escapeTemplateText(item.role)}</span>
            </div>
          </div>
        </div>
      `
    )
    .join('')

  const pricingPlans = [
    {
      name: 'Starter',
      price: '$19',
      description: 'For getting started.',
      features: ['Essential features', 'Basic support', 'Easy setup'],
      popular: false,
    },
    {
      name: 'Professional',
      price: '$49',
      description: 'For growing your business.',
      features: [
        'Everything in Starter',
        'Advanced features',
        'Priority support',
      ],
      popular: true,
    },
    {
      name: 'Enterprise',
      price: '$99',
      description: 'For bigger ambitions.',
      features: [
        'Everything in Professional',
        'Premium support',
        'More flexibility',
      ],
      popular: false,
    },
  ]

  const pricingCards = pricingPlans
    .map(
      plan => `
        <div class="lf-pricing-card ${plan.popular ? 'lf-popular' : ''}">
          ${
            plan.popular
              ? '<span class="lf-popular-badge">MOST POPULAR</span>'
              : ''
          }

          <h3>${escapeTemplateText(plan.name)}</h3>
          <p class="lf-plan-description">
            ${escapeTemplateText(plan.description)}
          </p>

          <div class="lf-plan-price">
            ${escapeTemplateText(plan.price)}
            <span>/ month</span>
          </div>

          <ul>
            ${plan.features
              .map(
                item =>
                  `<li><span>✓</span>${escapeTemplateText(item)}</li>`
              )
              .join('')}
          </ul>

          <a href="#lead-form" class="lf-plan-button">
            Choose Plan →
          </a>
        </div>
      `
    )
    .join('')

  const faqItems = [
    {
      question: 'How do I get started?',
      answer:
        'Simply fill out the contact form and our team will help you with the next steps.',
    },
    {
      question: 'Can I customize the experience?',
      answer:
        'Yes. The design and content can be adjusted to suit your requirements.',
    },
    {
      question: 'How can I contact your team?',
      answer:
        'Use the contact form on this page and share your details with us.',
    },
    {
      question: 'When will I receive a response?',
      answer:
        'Our team will get back to you as soon as possible after receiving your enquiry.',
    },
  ]

  const faqCards = faqItems
    .map(
      item => `
        <details class="lf-faq-item">
          <summary>
            ${escapeTemplateText(item.question)}
            <span>+</span>
          </summary>
          <p>${escapeTemplateText(item.answer)}</p>
        </details>
      `
    )
    .join('')

  const htmlContent = `
    <div
      class="lf-template"
      style="
        font-family:Inter,Arial,sans-serif;
        background:${background};
        color:#fff;
        min-height:100vh;
      "
    >
      <header class="lf-nav">
        <div class="lf-brand">
          <span class="lf-brand-mark">L</span>
          <span>${escapeTemplateText(name)}</span>
        </div>
        <a class="lf-nav-link" href="#lead-form">
          Get in touch <span>↗</span>
        </a>
      </header>

      <section class="lf-hero">
        <div class="lf-hero-copy">
          <div class="lf-eyebrow">
            <span></span>
            ${escapeTemplateText(eyebrow)}
          </div>

          <h1>${escapeTemplateText(headline)}</h1>

          <p class="lf-subheading">
            ${escapeTemplateText(subheading)}
          </p>

          <div class="lf-actions">
            <a class="lf-primary-button" href="#lead-form">
              ${escapeTemplateText(button)} <span>→</span>
            </a>
            <span class="lf-note">
              No pressure. Just the next step.
            </span>
          </div>

          <div class="lf-proof">
            <span class="lf-proof-stars">★★★★★</span>
            <span>Built around what matters to you</span>
          </div>
        </div>

        <div class="lf-hero-visual">
          <div class="lf-visual-glow"></div>

          <div class="lf-visual-card">
            <div class="lf-visual-top">
              <span></span><span></span><span></span>
            </div>

            <div class="lf-visual-content">
              <div class="lf-visual-label">
                ${escapeTemplateText(category.toUpperCase())}
              </div>

              <div class="lf-visual-title">
                ${escapeTemplateText(name)}
              </div>

              <div class="lf-visual-line"></div>
              <div class="lf-visual-line short"></div>

              <div class="lf-visual-stat">
                <strong>01</strong>
                <span>
                  One clear goal.<br/>
                  A better experience.
                </span>
              </div>
            </div>
          </div>

          <div class="lf-floating-chip">
            ✦ Made to move you forward
          </div>
        </div>
      </section>

      <section class="lf-benefits">
        <div class="lf-section-heading">
          <span>WHY CHOOSE US</span>
          <h2>Everything starts with a better experience.</h2>
        </div>
        <div class="lf-feature-grid">
          ${featureCards}
        </div>
      </section>

      <section class="lf-testimonials">
        <div class="lf-section-heading">
          <span>TESTIMONIALS</span>
          <h2>What people say about us.</h2>
          <p>Real experiences. Meaningful connections.</p>
        </div>
        <div class="lf-testimonial-grid">
          ${testimonialCards}
        </div>
      </section>

      <section class="lf-pricing">
        <div class="lf-section-heading">
          <span>OUR PLANS</span>
          <h2>Choose the right plan for you.</h2>
          <p>Simple options to help you move forward.</p>
        </div>
        <div class="lf-pricing-grid">
          ${pricingCards}
        </div>
      </section>

      <section class="lf-faq">
        <div class="lf-section-heading">
          <span>HAVE QUESTIONS?</span>
          <h2>Frequently asked questions.</h2>
        </div>
        <div class="lf-faq-list">
          ${faqCards}
        </div>
      </section>

      <section class="lf-cta">
        <div class="lf-cta-content">
          <span>YOUR NEXT STEP STARTS HERE</span>
          <h2>Ready to make something happen?</h2>
          <p>
            Take the first step today. We're here to help you get started.
          </p>
          <a href="#lead-form" class="lf-primary-button">
            ${escapeTemplateText(button)} →
          </a>
        </div>
      </section>

      <section class="lf-lead-section" id="lead-form">
        <div class="lf-lead-copy">
          <span class="lf-eyebrow">
            <span></span>
            LET'S CONNECT
          </span>
          <h2>Ready to take the next step?</h2>
          <p>
            Tell us a little about yourself. We'll be in touch with the details.
          </p>
        </div>

        <form class="lf-form" data-leadflow-form="true">
          <h3>Get started today</h3>
          <p class="lf-form-intro">
            Fill in your details below.
          </p>

          <label>
            Full name
            <input
              type="text"
              name="name"
              placeholder="Your name"
              required
            />
          </label>

          <label>
            Email address
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              required
            />
          </label>

          <label>
            Phone number
            <input
              type="tel"
              name="phone"
              placeholder="Your phone number"
            />
          </label>

          <button type="submit">
            ${escapeTemplateText(button)} <span>→</span>
          </button>

          <small>
            We respect your privacy. Your details stay secure.
          </small>
        </form>
      </section>

      <footer class="lf-footer">
        <span>${escapeTemplateText(name)}</span>
        <span>© 2026 · All rights reserved</span>
      </footer>
    </div>
  `

  const css = `
    * {
      box-sizing: border-box;
    }

    .lf-template {
      width: 100%;
      min-height: 100vh;
      overflow: visible;
      font-family: Inter, Arial, sans-serif;
      color: #fff;
      background: ${background};
    }

    .lf-template img {
      max-width: 100%;
    }

    .lf-template a {
      text-decoration: none;
    }

    .lf-nav {
      width: 100%;
      max-width: 1180px;
      margin: 0 auto;
      padding: 26px 28px;
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      border-bottom: 1px solid rgba(255,255,255,.09);
    }

    .lf-brand {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 11px;
      font-size: 16px;
      font-weight: 800;
    }

    .lf-brand-mark {
      width: 34px;
      height: 34px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      border-radius: 11px;
      background: linear-gradient(135deg,${accent},${accentDark});
      font-size: 17px;
    }

    .lf-nav-link {
      color: #fff;
      font-size: 13px;
      font-weight: 700;
    }

    .lf-nav-link span {
      color: ${accent};
      margin-left: 8px;
    }

    .lf-hero {
      width: 100%;
      max-width: 1180px;
      margin: 0 auto;
      padding: 88px 28px 100px;
      display: grid !important;
      grid-template-columns: minmax(0,1.08fr) minmax(0,.92fr) !important;
      gap: 55px;
      align-items: center;
    }

    .lf-hero-copy {
      min-width: 0;
    }

    .lf-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      color: ${accent};
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 2px;
    }

    .lf-eyebrow > span {
      width: 23px;
      height: 2px;
      background: ${accent};
    }

    .lf-hero h1 {
      font-size: clamp(42px,6vw,70px);
      line-height: 1.04;
      letter-spacing: -2.8px;
      margin: 23px 0 20px;
      font-weight: 850;
      max-width: 690px;
    }

    .lf-subheading {
      font-size: 17px;
      line-height: 1.8;
      color: #aab3c5;
      max-width: 560px;
      margin: 0;
    }

    .lf-actions {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 20px;
      flex-wrap: wrap;
      margin-top: 32px;
    }

    .lf-primary-button {
      display: inline-flex;
      flex-direction: row;
      gap: 25px;
      align-items: center;
      justify-content: center;
      padding: 16px 22px;
      border-radius: 10px;
      background: linear-gradient(120deg,${accent},${accentDark});
      color: #fff;
      font-weight: 800;
      font-size: 14px;
      box-shadow: 0 12px 35px ${accent}44;
    }

    .lf-note {
      font-size: 12px;
      color: #8490a5;
    }

    .lf-proof {
      display: flex;
      flex-direction: row;
      gap: 12px;
      align-items: center;
      margin-top: 34px;
      color: #8e9aaf;
      font-size: 12px;
    }

    .lf-proof-stars {
      color: #fbbf24;
      letter-spacing: 2px;
    }

    .lf-hero-visual {
      min-width: 0;
      min-height: 390px;
      position: relative;
      display: grid;
      place-items: center;
    }

    .lf-visual-glow {
      position: absolute;
      width: 310px;
      height: 310px;
      border-radius: 50%;
      background: ${accent};
      filter: blur(110px);
      opacity: .25;
    }

    .lf-visual-card {
      position: relative;
      width: min(100%,390px);
      min-height: 310px;
      border-radius: 22px;
      background: linear-gradient(145deg,${surface},#0d1424);
      border: 1px solid rgba(255,255,255,.15);
      box-shadow: 0 35px 90px rgba(0,0,0,.4);
      overflow: hidden;
      transform: rotate(2deg);
    }

    .lf-visual-top {
      height: 42px;
      border-bottom: 1px solid rgba(255,255,255,.08);
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 6px;
      padding: 0 17px;
    }

    .lf-visual-top span {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #596579;
    }

    .lf-visual-content {
      padding: 38px;
    }

    .lf-visual-label {
      font-size: 10px;
      letter-spacing: 2px;
      color: ${accent};
      font-weight: 800;
    }

    .lf-visual-title {
      font-size: 29px;
      font-weight: 850;
      margin: 15px 0 22px;
      max-width: 260px;
      line-height: 1.12;
    }

    .lf-visual-line {
      height: 8px;
      border-radius: 10px;
      background: #384357;
      margin: 10px 0;
      width: 90%;
    }

    .lf-visual-line.short {
      width: 58%;
    }

    .lf-visual-stat {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 14px;
      margin-top: 35px;
      padding-top: 22px;
      border-top: 1px solid rgba(255,255,255,.1);
    }

    .lf-visual-stat strong {
      font-size: 38px;
      color: ${accent};
    }

    .lf-visual-stat span {
      font-size: 12px;
      line-height: 1.6;
      color: #aab3c5;
    }

    .lf-floating-chip {
      position: absolute;
      bottom: 20px;
      right: -5px;
      background: #fff;
      color: #111827;
      border-radius: 10px;
      padding: 13px 16px;
      font-size: 11px;
      font-weight: 800;
      box-shadow: 0 15px 35px #0005;
    }

    .lf-section-heading {
      width: 100%;
      max-width: 1180px;
      margin: 0 auto 35px;
    }

    .lf-section-heading > span {
      font-size: 10px;
      color: ${accent};
      font-weight: 800;
      letter-spacing: 2px;
    }

    .lf-section-heading h2 {
      font-size: clamp(27px,4vw,42px);
      max-width: 650px;
      line-height: 1.15;
      margin: 14px 0 0;
      letter-spacing: -1px;
    }

    .lf-section-heading > p {
      color: #aab3c5;
      font-size: 14px;
      line-height: 1.7;
      margin-top: 12px;
    }

    .lf-benefits {
      width: 100%;
      padding: 78px 28px 90px;
      background: ${surface};
    }

    .lf-feature-grid {
      width: 100%;
      max-width: 1180px;
      margin: 0 auto;
      display: grid !important;
      grid-template-columns: repeat(3,minmax(0,1fr)) !important;
      gap: 20px;
      align-items: stretch;
    }

    .lf-feature {
      min-width: 0;
      width: 100%;
      padding: 25px;
      border-radius: 15px;
      background: rgba(255,255,255,.045);
      border: 1px solid rgba(255,255,255,.09);
    }

    .lf-feature-icon {
      font-size: 24px;
      color: ${accent};
    }

    .lf-feature h3 {
      font-size: 16px;
      margin: 17px 0 8px;
    }

    .lf-feature p {
      font-size: 13px;
      line-height: 1.7;
      color: #9ca8bb;
      margin: 0;
    }

    .lf-testimonials {
      width: 100%;
      padding: 85px 28px;
      background: ${background};
    }

    .lf-testimonial-grid {
      width: 100%;
      max-width: 1180px;
      margin: 0 auto;
      display: grid !important;
      grid-template-columns: repeat(3,minmax(0,1fr)) !important;
      gap: 20px;
      align-items: stretch;
    }

    .lf-testimonial-card {
      min-width: 0;
      padding: 27px;
      border-radius: 16px;
      background: ${surface};
      border: 1px solid rgba(255,255,255,.09);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .lf-testimonial-stars {
      color: #fbbf24;
      letter-spacing: 3px;
      font-size: 15px;
    }

    .lf-testimonial-card > p {
      color: #c4ccda;
      font-size: 14px;
      line-height: 1.8;
      margin: 20px 0 25px;
    }

    .lf-review-person {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 12px;
    }

    .lf-review-avatar {
      width: 42px;
      height: 42px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: linear-gradient(135deg,${accent},${accentDark});
      font-size: 16px;
      font-weight: 800;
    }

    .lf-review-person strong,
    .lf-review-person span {
      display: block;
    }

    .lf-review-person strong {
      font-size: 13px;
    }

    .lf-review-person span {
      margin-top: 4px;
      font-size: 11px;
      color: #9ca8bb;
    }

    .lf-pricing {
      width: 100%;
      padding: 85px 28px;
      background: ${surface};
    }

    .lf-pricing-grid {
      width: 100%;
      max-width: 1180px;
      margin: 0 auto;
      display: grid !important;
      grid-template-columns: repeat(3,minmax(0,1fr)) !important;
      gap: 20px;
      align-items: stretch;
    }

    .lf-pricing-card {
      position: relative;
      min-width: 0;
      padding: 30px 25px;
      border-radius: 16px;
      background: ${background};
      border: 1px solid rgba(255,255,255,.12);
      display: flex;
      flex-direction: column;
    }

    .lf-pricing-card.lf-popular {
      border: 2px solid ${accent};
      box-shadow: 0 15px 40px ${accent}22;
    }

    .lf-popular-badge {
      display: inline-block;
      align-self: flex-start;
      padding: 7px 11px;
      margin-bottom: 17px;
      border-radius: 20px;
      background: ${accent};
      color: #fff;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 1px;
    }

    .lf-pricing-card h3 {
      font-size: 20px;
      margin: 0 0 9px;
    }

    .lf-plan-description {
      color: #9ca8bb;
      font-size: 12px;
      line-height: 1.6;
      margin: 0;
    }

    .lf-plan-price {
      margin: 25px 0;
      font-size: 38px;
      font-weight: 850;
    }

    .lf-plan-price span {
      font-size: 12px;
      font-weight: 400;
      color: #9ca8bb;
    }

    .lf-pricing-card ul {
      list-style: none;
      padding: 0;
      margin: 0 0 25px;
      flex: 1;
    }

    .lf-pricing-card li {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 10px;
      margin: 14px 0;
      color: #c4ccda;
      font-size: 12px;
    }

    .lf-pricing-card li span {
      color: ${accent};
      font-weight: 900;
    }

    .lf-plan-button {
      display: block;
      width: 100%;
      padding: 13px;
      border-radius: 9px;
      background: linear-gradient(120deg,${accent},${accentDark});
      color: white;
      text-align: center;
      font-size: 12px;
      font-weight: 800;
    }

    .lf-faq {
      width: 100%;
      padding: 85px 28px;
      background: ${background};
    }

    .lf-faq-list {
      width: 100%;
      max-width: 850px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .lf-faq-item {
      width: 100%;
      padding: 20px 23px;
      border-radius: 12px;
      border: 1px solid rgba(255,255,255,.1);
      background: ${surface};
    }

    .lf-faq-item summary {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
      cursor: pointer;
      list-style: none;
      font-size: 14px;
      font-weight: 700;
    }

    .lf-faq-item summary::-webkit-details-marker {
      display: none;
    }

    .lf-faq-item summary span {
      color: ${accent};
      font-size: 22px;
    }

    .lf-faq-item[open] summary span {
      transform: rotate(45deg);
    }

    .lf-faq-item > p {
      margin: 16px 0 0;
      color: #aab3c5;
      font-size: 13px;
      line-height: 1.8;
    }

    .lf-cta {
      width: 100%;
      padding: 75px 28px;
      background: linear-gradient(120deg,${accent},${accentDark});
      text-align: center;
    }

    .lf-cta-content {
      max-width: 760px;
      margin: 0 auto;
    }

    .lf-cta-content > span {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 2px;
      color: rgba(255,255,255,.8);
    }

    .lf-cta-content h2 {
      font-size: clamp(30px,5vw,48px);
      line-height: 1.15;
      margin: 17px 0;
      letter-spacing: -1px;
    }

    .lf-cta-content p {
      color: rgba(255,255,255,.85);
      font-size: 14px;
      line-height: 1.8;
      margin-bottom: 27px;
    }

    .lf-cta .lf-primary-button {
      background: #fff;
      color: ${accentDark};
      box-shadow: none;
    }

    .lf-lead-section {
      width: 100%;
      max-width: 1180px;
      margin: 0 auto;
      padding: 90px 28px;
      display: grid !important;
      grid-template-columns: minmax(0,1fr) minmax(0,.85fr) !important;
      gap: 65px;
      align-items: center;
    }

    .lf-lead-copy {
      min-width: 0;
    }

    .lf-lead-copy h2 {
      font-size: clamp(34px,5vw,54px);
      line-height: 1.08;
      letter-spacing: -1.8px;
      margin: 20px 0;
    }

    .lf-lead-copy > p {
      color: #aab3c5;
      font-size: 15px;
      line-height: 1.8;
      max-width: 440px;
    }

    .lf-form {
      min-width: 0;
      padding: 30px;
      border-radius: 18px;
      background: ${surface};
      border: 1px solid rgba(255,255,255,.1);
    }

    .lf-form h3 {
      font-size: 21px;
      margin: 0;
    }

    .lf-form-intro {
      color: #9ca8bb;
      font-size: 12px;
      margin: 8px 0 22px;
    }

    .lf-form label {
      display: block;
      color: #dce2ed;
      font-size: 12px;
      font-weight: 700;
      margin: 15px 0;
    }

    .lf-form input {
      display: block;
      width: 100%;
      margin-top: 8px;
      padding: 13px 14px;
      border-radius: 8px;
      border: 1px solid #3b465b;
      background: #0b1020;
      color: #fff;
      font: inherit;
      font-size: 13px;
    }

    .lf-form button {
      width: 100%;
      padding: 14px;
      border: 0;
      border-radius: 8px;
      background: linear-gradient(120deg,${accent},${accentDark});
      color: #fff;
      font-weight: 800;
      margin-top: 8px;
      cursor: pointer;
    }

    .lf-form small {
      display: block;
      text-align: center;
      color: #7f8ba0;
      font-size: 10px;
      margin-top: 14px;
    }

    .lf-footer {
      width: 100%;
      max-width: 1180px;
      margin: 0 auto;
      padding: 25px 28px;
      border-top: 1px solid rgba(255,255,255,.1);
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      gap: 15px;
      color: #8792a6;
      font-size: 11px;
    }

    @media (max-width: 900px) {
      .lf-hero {
        grid-template-columns: 1fr !important;
        gap: 35px;
        padding: 60px 28px 70px;
      }

      .lf-hero > * {
        min-width: 0;
        max-width: 100%;
      }

      .lf-feature-grid,
      .lf-testimonial-grid,
      .lf-pricing-grid {
        grid-template-columns: repeat(2,minmax(0,1fr)) !important;
      }

      .lf-lead-section {
        gap: 30px;
      }
    }

    @media (max-width: 600px) {
      .lf-nav {
        padding: 18px;
      }

      .lf-hero {
        grid-template-columns: minmax(0,1fr) !important;
        padding: 45px 20px 55px;
        gap: 28px;
      }

      .lf-hero h1 {
        font-size: clamp(30px, 9vw, 42px) !important;
        line-height: 1.15;
        letter-spacing: -1.5px;
      }

      .lf-hero p {
        font-size: 16px;
        line-height: 1.6;
      }

      .lf-hero-visual {
        min-height: 300px;
      }

      .lf-hero img,
      .lf-hero video,
      .lf-hero iframe {
        max-width: 100%;
        height: auto;
      }

      .lf-floating-chip {
        right: 0;
      }

      .lf-benefits,
      .lf-testimonials,
      .lf-pricing,
      .lf-faq {
        padding: 60px 20px;
      }

      .lf-feature-grid,
      .lf-testimonial-grid,
      .lf-pricing-grid {
        grid-template-columns: minmax(0,1fr) !important;
        gap: 15px;
      }

      .lf-lead-section {
        grid-template-columns: minmax(0,1fr) !important;
        padding: 60px 20px;
        gap: 30px;
      }

      .lf-form {
        padding: 22px;
      }

      .lf-cta {
        padding: 60px 20px;
      }

      .lf-footer {
        flex-direction: column;
        padding: 22px 20px;
      }
    }
  `

  return {
    html: htmlContent,
    css,
  }
}

function App() {
  const [activeTab, setActiveTab] = useState('Overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState(null)

  const [leads, setLeads] = useState([])
  const [leadsLoading, setLeadsLoading] = useState(false)

  const [pages, setPages] = useState([])
  const [pagesLoading, setPagesLoading] = useState(true)

  const [analytics, setAnalytics] = useState({
    totalVisitors: 0,
    totalLeads: 0,
    publishedPages: 0,
    conversionRate: 0,
  })

  const [analyticsLoading, setAnalyticsLoading] = useState(true)

  const [generationDetails, setGenerationDetails] = useState(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [activePageId, setActivePageId] = useState(null)

  const [openPageMenu, setOpenPageMenu] = useState(null)
  const [publishingPageId, setPublishingPageId] = useState(null)

  // LOAD LEADS
  const loadLeads = useCallback(async () => {
    setLeadsLoading(true)

    try {
      const response = await fetch(`${API_BASE}/api/leads`)

      if (!response.ok) {
        throw new Error('Could not load leads')
      }

      const data = await response.json()
      setLeads(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('LeadFlow API error:', error)
    } finally {
      setLeadsLoading(false)
    }
  }, [])

  // LOAD PAGES
  const loadPages = useCallback(async () => {
    setPagesLoading(true)

    try {
      const response = await fetch(`${API_BASE}/api/pages`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load pages')
      }

      const formattedPages = (Array.isArray(data) ? data : []).map(page => ({
        id: page.pageId || page._id,
        name: page.name,
        category: page.category,
        status: page.status || 'Draft',
        views: Number(page.views || 0).toLocaleString(),
        leads: page.leads ?? 0,
      }))

      setPages(formattedPages)
    } catch (error) {
      console.error('Page loading failed:', error)
      alert('Could not load pages. Make sure your backend and MongoDB are running.')
    } finally {
      setPagesLoading(false)
    }
  }, [])

  // LOAD REAL ANALYTICS
  const loadAnalytics = useCallback(async () => {
    setAnalyticsLoading(true)

    try {
      const response = await fetch(`${API_BASE}/api/analytics`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load analytics')
      }

      setAnalytics({
        totalVisitors: Number(data.totalVisitors) || 0,
        totalLeads: Number(data.totalLeads) || 0,
        publishedPages: Number(data.publishedPages) || 0,
        conversionRate: Number(data.conversionRate) || 0,
      })
    } catch (error) {
      console.error('Analytics loading failed:', error)
    } finally {
      setAnalyticsLoading(false)
    }
  }, [])

  // INITIAL DATA LOAD
  useEffect(() => {
    loadLeads()
    loadPages()
    loadAnalytics()
  }, [loadLeads, loadPages, loadAnalytics])

  // THEME
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('leadflow-theme') || 'dark'
    } catch {
      return 'dark'
    }
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)

    try {
      localStorage.setItem('leadflow-theme', theme)
    } catch {
      // Theme remains active for this session
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme(previous => previous === 'dark' ? 'light' : 'dark')
  }, [])

  const isDark = theme === 'dark'

  const cardStyle =
    'rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-sm'

  const mutedText = 'text-[var(--text-secondary)]'

  const buttonStyle =
    'rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'

  // NAVIGATION AND PAGE CREATION
  const goToOverview = useCallback(() => {
    setActiveTab('Overview')
  }, [])

  const createPage = useCallback(() => {
    setSelectedTemplate(null)
    setGenerationDetails(null)
    setActivePageId(null)
    setEditorOpen(false)
    setActiveTab('Create Page')
    setMenuOpen(false)
    setOpenPageMenu(null)
  }, [])

  // CREATE PAGE
  const handleGenerate = useCallback(async details => {
    const newPageId = `page-${Date.now()}`

    const pageData = {
      pageId: newPageId,
      name: details.businessName,
      category: details.category,
      status: 'Draft',
      views: 0,
      leads: 0,
      html: '',
      css: '',
      settings: {
        generationDetails: details,
      },
    }

    try {
      const response = await fetch(`${API_BASE}/api/pages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(pageData),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to create page')
      }

      const savedPage = result.page || result

      const newPage = {
        id: savedPage.pageId || newPageId,
        name: savedPage.name || details.businessName,
        category: savedPage.category || details.category,
        status: savedPage.status || 'Draft',
        views: Number(savedPage.views || 0).toLocaleString(),
        leads: savedPage.leads ?? 0,
      }

      setPages(previous => [newPage, ...previous])
      setActivePageId(newPage.id)
      setGenerationDetails(details)
      setActiveTab('Generation Brief')
    } catch (error) {
      console.error('Page creation failed:', error)
      alert(`Page could not be saved: ${error.message}`)
    }
  }, [])

  // USE TEMPLATE
  const handleUseTemplate = useCallback(async template => {
    const newPageId = `page-${Date.now()}`
    const templateName = template?.name || 'Untitled Template'
    const templateCategory = template?.category || 'Business'
    const { html, css } = buildTemplateMarkup(template)

    const pageData = {
      pageId: newPageId,
      name: templateName,
      category: templateCategory,
      status: 'Draft',
      views: 0,
      leads: 0,
      html,
      css,
      settings: {
        source: 'template',
        templateName,
        templateCategory,
        templateDescription: template?.description || '',
      },
    }

    try {
      const response = await fetch(`${API_BASE}/api/pages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pageData),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to create a page from this template')
      }

      const savedPage = result.page || result
      const savedPageId = savedPage.pageId || newPageId

      localStorage.setItem(
        `leadflow-editor-draft-${savedPageId}`,
        JSON.stringify({
          html: savedPage.html || html,
          css: savedPage.css || css,
          seoSettings: {
            title: templateName,
            description:
              template?.description ||
              template?.subheading ||
              'Discover more and take the next step.',
            keywords: '',
            canonicalUrl: '',
            ogTitle: templateName,
            ogDescription: template?.description || '',
          },
        })
      )

      setPages(previous => [{
        id: savedPageId,
        name: savedPage.name || templateName,
        category: savedPage.category || templateCategory,
        status: savedPage.status || 'Draft',
        views: '0',
        leads: 0,
      }, ...previous])

      setSelectedTemplate(null)
      setActivePageId(savedPageId)
      setActiveTab('My Pages')
      setEditorOpen(true)
      setMenuOpen(false)
    } catch (error) {
      console.error('Template creation failed:', error)
      alert(`Could not use this template: ${error.message}`)
    }
  }, [])

  // RENAME PAGE
  async function renamePage(page) {
    const newName = window.prompt('Enter the new page name:', page.name)

    if (!newName || !newName.trim()) return
    if (newName.trim() === page.name) return

    try {
      const response = await fetch(
        `${API_BASE}/api/pages/${encodeURIComponent(page.id)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: newName.trim(),
          }),
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Could not rename page')
      }

      setPages(previous =>
        previous.map(item =>
          item.id === page.id
            ? { ...item, name: newName.trim() }
            : item
        )
      )

      alert('Page renamed successfully!')
    } catch (error) {
      console.error('Rename failed:', error)
      alert(`Could not rename page: ${error.message}`)
    }
  }

  // DUPLICATE PAGE
  async function duplicatePage(page) {
    try {
      const getResponse = await fetch(`${API_BASE}/api/pages`)
      const allPages = await getResponse.json()

      if (!getResponse.ok) {
        throw new Error(allPages.message || 'Could not load original page')
      }

      const original = Array.isArray(allPages)
        ? allPages.find(item =>
            String(item.pageId || item._id) === String(page.id)
          )
        : null

      if (!original) {
        throw new Error('Original page could not be found')
      }

      const newPageId = `page-${Date.now()}`

      const duplicateData = {
        ...original,
        pageId: newPageId,
        name: `${page.name} Copy`,
        status: 'Draft',
        views: 0,
        leads: 0,
      }

      delete duplicateData._id
      delete duplicateData.__v
      delete duplicateData.createdAt
      delete duplicateData.updatedAt

      const response = await fetch(`${API_BASE}/api/pages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(duplicateData),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Could not duplicate page')
      }

      await loadPages()
      alert('Page duplicated successfully!')
    } catch (error) {
      console.error('Duplicate failed:', error)
      alert(`Could not duplicate page: ${error.message}`)
    }
  }

  // DELETE PAGE
  async function removePage(page) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${page.name}"?`
    )

    if (!confirmed) return

    try {
      const response = await fetch(
        `${API_BASE}/api/pages/${encodeURIComponent(page.id)}`,
        {
          method: 'DELETE',
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Could not delete page')
      }

      setPages(previous =>
        previous.filter(item => item.id !== page.id)
      )

      if (activePageId === page.id) {
        setActivePageId(null)
      }

      await loadAnalytics()
      alert('Page deleted successfully!')
    } catch (error) {
      console.error('Delete failed:', error)
      alert(`Could not delete page: ${error.message}`)
    }
  }

  // SAVE LEAD
  const handleSubmitLead = useCallback(async newLead => {
    try {
      const response = await fetch(`${API_BASE}/api/leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newLead,
          pageId: newLead.pageId || activePageId || 'template-page',
        }),
      })

      const savedLead = await response.json()

      if (!response.ok) {
        throw new Error(savedLead.message || 'Unable to save this lead')
      }

      setLeads(previous => [savedLead, ...previous])
      loadAnalytics()

      return savedLead
    } catch (error) {
      console.error('Lead submission failed:', error)
      alert('Lead could not be saved. Make sure the LeadFlow backend and MongoDB are running.')
      throw error
    }
  }, [activePageId, loadAnalytics])

  // UPDATE LEAD

// UPDATE LEAD
const updateLead = useCallback(async (leadId, changes) => {
  try {
    const response = await fetch(`${API_BASE}/api/leads/${leadId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(changes),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || 'Unable to update lead.')
    }

    const updatedLead = result.lead || result

    setLeads(previous =>
      previous.map(lead =>
        lead._id === leadId ? updatedLead : lead
      )
    )

    return updatedLead
  } catch (error) {
    console.error('Update lead failed:', error)
    throw error
  }
}, [])
// DELETE LEAD
const deleteLead = useCallback(async (leadId) => {
  const response = await fetch(`${API_BASE}/api/leads/${leadId}`, {
    method: 'DELETE',
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Unable to delete lead.')
  }

  setLeads(previous =>
    previous.filter(lead => lead._id !== leadId)
  )

  await loadAnalytics()
}, [loadAnalytics])


  // OPEN VISUAL EDITOR
  const openVisualEditor = useCallback((pageId = activePageId) => {
    if (!pageId) {
      alert('Please create or select a landing page first.')
      return
    }

    setActivePageId(pageId)
    setEditorOpen(true)
    setOpenPageMenu(null)
  }, [activePageId])

  // PUBLISH PAGE
  async function publishPage(page) {
    setPublishingPageId(page.id)

    try {
      const pagesResponse = await fetch(`${API_BASE}/api/pages`)
      const allPages = await pagesResponse.json()

      if (!pagesResponse.ok) {
        throw new Error('Could not verify page content')
      }

      const savedPage = Array.isArray(allPages)
        ? allPages.find(item =>
            String(item.pageId || item._id) === String(page.id)
          )
        : null

      if (!savedPage || !savedPage.html || !savedPage.html.trim()) {
        alert('Your page is empty. Please add content in the Visual Editor before publishing.')
        openVisualEditor(page.id)
        return
      }

      const response = await fetch(
        `${API_BASE}/api/pages/${encodeURIComponent(page.id)}/publish`,
        { method: 'POST' }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Could not publish page')
      }

      setPages(previous =>
        previous.map(item =>
          item.id === page.id
            ? {
                ...item,
                status: 'Published',
                views: Number(savedPage.views || 0).toLocaleString(),
                leads: savedPage.leads ?? 0,
              }
            : item
        )
      )

      await loadPages()
      await loadAnalytics()

      alert(`Page published successfully!\n\nPublic URL:\n${result.publicUrl}`)
    } catch (error) {
      console.error('Publishing failed:', error)
      alert(`Could not publish page: ${error.message}`)
    } finally {
      setPublishingPageId(null)
    }
  }

  // UNPUBLISH PAGE
  async function unpublishPage(page) {
    const confirmed = window.confirm(
      `Are you sure you want to unpublish "${page.name}"?`
    )

    if (!confirmed) return

    setPublishingPageId(page.id)

    try {
      const response = await fetch(
        `${API_BASE}/api/pages/${encodeURIComponent(page.id)}/unpublish`,
        { method: 'POST' }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Could not unpublish page')
      }

      setPages(previous =>
        previous.map(item =>
          item.id === page.id
            ? { ...item, status: 'Draft' }
            : item
        )
      )

      await loadPages()
      await loadAnalytics()

      alert('Page unpublished successfully!')
    } catch (error) {
      console.error('Unpublishing failed:', error)
      alert(`Could not unpublish page: ${error.message}`)
    } finally {
      setPublishingPageId(null)
    }
  }

  // COPY PUBLIC URL
  async function copyPublicUrl(page) {
    const publicUrl = `${API_BASE}/p/${encodeURIComponent(page.id)}`

    try {
      await navigator.clipboard.writeText(publicUrl)
      alert('Public URL copied successfully!')
    } catch (error) {
      window.prompt('Copy your public URL:', publicUrl)
    }
  }

  // OPEN PUBLIC PAGE
  function openPublicPage(page) {
    const publicUrl = `${API_BASE}/p/${encodeURIComponent(page.id)}`
    window.open(publicUrl, '_blank', 'noopener,noreferrer')
  }

  // CLOSE VISUAL EDITOR
  const closeVisualEditor = useCallback(() => {
    setEditorOpen(false)
    setActiveTab('My Pages')
    loadPages()
    loadAnalytics()
  }, [loadPages, loadAnalytics])

  // FULL SCREEN VISUAL EDITOR
  if (editorOpen) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#09090f] text-white">
            <div className="text-center">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-500" />
              <h2 className="text-lg font-semibold">
                Loading Visual Editor
              </h2>
              <p className="mt-2 text-sm text-gray-400">
                Preparing your workspace...
              </p>
            </div>
          </div>
        }
      >
        <VisualEditor
          pageId={activePageId}
          pageName={pages.find(page => page.id === activePageId)?.name || 'Landing Page'}
          onBack={closeVisualEditor}
        />
      </Suspense>
    )
  }

  return (
    <div
      className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]"
      onClick={() => {
        if (openPageMenu !== null) {
          setOpenPageMenu(null)
        }
      }}
    >
      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col overflow-y-auto overscroll-contain border-r border-[var(--border-color)] bg-[var(--bg-sidebar)] p-5 transition-transform duration-300 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/20">
              <TrendingUp size={23} />
            </div>

            <span className="text-2xl font-bold tracking-tight">
              Lead<span className="text-violet-500">Flow</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className={`rounded-lg p-2 md:hidden ${buttonStyle}`}
          >
            <X size={19} />
          </button>
        </div>

        {/* NAVIGATION */}
        <div className="mt-6">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Workspace
          </p>

          <nav className="space-y-2">
            {NAVIGATION.map(item => {
              const Icon = item.icon
              const isActive = activeTab === item.name

              return (
                <button
                  type="button"
                  key={item.name}
                  onClick={() => {
                    setActiveTab(item.name)
                    setSelectedTemplate(null)
                    setMenuOpen(false)
                    setOpenPageMenu(null)

                    if (item.name === 'My Pages') loadPages()
                    if (item.name === 'Leads') loadLeads()
                    if (item.name === 'Overview') loadAnalytics()
                  }}
                  className={`group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-violet-600/20 to-indigo-600/10 text-violet-400 ring-1 ring-violet-500/20'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon
                    size={19}
                    className={isActive ? 'text-violet-400' : ''}
                  />

                  {item.name}

                  {isActive && (
                    <ChevronRight size={16} className="ml-auto" />
                  )}
                </button>
              )
            })}
          </nav>
        </div>

        {/* PROMOTION CARD */}
        <div className="mt-5 shrink-0 rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/20 via-indigo-600/10 to-transparent p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20 text-violet-400">
            <Sparkles size={22} />
          </div>

          <h3 className="mt-2 font-semibold">Build something great</h3>

          <p className="mt-1 text-xs leading-4 text-[var(--text-secondary)]">
            Create beautiful landing pages that turn visitors into customers.
          </p>

          <button
            type="button"
            onClick={createPage}
            className="mt-2 w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5"
          >
            + Create a page
          </button>
        </div>

        {/* SIDEBAR BOTTOM */}
        <div className="mt-auto border-t border-[var(--border-color)] pt-4">
          <p className="px-3 py-3 text-[10px] text-[var(--text-muted)]">
            LEADFLOW • VERSION 1.0
          </p>
        </div>
      </aside>

      {/* MOBILE OVERLAY */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}

      {/* MAIN CONTENT */}
      <main
        className="min-h-screen md:ml-64"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-[var(--border-color)] bg-[var(--bg-sidebar)]/95 px-5 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className={`rounded-lg p-2 md:hidden ${buttonStyle}`}
            >
              <Menu size={21} />
            </button>

            <div>
              <h2 className="font-semibold">{activeTab}</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Workspace / {activeTab}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${buttonStyle}`}
            >
              {isDark ? (
                <Sun size={19} className="text-amber-400" />
              ) : (
                <Moon size={19} className="text-violet-500" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setSearchOpen(value => !value)
                setNotificationsOpen(false)
                setSearchQuery('')
              }}
              title="Search pages and leads"
              aria-label="Search pages and leads"
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${buttonStyle}`}
            >
              <Search size={19} />
            </button>

            <button
              type="button"
              onClick={() => {
                setNotificationsOpen(value => !value)
                setSearchOpen(false)
              }}
              title="Notifications"
              aria-label="Notifications"
              className={`relative flex h-10 w-10 items-center justify-center rounded-xl ${buttonStyle}`}
            >
              <Bell size={19} />
              {leads.some(lead => lead.status === 'New') && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
              )}
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 font-bold text-white">
              L
            </div>
          </div>

          {searchOpen && (
            <div className="absolute right-5 top-full z-50 mt-2 w-[min(380px,calc(100vw-40px))] rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4 shadow-2xl md:right-8">
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search pages, leads, email..."
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-main)] px-4 py-3 text-sm outline-none focus:border-violet-500"
              />

              <div className="mt-3 max-h-72 overflow-y-auto">
                {!searchQuery.trim() ? (
                  <p className="p-3 text-sm text-[var(--text-secondary)]">
                    Search your landing pages and leads.
                  </p>
                ) : (
                  <>
                    {pages
                      .filter(page =>
                        `${page.name || ''} ${page.category || ''} ${page.id || ''}`
                          .toLowerCase()
                          .includes(searchQuery.trim().toLowerCase())
                      )
                      .slice(0, 5)
                      .map(page => (
                        <button
                          key={page.id}
                          type="button"
                          onClick={() => {
                            setActiveTab('My Pages')
                            setSearchOpen(false)
                            setSearchQuery('')
                            loadPages()
                          }}
                          className="block w-full rounded-lg p-3 text-left text-sm hover:bg-[var(--bg-hover)]"
                        >
                          <strong>{page.name}</strong>
                          <p className="text-xs text-[var(--text-secondary)]">
                            Landing page · {page.category}
                          </p>
                        </button>
                      ))}

                    {leads
                      .filter(lead =>
                        `${lead.name || ''} ${lead.email || ''} ${lead.phone || ''} ${lead.page || ''}`
                          .toLowerCase()
                          .includes(searchQuery.trim().toLowerCase())
                      )
                      .slice(0, 5)
                      .map(lead => (
                        <button
                          key={lead._id}
                          type="button"
                          onClick={() => {
                            setActiveTab('Leads')
                            setSearchOpen(false)
                            setSearchQuery('')
                            loadLeads()
                          }}
                          className="block w-full rounded-lg p-3 text-left text-sm hover:bg-[var(--bg-hover)]"
                        >
                          <strong>{lead.name || 'Unnamed Lead'}</strong>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {lead.email || lead.phone || 'No contact details'}
                          </p>
                        </button>
                      ))}

                    {!pages.some(page =>
                      `${page.name || ''} ${page.category || ''} ${page.id || ''}`
                        .toLowerCase()
                        .includes(searchQuery.trim().toLowerCase())
                    ) &&
                      !leads.some(lead =>
                        `${lead.name || ''} ${lead.email || ''} ${lead.phone || ''} ${lead.page || ''}`
                          .toLowerCase()
                          .includes(searchQuery.trim().toLowerCase())
                      ) && (
                        <p className="p-3 text-sm text-[var(--text-secondary)]">
                          No matching pages or leads found.
                        </p>
                      )}
                  </>
                )}
              </div>
            </div>
          )}

          {notificationsOpen && (
            <div className="absolute right-5 top-full z-50 mt-2 w-[min(340px,calc(100vw-40px))] rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4 shadow-2xl md:right-8">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">Recent Lead Activity</h3>
                <span className="text-xs text-[var(--text-secondary)]">
                  {leads.length} total
                </span>
              </div>

              {leads.length === 0 ? (
                <p className="py-5 text-center text-sm text-[var(--text-secondary)]">
                  No lead activity yet.
                </p>
              ) : (
                <div className="max-h-72 space-y-2 overflow-y-auto">
                  {[...leads]
                    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
                    .slice(0, 5)
                    .map(lead => (
                      <div key={lead._id} className="rounded-xl p-3 hover:bg-[var(--bg-hover)]">
                        <p className="text-sm font-semibold">{lead.name || 'New Lead'}</p>
                        <p className="mt-1 text-xs text-[var(--text-secondary)]">
                          {lead.email || lead.phone || 'No contact details'}
                        </p>
                        <p className="mt-1 text-xs text-violet-400">
                          Status: {lead.status || 'New'}
                        </p>
                      </div>
                    ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setActiveTab('Leads')
                  setNotificationsOpen(false)
                  loadLeads()
                }}
                className="mt-3 w-full rounded-xl bg-violet-600/10 px-4 py-3 text-sm font-semibold text-violet-400 hover:bg-violet-600/20"
              >
                View All Leads →
              </button>
            </div>
          )}
        </header>

        {/* PAGE CONTENT */}
        <div className="p-5 md:p-8">
          {/* OVERVIEW */}
          {activeTab === 'Overview' && (
            <>
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-violet-400">
                    YOUR WORKSPACE
                  </p>

                  <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                    Welcome to LeadFlow 👋
                  </h1>

                  <p className={`mt-2 text-sm ${mutedText}`}>
                    Here's what's happening with your landing pages.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={createPage}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white"
                >
                  <Plus size={18} />
                  Create New Page
                </button>
              </div>

              {/* ANALYTICS STAT CARDS */}
              <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'Total Visitors',
                    value: analyticsLoading ? '...' : analytics.totalVisitors.toLocaleString(),
                    description: 'Total page views',
                    icon: Eye,
                  },
                  {
                    label: 'Total Leads',
                    value: analyticsLoading ? '...' : analytics.totalLeads.toLocaleString(),
                    description: 'Leads collected',
                    icon: Users,
                  },
                  {
                    label: 'Published Pages',
                    value: analyticsLoading ? '...' : String(analytics.publishedPages).padStart(2, '0'),
                    description: 'Currently published',
                    icon: Globe,
                  },
                  {
                    label: 'Conversion Rate',
                    value: analyticsLoading ? '...' : `${analytics.conversionRate.toFixed(2)}%`,
                    description: 'Leads divided by visitors',
                    icon: MousePointerClick,
                  },
                ].map(stat => {
                  const Icon = stat.icon

                  return (
                    <div
                      key={stat.label}
                      className={`${cardStyle} group p-5 transition duration-200 hover:-translate-y-1 hover:border-violet-500/30`}
                    >
                      <div className="flex items-center justify-between">
                        <p className={`text-sm ${mutedText}`}>{stat.label}</p>
                        <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-400">
                          <Icon size={20} />
                        </div>
                      </div>

                      <h2 className="mt-5 text-3xl font-bold tracking-tight">
                        {stat.value}
                      </h2>

                      <p className={`mt-2 text-xs ${mutedText}`}>
                        {stat.description}
                      </p>
                    </div>
                  )
                })}
              </div>

              {/* RECENT PAGES */}
              <div className="mt-8 grid gap-6 xl:grid-cols-3">
                <div className={`${cardStyle} p-5 xl:col-span-2`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold">Recent Landing Pages</h3>
                      <p className={`mt-1 text-xs ${mutedText}`}>
                        Your latest page activity
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('My Pages')
                        loadPages()
                      }}
                      className="text-sm font-semibold text-violet-400"
                    >
                      View all →
                    </button>
                  </div>

                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full min-w-[550px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-[var(--border-color)] text-xs text-[var(--text-muted)]">
                          <th className="pb-4">PAGE NAME</th>
                          <th className="pb-4">STATUS</th>
                          <th className="pb-4">VIEWS</th>
                          <th className="pb-4">LEADS</th>
                        </tr>
                      </thead>

                      <tbody>
                        {pages.slice(0, 4).map(page => (
                          <tr
                            key={page.id}
                            className="border-b border-[var(--border-color)] last:border-0"
                          >
                            <td className="py-4 pr-3">
                              <p className="font-semibold">{page.name}</p>
                              <p className={`mt-1 text-xs ${mutedText}`}>
                                {page.category}
                              </p>
                            </td>

                            <td className="py-4">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                  page.status === 'Published'
                                    ? 'bg-emerald-500/10 text-emerald-400'
                                    : 'bg-amber-500/10 text-amber-400'
                                }`}
                              >
                                {page.status}
                              </span>
                            </td>

                            <td className={`py-4 ${mutedText}`}>{page.views}</td>
                            <td className="py-4 font-semibold">{page.leads}</td>
                          </tr>
                        ))}

                        {!pagesLoading && pages.length === 0 && (
                          <tr>
                            <td colSpan="4" className={`py-8 text-center ${mutedText}`}>
                              No pages created yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* QUICK ACTIONS */}
                <div className={`${cardStyle} p-5`}>
                  <h3 className="font-bold">Quick Actions</h3>
                  <p className={`mt-1 text-xs ${mutedText}`}>
                    Get started with LeadFlow
                  </p>

                  <div className="mt-5 space-y-3">
                    <button
                      type="button"
                      onClick={createPage}
                      className="flex w-full items-center gap-3 rounded-xl border border-[var(--border-color)] p-3 text-left transition hover:border-violet-500/40 hover:bg-violet-500/5"
                    >
                      <Plus size={20} className="text-violet-400" />
                      <span className="text-sm font-semibold">Create Landing Page</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('Leads')
                        loadLeads()
                      }}
                      className="flex w-full items-center gap-3 rounded-xl border border-[var(--border-color)] p-3 text-left transition hover:border-emerald-500/40"
                    >
                      <Users size={20} className="text-emerald-400" />
                      <span className="text-sm font-semibold">Manage Leads</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('Analytics')}
                      className="flex w-full items-center gap-3 rounded-xl border border-[var(--border-color)] p-3 text-left transition hover:border-orange-500/40"
                    >
                      <BarChart3 size={20} className="text-orange-400" />
                      <span className="text-sm font-semibold">View Analytics</span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* CREATE PAGE */}
          {activeTab === 'Create Page' && (
            <CreateLandingPage
              onBack={goToOverview}
              onGenerate={handleGenerate}
            />
          )}

          {/* GENERATION BRIEF */}
          {activeTab === 'Generation Brief' && generationDetails && (
            <div className="mx-auto max-w-3xl">
              <div className={`${cardStyle} overflow-hidden`}>
                <div className="border-b border-[var(--border-color)] bg-gradient-to-r from-violet-600/15 to-indigo-600/10 p-7">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-400">
                    <Sparkles size={28} />
                  </div>

                  <h1 className="mt-5 text-2xl font-bold">
                    Your page brief is ready!
                  </h1>

                  <p className={`mt-2 text-sm ${mutedText}`}>
                    We've captured your landing page requirements.
                  </p>
                </div>

                <div className="space-y-5 p-7">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Business name
                    </p>
                    <p className="mt-2 text-lg font-semibold">
                      {generationDetails.businessName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Business description
                    </p>
                    <p className={`mt-2 text-sm leading-6 ${mutedText}`}>
                      {generationDetails.description}
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      ['Category', generationDetails.category],
                      ['Page goal', generationDetails.goal],
                      ['Design style', generationDetails.style],
                      ['Brand voice', generationDetails.tone],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] p-4"
                      >
                        <p className="text-xs text-[var(--text-muted)]">{label}</p>
                        <p className="mt-2 font-semibold">{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
                    <div className="flex items-center gap-2 text-violet-400">
                      <Sparkles size={18} />
                      <p className="text-sm font-semibold">Next development stage</p>
                    </div>

                    <p className={`mt-2 text-sm leading-6 ${mutedText}`}>
                      Your brief is ready for visual editor integration. Actual AI generation is not connected yet.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => openVisualEditor(activePageId)}
                      className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white"
                    >
                      Open Visual Editor
                    </button>

                    <button
                      type="button"
                      onClick={createPage}
                      className={`flex-1 px-5 py-3 text-sm font-semibold ${buttonStyle}`}
                    >
                      Create Another Brief
                    </button>

                    <button
                      type="button"
                      onClick={goToOverview}
                      className={`flex-1 px-5 py-3 text-sm font-semibold ${buttonStyle}`}
                    >
                      Dashboard
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TEMPLATES */}
          {activeTab === 'Templates' && (
            <Templates onSelectTemplate={handleUseTemplate} />
          )}

          {/* MY PAGES */}
          {activeTab === 'My Pages' && (
            <>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-violet-400">
                    PAGE MANAGEMENT
                  </p>

                  <h1 className="text-2xl font-bold md:text-3xl">
                    My Landing Pages
                  </h1>

                  <p className={`mt-2 text-sm ${mutedText}`}>
                    Create and manage your pages.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={createPage}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white"
                >
                  <Plus size={18} />
                  Create New Page
                </button>
              </div>

              {pagesLoading ? (
                <p className={`mt-7 text-sm ${mutedText}`}>
                  Loading your pages from MongoDB...
                </p>
              ) : pages.length === 0 ? (
                <div className={`${cardStyle} mt-7 p-10 text-center`}>
                  <PanelsTopLeft size={40} className="mx-auto text-violet-400" />
                  <h3 className="mt-4 text-lg font-bold">No landing pages yet</h3>
                  <p className={`mt-2 text-sm ${mutedText}`}>
                    Create your first landing page to see it here.
                  </p>
                  <button
                    type="button"
                    onClick={createPage}
                    className="mt-5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white"
                  >
                    + Create Your First Page
                  </button>
                </div>
              ) : (
                <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {pages.map(page => (
                    <div
                      key={page.id}
                      className={`${cardStyle} overflow-hidden transition hover:-translate-y-1 hover:border-violet-500/30`}
                    >
                      <div className="flex h-36 items-center justify-center bg-gradient-to-br from-violet-600/20 via-indigo-600/10 to-[var(--bg-card)]">
                        <PanelsTopLeft size={45} className="text-violet-400" />
                      </div>

                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold">{page.name}</h3>

                          {/* THREE DOTS MENU */}
                          <div className="relative">
                            <button
                              type="button"
                              aria-label={`Actions for ${page.name}`}
                              aria-expanded={openPageMenu === page.id}
                              onClick={e => {
                                e.stopPropagation()
                                setOpenPageMenu(current =>
                                  current === page.id ? null : page.id
                                )
                              }}
                              className={`relative z-30 rounded-lg p-1.5 ${buttonStyle}`}
                            >
                              <MoreHorizontal size={19} />
                            </button>

                            {openPageMenu === page.id && (
                              <div
                                onClick={e => e.stopPropagation()}
                                className="absolute right-0 top-10 z-50 w-48 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-2 shadow-2xl"
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenPageMenu(null)
                                    renamePage(page)
                                  }}
                                  className="w-full rounded-lg px-3 py-2.5 text-left text-sm hover:bg-[var(--bg-hover)]"
                                >
                                  Rename Page
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenPageMenu(null)
                                    duplicatePage(page)
                                  }}
                                  className="w-full rounded-lg px-3 py-2.5 text-left text-sm hover:bg-[var(--bg-hover)]"
                                >
                                  Duplicate Page
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenPageMenu(null)
                                    removePage(page)
                                  }}
                                  className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-red-400 hover:bg-red-500/10"
                                >
                                  Delete Page
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        <p className={`mt-2 text-xs ${mutedText}`}>
                          {page.category}
                        </p>

                        <div className="mt-5 border-t border-[var(--border-color)] pt-4">
                          <div className="flex items-center justify-between">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                page.status === 'Published'
                                  ? 'bg-emerald-500/10 text-emerald-400'
                                  : 'bg-amber-500/10 text-amber-400'
                              }`}
                            >
                              {page.status}
                            </span>

                            <button
                              type="button"
                              onClick={() => openVisualEditor(page.id)}
                              className="text-sm font-semibold text-violet-400"
                            >
                              Open Editor →
                            </button>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            {page.status !== 'Published' ? (
                              <button
                                type="button"
                                disabled={publishingPageId === page.id}
                                onClick={() => publishPage(page)}
                                className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {publishingPageId === page.id ? 'Publishing...' : 'Publish Page'}
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openPublicPage(page)}
                                  className="flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                                >
                                  <Globe size={15} className="mr-1 inline" />
                                  View Live
                                </button>

                                <button
                                  type="button"
                                  onClick={() => copyPublicUrl(page)}
                                  className={`rounded-xl px-3 py-2.5 text-sm font-semibold ${buttonStyle}`}
                                >
                                  Copy URL
                                </button>

                                <button
                                  type="button"
                                  disabled={publishingPageId === page.id}
                                  onClick={() => unpublishPage(page)}
                                  className="w-full rounded-xl border border-red-500/20 bg-red-500/5 px-3 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                                >
                                  {publishingPageId === page.id ? 'Please wait...' : 'Unpublish Page'}
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* LEADS */}
          {activeTab === 'Leads' && (
            <Leads
              leads={leads}
              loading={leadsLoading}
              onRefresh={loadLeads}
              onUpdateLead={updateLead}
              onDeleteLead={deleteLead}
            />
          )}

          {/* ANALYTICS */}
          {activeTab === 'Analytics' && (
            <Suspense
              fallback={
                <div className="flex min-h-[300px] items-center justify-center">
                  <div className="text-center">
                    <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-500" />
                    <p className={`text-sm ${mutedText}`}>
                      Loading analytics...
                    </p>
                  </div>
                </div>
              }
            >
              <Analytics />
            </Suspense>
          )}

          {/* SETTINGS */}
          {activeTab === 'Settings' && (
            <div className={`${cardStyle} max-w-3xl p-6 md:p-8`}>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <Settings size={25} />
              </div>

              <h2 className="mt-5 text-xl font-bold">Workspace Settings</h2>

              <p className={`mt-2 text-sm ${mutedText}`}>
                Customize your LeadFlow workspace and preferences.
              </p>

              <div className="mt-7 flex flex-col justify-between gap-4 rounded-xl border border-[var(--border-color)] p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                    {isDark ? <Moon size={21} /> : <Sun size={21} />}
                  </div>

                  <div>
                    <p className="font-semibold">Appearance</p>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      Choose your preferred workspace theme.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  {isDark ? <Sun size={17} /> : <Moon size={17} />}
                  Switch to {isDark ? 'Light' : 'Dark'} Mode
                </button>
              </div>

              <div className="mt-6 rounded-xl border border-[var(--border-color)] p-4">
                <p className="font-semibold">Account & Workspace</p>
                <p className={`mt-2 text-sm ${mutedText}`}>
                  Account management, profile settings and workspace configuration will be added in a later development stage.
                </p>
              </div>
            </div>
          )}

          {/* FOOTER */}
          <footer className="mt-10 border-t border-[var(--border-color)] py-6 text-center text-xs text-[var(--text-muted)]">
            © 2026 LeadFlow. Create. Publish. Collect. Grow.
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
