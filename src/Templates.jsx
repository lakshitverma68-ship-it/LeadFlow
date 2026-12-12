import { memo, useMemo, useState } from 'react'
import {
  Search,
  ArrowUpRight,
  LayoutTemplate,
  Sparkles,
  Eye,
  X,
  Check,
  Monitor,
} from 'lucide-react'

const templates = [
  {
    id: 1,
    name: 'Gym Membership',
    category: 'Fitness',
    description: 'Get more gym memberships and fitness enquiries.',
    color: 'from-orange-500 to-red-600',
    tag: 'Popular',
    headline: 'BUILD YOUR BEST BODY',
    subheading: 'Your fitness journey starts here.',
    button: 'Join Now',
    features: ['Personal Training', 'Modern Equipment', 'Flexible Plans'],
  },
  {
    id: 2,
    name: 'Luxury Properties',
    category: 'Real Estate',
    description: 'Generate enquiries for property listings.',
    color: 'from-slate-600 to-slate-950',
    tag: 'Premium',
    headline: 'FIND YOUR DREAM HOME',
    subheading: 'Discover properties made for your lifestyle.',
    button: 'Explore Properties',
    features: ['Premium Locations', 'Verified Listings', 'Expert Guidance'],
  },
  {
    id: 3,
    name: 'Online Course',
    category: 'Education',
    description: 'Promote courses and collect student registrations.',
    color: 'from-blue-500 to-indigo-700',
    tag: 'Popular',
    headline: 'LEARN. GROW. SUCCEED.',
    subheading: 'Upgrade your skills with expert-led courses.',
    button: 'Enroll Today',
    features: ['Expert Teachers', 'Lifetime Access', 'Certificates'],
  },
  {
    id: 4,
    name: 'Business Agency',
    category: 'Business',
    description: 'Convert visitors into business customers.',
    color: 'from-violet-500 to-purple-800',
    tag: 'New',
    headline: 'GROW YOUR BUSINESS',
    subheading: 'Smart solutions for ambitious businesses.',
    button: 'Get Started',
    features: ['Digital Strategy', 'Creative Design', 'Business Growth'],
  },
  {
    id: 5,
    name: 'Event Registration',
    category: 'Events',
    description: 'Collect registrations for your next event.',
    color: 'from-pink-500 to-rose-700',
    tag: 'New',
    headline: 'AN EVENT TO REMEMBER',
    subheading: 'Be part of something extraordinary.',
    button: 'Register Now',
    features: ['Live Sessions', 'Special Guests', 'Networking'],
  },
  {
    id: 6,
    name: 'Product Launch',
    category: 'Business',
    description: 'Showcase a product and capture interested buyers.',
    color: 'from-emerald-500 to-teal-800',
    tag: 'Popular',
    headline: 'MEET THE NEXT BIG THING',
    subheading: 'Discover something designed for you.',
    button: 'Discover More',
    features: ['New Technology', 'Premium Quality', 'Limited Offer'],
  },
]

const categories = [
  'All',
  'Fitness',
  'Real Estate',
  'Education',
  'Business',
  'Events',
]

