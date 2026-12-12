import { memo, useState } from 'react'

import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Dumbbell,
  GraduationCap,
  Building2,
  ShoppingBag,
  BriefcaseBusiness,
  Heart,
  Target,
  Users,
  ShoppingCart,
  Palette,
  Zap,
  Check,
  WandSparkles,
  Monitor,
  Eye,
} from 'lucide-react'

function CreateLandingPage({ onBack, onGenerate }) {
  const [businessName, setBusinessName] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Business')
  const [goal, setGoal] = useState('Generate Leads')
  const [style, setStyle] = useState('Modern')
  const [tone, setTone] = useState('Professional')

  const categories = [
    { name: 'Business', icon: BriefcaseBusiness },
    { name: 'Fitness', icon: Dumbbell },
    { name: 'Education', icon: GraduationCap },
    { name: 'Real Estate', icon: Building2 },
    { name: 'E-commerce', icon: ShoppingBag },
    { name: 'Other', icon: Heart },
  ]

  const goals = [
    { name: 'Generate Leads', icon: Users },
    { name: 'Sell Products', icon: ShoppingCart },
    { name: 'Get Registrations', icon: Target },
  ]

  const styles = [
    { name: 'Modern', description: 'Clean and professional', icon: WandSparkles },
    { name: 'Minimal', description: 'Simple and elegant', icon: Palette },
    { name: 'Bold', description: 'Strong and attractive', icon: Zap },
    { name: 'Luxury', description: 'Premium and exclusive', icon: Sparkles },
  ]

  const tones = [
    'Professional',
    'Friendly',
    'Luxury',
    'Creative',
    'Bold',
  ]

  const isReady =
    businessName.trim().length > 0 &&
    description.trim().length > 0

  function handleGenerate() {
    if (!isReady) return

    const pageDetails = {
      businessName: businessName.trim(),
      description: description.trim(),
      category,
      goal,
      style,
      tone,
    }

    if (typeof onGenerate === 'function') {
      onGenerate(pageDetails)
    }
  }

  const inputStyle =
    'w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10'

  const selectedStyle =
    'border-violet-500 bg-violet-500/10 text-violet-400 ring-1 ring-violet-500/20'

  const normalStyle =
    'border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-violet-500/40 hover:bg-violet-500/5'

  return (
    <div className="mx-auto max-w-7xl">

      {/* HEADER */}
      <div className="mb-8">
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition hover:text-violet-400"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-400">
              <Sparkles size={14} />
              AI POWERED PAGE BUILDER
            </div>

            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Create Your Landing Page
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
              Tell us about your business and choose your design preferences.
              Your brief will be prepared for the AI builder.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
              <Zap size={17} />
            </div>

            <div>
              <p className="text-xs font-semibold">Smart Builder</p>
              <p className="text-[10px] text-[var(--text-muted)]">
                AI + Visual Editor
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid items-start gap-7 lg:grid-cols-3">

        {/* LEFT FORM */}
        <div className="space-y-6 lg:col-span-2">

          {/* BUSINESS DETAILS */}
          <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 md:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <BriefcaseBusiness size={20} />
              </div>

              <div>
                <h2 className="font-bold">Business Information</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Tell us what your business does.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Business Name *
                </label>

                <input
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. FitZone Fitness Studio"
                  className={inputStyle}
                  maxLength={80}
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-semibold">
                    Business Description *
                  </label>

                  <span className="text-xs text-[var(--text-muted)]">
                    {description.length}/500
                  </span>
                </div>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your business, products, services and what makes it special..."
                  className={`${inputStyle} min-h-36 resize-y`}
                  maxLength={500}
                />
              </div>
            </div>
          </section>

          {/* CATEGORY */}
          <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 md:p-7">
            <div className="mb-5">
              <h2 className="font-bold">Choose Your Industry</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Select the category that best describes your business.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {categories.map((item) => {
                const Icon = item.icon
                const selected = category === item.name

                return (
                  <button
                    key={item.name}
                    onClick={() => setCategory(item.name)}
                    className={`relative flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                      selected ? selectedStyle : normalStyle
                    }`}
                  >
                    <Icon size={20} />

                    <span className="text-sm font-semibold">
                      {item.name}
                    </span>

                    {selected && (
                      <Check size={15} className="ml-auto" />
                    )}
                  </button>
                )
              })}
            </div>
          </section>

          {/* PAGE GOAL */}
          <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 md:p-7">
            <div className="mb-5">
              <h2 className="font-bold">What's Your Main Goal?</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                What should visitors do on your landing page?
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {goals.map((item) => {
                const Icon = item.icon
                const selected = goal === item.name

                return (
                  <button
                    key={item.name}
                    onClick={() => setGoal(item.name)}
                    className={`flex flex-col items-start gap-4 rounded-xl border p-4 text-left transition ${
                      selected ? selectedStyle : normalStyle
                    }`}
                  >
                    <Icon size={23} />

                    <span className="text-sm font-semibold">
                      {item.name}
                    </span>

                    {selected && (
                      <span className="text-xs font-medium text-violet-400">
                        Selected ✓
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </section>

          {/* DESIGN STYLE */}
          <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 md:p-7">
            <div className="mb-5">
              <h2 className="font-bold">Choose Your Design Style</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Select the visual direction for your landing page.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {styles.map((item) => {
                const Icon = item.icon
                const selected = style === item.name

                return (
                  <button
                    key={item.name}
                    onClick={() => setStyle(item.name)}
                    className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${
                      selected ? selectedStyle : normalStyle
                    }`}
                  >
                    <div className="rounded-xl bg-violet-500/10 p-3">
                      <Icon size={22} />
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-bold">{item.name}</p>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        {item.description}
                      </p>
                    </div>

                    {selected && <Check size={17} />}
                  </button>
                )
              })}
            </div>
          </section>

          {/* BRAND VOICE */}
          <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 md:p-7">
            <h2 className="font-bold">Brand Voice</h2>

            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Choose how your landing page should communicate.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {tones.map((item) => (
                <button
                  key={item}
                  onClick={() => setTone(item)}
                  className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                    tone === item ? selectedStyle : normalStyle
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>

          {/* GENERATE BUTTON */}
          <button
            onClick={handleGenerate}
            disabled={!isReady}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-4 text-base font-bold text-white shadow-xl shadow-violet-600/20 transition hover:-translate-y-1 hover:shadow-violet-600/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
          >
            <Sparkles size={20} />
            Prepare My Landing Page Brief
            <ArrowRight size={19} />
          </button>

          <p className="text-center text-xs text-[var(--text-muted)]">
            Your information is currently held in this browser session.
          </p>
        </div>

        {/* RIGHT LIVE SUMMARY */}
        <div className="space-y-5 lg:sticky lg:top-24">

          <div className="overflow-hidden rounded-2xl border border-violet-500/20 bg-[var(--bg-card)]">
            <div className="border-b border-[var(--border-color)] bg-gradient-to-r from-violet-600/15 to-indigo-600/10 p-5">
              <div className="flex items-center gap-2 text-violet-400">
                <Eye size={19} />
                <span className="text-sm font-bold">
                  Live Page Brief
                </span>
              </div>

              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                Your selections will appear here.
              </p>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Business Name
                </p>

                <p className="mt-2 break-words text-lg font-bold">
                  {businessName || 'Your Business Name'}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Description
                </p>

                <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                  {description || 'Your business description will appear here.'}
                </p>
              </div>

              <div className="border-t border-[var(--border-color)] pt-4">
                {[
                  ['Industry', category],
                  ['Goal', goal],
                  ['Design', style],
                  ['Brand Voice', tone],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-3 py-2"
                  >
                    <span className="text-xs text-[var(--text-muted)]">
                      {label}
                    </span>

                    <span className="text-right text-xs font-semibold">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-violet-500/10 p-4">
                <div className="flex items-center gap-2 text-violet-400">
                  <Monitor size={17} />
                  <span className="text-xs font-bold">
                    Responsive Design
                  </span>
                </div>

                <p className="mt-2 text-xs leading-5 text-[var(--text-secondary)]">
                  The future page editor will support desktop, tablet and
                  mobile layouts.
                </p>
              </div>
            </div>
          </div>

          {/* HELP CARD */}
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-violet-400" />
              <h3 className="text-sm font-bold">
                Pro Tip
              </h3>
            </div>

            <p className="mt-2 text-xs leading-6 text-[var(--text-secondary)]">
              Describe your target customers, main services and unique
              selling points clearly. This will help the future AI builder
              create a more relevant page.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default memo(CreateLandingPage)
