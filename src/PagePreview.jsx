
    import { useState } from 'react'
    import { ArrowLeft, Eye, Send, Sparkles } from 'lucide-react'

    function PagePreview({ template, onBack, onSubmitLead }) {
    const [submitted, setSubmitted] = useState(false)
    const [businessName, setBusinessName] = useState('Your Business')
    const [headline, setHeadline] = useState(
        `Grow Your Business with ${template?.name || 'Your Landing Page'}`
    )
    const [description, setDescription] = useState(
        template?.description || 'Add a description for your business.'
    )
    const [showPreview, setShowPreview] = useState(false)

    const [lead, setLead] = useState({
        name: '',
        email: '',
        phone: '',
    })

    // Prevent blank page if template is missing
    if (!template) {
        return (
        <div className="rounded-2xl border border-red-200 bg-white p-8">
            <h2 className="text-xl font-bold text-red-600">
            Template not found
            </h2>
            <p className="mt-2 text-slate-600">
            Please go back and select a template again.
            </p>
            <button
            onClick={onBack}
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-white"
            >
            Back to Templates
            </button>
        </div>
        )
    }

    const handleSubmit = (e) => {
        e.preventDefault()

        if (typeof onSubmitLead !== 'function') {
        alert('Lead submission is not connected yet.')
        return
        }

        onSubmitLead({
        ...lead,
        page: template.name,
        date: new Date().toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        }),
        status: 'New',
        })

        setSubmitted(true)
        setLead({ name: '', email: '', phone: '' })
    }

    return (
        <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <button
            onClick={onBack}
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-600"
            >
            <ArrowLeft size={18} /> Back to Templates
            </button>

            <button
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold"
            >
            <Eye size={17} />
            {showPreview ? 'Edit Details' : 'Preview Page'}
            </button>
        </div>

        <div className="mb-6">
            <h1 className="text-2xl font-bold">{template.name}</h1>
            <p className="mt-1 text-sm text-slate-500">
            Customize your landing page before publishing.
            </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
            {!showPreview && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center gap-2">
                <Sparkles className="text-indigo-600" />
                <h2 className="font-bold">Page Settings</h2>
                </div>

                <label className="mt-6 block text-sm font-semibold">
                Business Name
                </label>
                <input
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                placeholder="Enter business name"
                />

                <label className="mt-5 block text-sm font-semibold">
                Main Headline
                </label>
                <textarea
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="mt-2 min-h-24 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                />

                <label className="mt-5 block text-sm font-semibold">
                Description
                </label>
                <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-2 min-h-24 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                />

                <p className="mt-5 text-xs text-slate-400">
                Your changes appear in the page preview.
                </p>
            </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <span className="text-sm font-semibold">
                Landing Page Preview
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                Draft
                </span>
            </div>

            <div className="p-7 text-center sm:p-10">
                <span className="text-sm font-bold text-indigo-600">
                {businessName}
                </span>

                <h2 className="mt-8 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                {headline}
                </h2>

                <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-slate-500">
                {description}
                </p>

                <button
                type="button"
                className="mt-7 rounded-xl bg-indigo-600 px-7 py-3 font-semibold text-white"
                >
                Get Started
                </button>

                <form
                onSubmit={handleSubmit}
                className="mx-auto mt-10 max-w-sm rounded-2xl border border-slate-200 p-5 text-left"
                >
                <h3 className="font-bold">Get in Touch</h3>
                <p className="mt-1 text-xs text-slate-400">
                    Leave your details and we'll contact you.
                </p>

                <input
                    required
                    value={lead.name}
                    onChange={(e) =>
                    setLead({ ...lead, name: e.target.value })
                    }
                    placeholder="Your Name"
                    className="mt-4 w-full rounded-lg border border-slate-200 px-3 py-3 text-sm"
                />

                <input
                    required
                    type="email"
                    value={lead.email}
                    onChange={(e) =>
                    setLead({ ...lead, email: e.target.value })
                    }
                    placeholder="Email Address"
                    className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-3 text-sm"
                />

                <input
                    required
                    type="tel"
                    value={lead.phone}
                    onChange={(e) =>
                    setLead({ ...lead, phone: e.target.value })
                    }
                    placeholder="Phone Number"
                    className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-3 text-sm"
                />

                <button
                    type="submit"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                    <Send size={16} /> Submit Enquiry
                </button>

                {submitted && (
                    <p className="mt-3 text-center text-sm font-medium text-emerald-600">
                    Thank you! Your enquiry has been submitted.
                    </p>
                )}
                </form>
            </div>
            </div>
        </div>
        </div>
    )
    }

    export default PagePreview