function Templates({ onSelectTemplate }) {
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState(null)

  const filteredTemplates = useMemo(() => {
    return templates.filter((template) => {
      const matchesCategory =
        category === 'All' || template.category === category

      const searchText = search.toLowerCase()

      const matchesSearch =
        template.name.toLowerCase().includes(searchText) ||
        template.category.toLowerCase().includes(searchText) ||
        template.description.toLowerCase().includes(searchText)

      return matchesCategory && matchesSearch
    })
  }, [category, search])

  const handleUseTemplate = (template) => {
    setSelectedTemplate(null)

    if (typeof onSelectTemplate === 'function') {
      onSelectTemplate(template)
    }
  }

  return (
    <div className="space-y-7 text-white">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">Template Library</h1>
            <Sparkles size={20} className="text-violet-400" />
          </div>

          <p className="mt-2 text-sm text-slate-400">
            Choose a professional design and start building your landing page.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-violet-500/20 bg-violet-500/10 px-4 py-3 text-sm font-medium text-violet-300">
          <LayoutTemplate size={18} />
          {templates.length} Ready-to-use Templates
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                category === item
                  ? 'border-violet-500 bg-violet-600 text-white shadow-lg shadow-violet-900/30'
                  : 'border-white/10 bg-[#171b2b] text-slate-400 hover:border-violet-500/50 hover:text-white'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#171b2b] px-4 py-3 focus-within:border-violet-500 xl:w-72">
          <Search size={18} className="shrink-0 text-slate-500" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates..."
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="text-slate-500 hover:text-white"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* TEMPLATE COUNT */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          Showing{' '}
          <span className="font-semibold text-white">
            {filteredTemplates.length}
          </span>{' '}
          templates
        </p>

        <span className="text-xs text-slate-500">
          Choose a template to get started
        </span>
      </div>

      {/* TEMPLATE GRID */}
      {filteredTemplates.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#171b2b] transition duration-300 hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-xl hover:shadow-black/20"
            >

              {/* VISUAL PREVIEW */}
              <div
                className={`relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br ${template.color} p-5`}
              >
                <div className="absolute inset-0 bg-black/10" />

                <div className="relative w-[85%] rounded-xl border border-white/30 bg-white/95 p-4 shadow-2xl">
                  <div className="flex items-center justify-between">
                    <div className="h-2 w-12 rounded bg-slate-300" />
                    <div className="h-2 w-8 rounded bg-slate-200" />
                  </div>

                  <div className="mt-5">
                    <div className="text-[10px] font-black leading-tight tracking-wide text-slate-900">
                      {template.headline}
                    </div>

                    <div className="mt-2 h-1.5 w-4/5 rounded bg-slate-300" />
                    <div className="mt-1.5 h-1.5 w-3/5 rounded bg-slate-200" />

                    <div className="mt-4 inline-flex rounded-md bg-indigo-600 px-3 py-2 text-[8px] font-bold text-white">
                      {template.button}
                    </div>
                  </div>
                </div>

                <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/30 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                  {template.tag}
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedTemplate(template)}
                  className="absolute bottom-4 right-4 flex items-center gap-2 rounded-lg bg-black/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-black/70"
                >
                  <Eye size={15} />
                  Quick Preview
                </button>
              </div>

              {/* CARD DETAILS */}
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-violet-400">
                    {template.category}
                  </span>

                  <LayoutTemplate size={18} className="text-slate-500" />
                </div>

                <h3 className="mt-3 text-lg font-bold text-white">
                  {template.name}
                </h3>

                <p className="mt-2 min-h-10 text-sm leading-5 text-slate-400">
                  {template.description}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTemplate(template)}
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#202538] px-3 py-3 text-sm font-semibold text-slate-200 transition hover:border-violet-500/50 hover:text-white"
                  >
                    <Eye size={16} />
                    Preview
                  </button>

                  <button
                    type="button"
                    onClick={() => handleUseTemplate(template)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
                  >
                    Use Template
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#171b2b] py-16 text-center">
          <Search size={32} className="mx-auto text-slate-500" />

          <h3 className="mt-4 font-semibold text-white">
            No templates found
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Try another search or select a different category.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch('')
              setCategory('All')
            }}
            className="mt-5 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* TEMPLATE PREVIEW MODAL */}
      {selectedTemplate && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedTemplate(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#171b2b] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <div>
                <h2 className="text-lg font-bold text-white">
                  {selectedTemplate.name}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  {selectedTemplate.category} Template Preview
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTemplate(null)}
                className="rounded-lg bg-white/5 p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* LARGE TEMPLATE PREVIEW */}
            <div
              className={`bg-gradient-to-br ${selectedTemplate.color} p-6 sm:p-10`}
            >
              <div className="mx-auto max-w-lg rounded-xl bg-white p-6 text-center shadow-2xl sm:p-10">

                <div className="mb-8 flex items-center justify-between">
                  <div className="h-3 w-20 rounded bg-slate-300" />

                  <div className="flex gap-2">
                    <div className="h-2 w-8 rounded bg-slate-200" />
                    <div className="h-2 w-8 rounded bg-slate-200" />
                  </div>
                </div>

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100">
                  <Monitor size={30} className="text-indigo-600" />
                </div>

                <h3 className="mt-6 text-2xl font-black leading-tight text-slate-900 sm:text-3xl">
                  {selectedTemplate.headline}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {selectedTemplate.subheading}
                </p>

                <button
                  type="button"
                  className="mt-6 rounded-lg bg-indigo-600 px-7 py-3 text-sm font-bold text-white"
                >
                  {selectedTemplate.button}
                </button>

                <div className="mt-9 grid gap-3 text-left sm:grid-cols-3">
                  {selectedTemplate.features.map((feature) => (
                    <div
                      key={feature}
                      className="rounded-lg bg-slate-50 p-3 text-xs font-semibold text-slate-700"
                    >
                      <Check size={15} className="mb-2 text-indigo-600" />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* MODAL FOOTER */}
            <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
              <p className="text-xs text-slate-400">
                This is a visual template preview.
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedTemplate(null)}
                  className="rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-white/5"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={() => handleUseTemplate(selectedTemplate)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-500"
                >
                  Use This Template
                  <ArrowUpRight size={16} />
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}


export default memo(Templates)
