import { memo, useMemo, useState } from 'react'
import { Search, Download, Mail, Phone, RefreshCw, Users, Pencil, Trash2, X, CheckCircle2 } from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function formatLeadDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function statusClass(status) {
  if (status === 'Converted') return 'bg-emerald-500/10 text-emerald-400'
  if (status === 'Contacted') return 'bg-sky-500/10 text-sky-400'
  return 'bg-amber-500/10 text-amber-400'
}

function Leads({ leads = [], loading = false, onRefresh, onUpdateLead, onDeleteLead }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const filteredLeads = useMemo(() => leads.filter(lead => {
    const haystack = [lead.name, lead.fullName, lead.email, lead.phone, lead.page, lead.pageName].join(' ').toLowerCase()
    return haystack.includes(search.toLowerCase()) && (statusFilter === 'All' || (lead.status || 'New') === statusFilter)
  }), [leads, search, statusFilter])

  const counts = useMemo(() => ({
    total: leads.length,
    fresh: leads.filter(x => !x.status || x.status === 'New').length,
    contacted: leads.filter(x => x.status === 'Contacted').length,
    converted: leads.filter(x => x.status === 'Converted').length,
  }), [leads])

  function exportCSV() {
    const columns = ['Name', 'Email', 'Phone', 'Page', 'Status', 'Created']
    const rows = filteredLeads.map(x => [x.name || x.fullName || '', x.email || '', x.phone || '', x.page || x.pageName || '', x.status || 'New', x.createdAt || x.updatedAt || ''])
    const csv = [columns, ...rows].map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a'); a.href = url; a.download = 'leadflow-leads.csv'; a.click(); URL.revokeObjectURL(url)
  }

  async function saveEdit(event) {
    event.preventDefault()
    if (!editing) return
    setSaving(true); setMessage('')
    try {
      await onUpdateLead?.(editing._id, { name: editing.name, email: editing.email, phone: editing.phone, page: editing.page })
      setEditing(null); setMessage('Lead updated successfully.')
    } catch (error) { setMessage(error.message || 'Could not update lead.') }
    finally { setSaving(false) }
  }

  async function changeStatus(lead, status) {
    try { await onUpdateLead?.(lead._id, { status }) }
    catch (error) { setMessage(error.message || 'Could not update status.') }
  }

  async function removeLead(lead) {
    if (!window.confirm(`Delete the lead from ${lead.name || lead.email || lead.phone || 'this customer'}? This cannot be undone.`)) return
    try { await onDeleteLead?.(lead._id); setMessage('Lead deleted.') }
    catch (error) { setMessage(error.message || 'Could not delete lead.') }
  }

  const inputClass = 'w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-main)] px-3 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-violet-500'
  const cardClass = 'rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-sm'

  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div><p className="mb-2 text-xs font-semibold uppercase tracking-widest text-violet-400">LEAD MANAGEMENT</p><h1 className="text-2xl font-bold md:text-3xl">Your Leads</h1><p className="mt-2 text-sm text-[var(--text-secondary)]">Manage, update and track every customer enquiry.</p></div>
      <div className="flex flex-wrap gap-2"><button onClick={onRefresh} className="flex items-center gap-2 rounded-xl border border-[var(--border-color)] px-4 py-2.5 text-sm"><RefreshCw size={16}/> Refresh</button><button onClick={exportCSV} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"><Download size={16}/> Export CSV</button></div>
    </div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[['Total Leads', counts.total, Users], ['New', counts.fresh, Users], ['Contacted', counts.contacted, Phone], ['Converted', counts.converted, CheckCircle2]].map(([label, value, Icon]) => <div className={cardClass} key={label}><div className="flex items-center justify-between"><span className="text-sm text-[var(--text-secondary)]">{label}</span><span className="rounded-xl bg-violet-500/10 p-2 text-violet-400"><Icon size={19}/></span></div><p className="mt-3 text-3xl font-bold">{value}</p></div>)}
    </div>
    <div className={`${cardClass} !p-4`}><div className="flex flex-col gap-3 md:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={17}/><input className={`${inputClass} pl-10`} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, email, phone or page..."/></div><select className={`${inputClass} md:w-52`} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option>All</option><option>New</option><option>Contacted</option><option>Converted</option></select></div></div>
    {message && <p className="text-sm text-violet-400">{message}</p>}
    <div className={`${cardClass} overflow-hidden !p-0`}><div className="flex items-center justify-between border-b border-[var(--border-color)] p-5"><div><h2 className="font-bold">Lead records</h2><p className="mt-1 text-xs text-[var(--text-secondary)]">Showing {filteredLeads.length} of {leads.length} leads</p></div>{loading && <span className="text-xs text-violet-400">Loading…</span>}</div>
      {filteredLeads.length === 0 ? <div className="p-10 text-center text-sm text-[var(--text-secondary)]">{loading ? 'Loading leads…' : 'No leads found. Submit a landing page form to see leads here.'}</div> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-[var(--bg-hover)] text-xs uppercase tracking-wide text-[var(--text-secondary)]"><tr>{['Customer','Contact','Landing Page','Date','Status','Actions'].map(x => <th key={x} className="px-5 py-4 font-semibold">{x}</th>)}</tr></thead><tbody className="divide-y divide-[var(--border-color)]">{filteredLeads.map(lead => <tr key={lead._id || lead.id} className="hover:bg-[var(--bg-hover)]/60"><td className="px-5 py-4"><p className="font-semibold">{lead.name || lead.fullName || 'Unnamed lead'}</p><p className="mt-1 text-xs text-[var(--text-secondary)]">ID: {String(lead._id || lead.id || '').slice(-8)}</p></td><td className="px-5 py-4"><div className="space-y-1">{lead.email && <a className="flex items-center gap-2 text-violet-400" href={`mailto:${lead.email}`}><Mail size={14}/>{lead.email}</a>}{lead.phone && <a className="flex items-center gap-2 text-[var(--text-secondary)]" href={`tel:${lead.phone}`}><Phone size={14}/>{lead.phone}</a>}</div></td><td className="px-5 py-4">{lead.page || lead.pageName || 'Landing Page'}</td><td className="px-5 py-4 text-xs text-[var(--text-secondary)]">{formatLeadDate(lead.createdAt || lead.updatedAt)}</td><td className="px-5 py-4"><select aria-label="Lead status" className={`rounded-lg border-0 px-2.5 py-1.5 text-xs font-semibold outline-none ${statusClass(lead.status || 'New')}`} value={lead.status || 'New'} onChange={e => changeStatus(lead, e.target.value)}><option>New</option><option>Contacted</option><option>Converted</option></select></td><td className="px-5 py-4"><div className="flex gap-2"><button title="Edit lead" onClick={() => setEditing({ ...lead, name: lead.name || lead.fullName || '', email: lead.email || '', phone: lead.phone || '', page: lead.page || lead.pageName || '' })} className="rounded-lg border border-[var(--border-color)] p-2 hover:border-violet-500"><Pencil size={15}/></button><button title="Delete lead" onClick={() => removeLead(lead)} className="rounded-lg border border-[var(--border-color)] p-2 text-rose-400 hover:border-rose-500"><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div>}
    </div>
    {editing && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"><form onSubmit={saveEdit} className="w-full max-w-lg rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 shadow-2xl"><div className="mb-5 flex items-center justify-between"><div><h2 className="text-xl font-bold">Edit lead</h2><p className="mt-1 text-xs text-[var(--text-secondary)]">Update customer contact details.</p></div><button type="button" onClick={() => setEditing(null)} className="rounded-lg p-2 hover:bg-[var(--bg-hover)]"><X size={18}/></button></div><div className="space-y-4">{[['name','Full name'],['email','Email address'],['phone','Phone number'],['page','Landing page']].map(([key,label]) => <label key={key} className="block text-sm"><span className="mb-1.5 block text-[var(--text-secondary)]">{label}</span><input className={inputClass} value={editing[key]} onChange={e => setEditing(current => ({...current,[key]:e.target.value}))} type={key === 'email' ? 'email' : 'text'}/></label>)}</div><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-[var(--border-color)] px-4 py-2.5 text-sm">Cancel</button><button disabled={saving} className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Saving…' : 'Save changes'}</button></div></form></div>}
  </div>
}
export default memo(Leads)
