import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getContents, getCtrStats } from '../api.js'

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

export default function Dashboard() {
  const [contents, setContents] = useState([])
  const [statsMap, setStatsMap] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await getContents()
        if (!res || !res.ok) return
        const data = await res.json()
        const list = Array.isArray(data) ? data : data.contents || data.data || []
        setContents(list)

        const map = {}
        await Promise.all(
          list.map(async item => {
            try {
              const sr = await getCtrStats(item.id)
              if (sr && sr.ok) {
                const s = await sr.json()
                map[item.id] = s
              }
            } catch {}
          })
        )
        setStatsMap(map)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const totalImpressions = Object.values(statsMap).reduce(
    (acc, s) => acc + (s.impressions || 0),
    0
  )
  const totalClicks = Object.values(statsMap).reduce(
    (acc, s) => acc + (s.clicks || 0),
    0
  )
  const overallCtr =
    totalImpressions > 0
      ? ((totalClicks / totalImpressions) * 100).toFixed(2)
      : '0.00'

  if (loading) return <div className="loading">Loading dashboard...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your content performance</p>
        </div>
        <Link to="/contents" className="btn btn-primary btn-sm">
          Manage Content
        </Link>
      </div>

      <div className="card-grid grid-3 mb-6">
        <div className="stat-card">
          <div className="stat-label">Total Content</div>
          <div className="stat-value">{contents.length}</div>
          <div className="stat-sub">items tracked</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Impressions</div>
          <div className="stat-value">{totalImpressions.toLocaleString()}</div>
          <div className="stat-sub">across all content</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Overall CTR</div>
          <div className="stat-value" style={{ color: '#6366f1' }}>
            {overallCtr}%
          </div>
          <div className="stat-sub">{totalClicks.toLocaleString()} clicks</div>
        </div>
      </div>

      <div className="card">
        <h2
          className="font-semibold"
          style={{ fontSize: 16, marginBottom: 20, color: '#0f172a' }}
        >
          Content CTR Overview
        </h2>
        {contents.length === 0 ? (
          <div className="empty-state">
            <h3>No content yet</h3>
            <p style={{ fontSize: 13 }}>
              <Link to="/contents" className="auth-link">
                Create your first content item
              </Link>
            </p>
          </div>
        ) : (
          <div className="card-grid grid-2">
            {contents.map(item => {
              const stats = statsMap[item.id] || { impressions: 0, clicks: 0, ctr: 0 }
              const ctrPct =
                stats.ctr !== undefined
                  ? (stats.ctr * 100).toFixed(2)
                  : stats.impressions > 0
                  ? ((stats.clicks / stats.impressions) * 100).toFixed(2)
                  : '0.00'
              const barWidth = Math.min(parseFloat(ctrPct), 100)

              return (
                <div key={item.id} className="card card-sm">
                  <div
                    className="flex items-center justify-between"
                    style={{ marginBottom: 8 }}
                  >
                    <Link
                      to={`/contents/${item.id}`}
                      className="content-title-link"
                      style={{ fontSize: 14 }}
                    >
                      {item.title}
                    </Link>
                    {item.platform && (
                      <span className={platformBadgeClass(item.platform)}>
                        {item.platform}
                      </span>
                    )}
                  </div>
                  <div
                    className="flex items-center justify-between"
                    style={{ marginBottom: 10 }}
                  >
                    <span className="text-muted text-sm">
                      {stats.impressions?.toLocaleString() || 0} impressions
                    </span>
                    <span className="ctr-value" style={{ fontSize: 16 }}>
                      {ctrPct}%
                    </span>
                  </div>
                  <div className="ctr-bar-wrap">
                    <div
                      className="ctr-bar"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                  <div
                    className="text-sm text-muted"
                    style={{ marginTop: 6 }}
                  >
                    {stats.clicks?.toLocaleString() || 0} clicks
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
