
import { memo, useCallback, useEffect, useMemo, useState } from 'react'

import {
  Users,
  Eye,
  MousePointerClick,
  PanelsTopLeft,
  RefreshCw,
  AlertCircle,
  TrendingUp,
} from 'lucide-react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '')

function Analytics() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAnalytics = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_BASE}/api/analytics`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load analytics.')
      }

      setAnalytics(data)
    } catch (err) {
      console.error('Analytics error:', err)
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  const pageData = useMemo(() => {
    if (!analytics?.pagePerformance) return []

    return analytics.pagePerformance.map((page) => ({
      id: page.pageId,
      name: page.name || 'Untitled Page',
      category: page.category || 'General',
      status: page.status || 'Draft',
      visitors: Number(page.visitors) || 0,
      leads: Number(page.leads) || 0,
      conversion: Number(page.conversionRate) || 0,
    }))
  }, [analytics])

  const stats = useMemo(() => [
    {
      title: 'Total Visitors',
      value: (analytics?.totalVisitors || 0).toLocaleString(),
      description: 'Total landing page views',
      icon: Eye,
    },
    {
      title: 'Total Leads',
      value: (analytics?.totalLeads || 0).toLocaleString(),
      description: 'Collected enquiries',
      icon: Users,
    },
    {
      title: 'Conversion Rate',
      value: `${analytics?.conversionRate || 0}%`,
      description: 'Leads compared with views',
      icon: MousePointerClick,
    },
    {
      title: 'Published Pages',
      value: (analytics?.publishedPages || 0).toLocaleString(),
      description: 'Currently published pages',
      icon: PanelsTopLeft,
    },
  ], [analytics])

  const chartData = useMemo(() => (
    pageData.map((page) => ({
      name: page.name.length > 18
        ? `${page.name.substring(0, 18)}...`
        : page.name,
      visitors: page.visitors,
      leads: page.leads,
    }))
  ), [pageData])

  const topPage = useMemo(() => (
    pageData.reduce((best, page) => (
      !best || page.visitors > best.visitors ? page : best
    ), null)
  ), [pageData])

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center text-slate-400">
        <RefreshCw className="mb-4 animate-spin text-violet-500" size={30} />
        <p className="font-medium">Loading your analytics...</p>
        <p className="mt-1 text-xs text-slate-500">
          Connecting to your LeadFlow database
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5">
          <AlertCircle size={30} className="mx-auto mb-3 text-red-400" />
          <h2 className="font-bold text-slate-100">
            Analytics could not be loaded
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-400">{error}</p>
          <button
            onClick={fetchAnalytics}
            className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-7 text-slate-100">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Analytics Overview</h1>
          <p className="mt-1 text-sm text-slate-400">
            Track your real landing page performance.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-violet-500/40 hover:bg-slate-800"
        >
          <RefreshCw size={16} />
          Refresh Data
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-white/10 bg-slate-900 p-5 transition hover:-translate-y-1 hover:border-violet-500/30"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">{stat.title}</p>
                <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                  <Icon size={20} />
                </div>
              </div>
              <h2 className="mt-5 text-3xl font-bold tracking-tight">
                {stat.value}
              </h2>
              <p className="mt-2 text-xs text-slate-500">
                {stat.description}
              </p>
            </div>
          )
        })}
      </div>

      <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
        <div className="mb-6">
          <h2 className="font-bold">Visitors & Leads</h2>
          <p className="mt-1 text-xs text-slate-500">
            Compare real performance across your landing pages.
          </p>
        </div>

        {chartData.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-slate-500">
            No landing page data available yet.
          </div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 10 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#273449"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    background: '#111827',
                    border: '1px solid #334155',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Legend />
                <Bar dataKey="visitors" name="Visitors" fill="#8b5cf6" radius={[5, 5, 0, 0]} />
                <Bar dataKey="leads" name="Leads" fill="#10b981" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {topPage && topPage.visitors > 0 && (
        <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-500/10 to-indigo-500/5 p-5">
          <div className="flex items-center gap-2 text-violet-300">
            <TrendingUp size={19} />
            <span className="text-sm font-semibold">Top Performing Page</span>
          </div>
          <h2 className="mt-3 text-xl font-bold">{topPage.name}</h2>
          <p className="mt-2 text-sm text-slate-400">
            {topPage.visitors.toLocaleString()} views · {topPage.leads} leads · {topPage.conversion.toFixed(2)}% conversion
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
        <div>
          <h2 className="font-bold">Landing Page Performance</h2>
          <p className="mt-1 text-xs text-slate-500">
            Compare views and leads across your pages.
          </p>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-500">
                <th className="pb-4 font-semibold">LANDING PAGE</th>
                <th className="pb-4 font-semibold">STATUS</th>
                <th className="pb-4 font-semibold">VISITORS</th>
                <th className="pb-4 font-semibold">LEADS</th>
                <th className="pb-4 font-semibold">CONVERSION</th>
              </tr>
            </thead>
            <tbody>
              {pageData.map((page) => (
                <tr
                  key={page.id}
                  className="border-b border-white/5 transition hover:bg-white/[0.02]"
                >
                  <td className="py-4 pr-4">
                    <p className="font-semibold text-slate-200">{page.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{page.category}</p>
                  </td>
                  <td className="py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      page.status === 'Published'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-slate-700/60 text-slate-400'
                    }`}>
                      {page.status}
                    </span>
                  </td>
                  <td className="py-4 text-slate-300">
                    {page.visitors.toLocaleString()}
                  </td>
                  <td className="py-4 text-slate-300">
                    {page.leads.toLocaleString()}
                  </td>
                  <td className="py-4 font-semibold text-emerald-400">
                    {page.conversion.toFixed(2)}%
                  </td>
                </tr>
              ))}

              {pageData.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-slate-500">
                    No landing pages found. Create your first page to see analytics here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-center text-xs text-slate-600">
        Live totals from your LeadFlow database · Refresh to fetch the latest data
      </p>
    </div>
  )
}

export default memo(Analytics)
