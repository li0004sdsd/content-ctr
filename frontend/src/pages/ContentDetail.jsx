import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { getCtrStats, getAnalyticsTrend } from '../api.js'

function platformBadgeClass(platform) {
  if (!platform) return 'badge badge-default'
  const p = platform.toLowerCase()
  if (p === 'youtube') return 'badge badge-youtube'
  if (p === 'instagram') return 'badge badge-instagram'
  if (p === 'tiktok') return 'badge badge-tiktok'
  if (p === 'twitter') return 'badge badge-twitter'
  if (p === 'facebook') return 'badge badge-facebook'
  return 'badge badge-default'
}

export default function ContentDetail() {
  const { id } = useParams()
  const [stats, setStats] = useState(null)
  const [trend, setTrend] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [sr, tr] = await Promise.all([
          getCtrStats(id),
          getAnalyticsTrend(id, 7)
        ])
        if (sr && sr.ok) {
          const s = await sr.json()
          setStats(s)
        }
        if (tr && tr.ok) {
          const t = await tr.json()
          const arr = Array.isArray(t) ? t : t.data || t.trend || []
          setTrend(arr)
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <div className="loading">Loading content details...</div>

  const ctr = stats
    ? stats.ctr !== undefined
      ? (stats.ctr * 100).toFixed(2)
      : stats.impressions > 0
      ? ((stats.clicks / stats.impressions) * 100).toFixed(2)
      : '0.00'
    : '0.00'

  const trendData = trend.map(item => ({
    date: item.date || item.day || item.period || '',
    ctr:
      item.ctr !== undefined
        ? parseFloat((item.ctr * 100).toFixed(2))
        : item.impressions > 0
        ? parseFloat(((item.clicks / item.impressions) * 100).toFixed(2))
        : 0,
    impressions: item.impressions || 0,
    clicks: item.clicks || 0
  }))

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="flex items-center gap-2" style={{ marginBottom: 4 }}>
            <Link
              to="/contents"
              className="text-muted text-sm"
              style={{ textDecoration: 'none' }}
            >
              Contents
            </Link>
            <span className="text-muted text-sm">/</span>
            <span className="text-sm font-semibold" style={{ color: '#0f172a' }}>
              Content #{id}
            </span>
          </div>
          <h1 className="page-title">Content Detail</h1>
          <p className="page-subtitle">CTR statistics and 7-day trend</p>
        </div>
      </div>

      <div className="card-grid grid-3 mb-6">
        <div className="stat-card">
          <div className="stat-label">Impressions</div>
          <div className="stat-value">
            {(stats?.impressions || 0).toLocaleString()}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Clicks</div>
          <div className="stat-value">
            {(stats?.clicks || 0).toLocaleString()}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">CTR</div>
          <div className="stat-value" style={{ color: '#6366f1' }}>
            {ctr}%
          </div>
        </div>
      </div>

      <div className="card">
        <h2
          className="font-semibold"
          style={{ fontSize: 16, marginBottom: 24, color: '#0f172a' }}
        >
          7-Day CTR Trend
        </h2>
        {trendData.length === 0 ? (
          <div className="empty-state">
            <h3>No trend data</h3>
            <p style={{ fontSize: 13 }}>Trend data will appear once impressions are recorded.</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart
              data={trendData}
              margin={{ top: 4, right: 20, left: 0, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `${v}%`}
              />
              <Tooltip
                formatter={(value) => [`${value}%`, 'CTR']}
                contentStyle={{
                  background: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  fontSize: 13
                }}
              />
              <Line
                type="monotone"
                dataKey="ctr"
                stroke="#6366f1"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#6366f1', strokeWidth: 0 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
