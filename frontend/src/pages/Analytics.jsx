import { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Cell
} from 'recharts'
import { getAnalyticsByPlatform, getAnalyticsTrend, getAnalyticsOverview } from '../api.js'

const PLATFORM_COLORS = {
  youtube: '#ef4444',
  instagram: '#a855f7',
  tiktok: '#0f172a',
  twitter: '#3b82f6',
  facebook: '#1d4ed8',
  default: '#6366f1'
}

function getPlatformColor(platform) {
  if (!platform) return PLATFORM_COLORS.default
  return PLATFORM_COLORS[platform.toLowerCase()] || PLATFORM_COLORS.default
}

export default function Analytics() {
  const [platformData, setPlatformData] = useState([])
  const [trendData, setTrendData] = useState([])
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [pr, tr, or_] = await Promise.all([
          getAnalyticsByPlatform(),
          getAnalyticsTrend(null, 7),
          getAnalyticsOverview()
        ])

        if (pr && pr.ok) {
          const d = await pr.json()
          const arr = Array.isArray(d) ? d : d.data || d.platforms || []
          setPlatformData(
            arr.map(item => ({
              platform: item.platform || item.name || '',
              ctr:
                item.ctr !== undefined
                  ? parseFloat((item.ctr * 100).toFixed(2))
                  : item.impressions > 0
                  ? parseFloat(((item.clicks / item.impressions) * 100).toFixed(2))
                  : 0,
              impressions: item.impressions || 0,
              clicks: item.clicks || 0
            }))
          )
        }

        if (tr && tr.ok) {
          const d = await tr.json()
          const arr = Array.isArray(d) ? d : d.data || d.trend || []
          setTrendData(
            arr.map(item => ({
              date: item.date || item.day || item.period || '',
              ctr:
                item.ctr !== undefined
                  ? parseFloat((item.ctr * 100).toFixed(2))
                  : item.impressions > 0
                  ? parseFloat(((item.clicks / item.impressions) * 100).toFixed(2))
                  : 0
            }))
          )
        }

        if (or_ && or_.ok) {
          const d = await or_.json()
          setOverview(d)
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <div className="loading">Loading analytics...</div>

  const totalImpressions = overview?.totalImpressions ?? overview?.impressions ?? null
  const totalClicks = overview?.totalClicks ?? overview?.clicks ?? null
  const overallCtr = overview?.ctr !== undefined
    ? (overview.ctr * 100).toFixed(2)
    : totalImpressions > 0
    ? ((totalClicks / totalImpressions) * 100).toFixed(2)
    : null

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Platform performance and trends</p>
        </div>
      </div>

      {overview && (
        <div className="card-grid grid-3 mb-6">
          <div className="stat-card">
            <div className="stat-label">Total Impressions</div>
            <div className="stat-value">
              {(totalImpressions || 0).toLocaleString()}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Clicks</div>
            <div className="stat-value">
              {(totalClicks || 0).toLocaleString()}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Overall CTR</div>
            <div className="stat-value" style={{ color: '#6366f1' }}>
              {overallCtr || '0.00'}%
            </div>
          </div>
        </div>
      )}

      <div className="card-grid grid-2">
        <div className="card">
          <h2
            className="font-semibold"
            style={{ fontSize: 16, marginBottom: 24, color: '#0f172a' }}
          >
            CTR by Platform
          </h2>
          {platformData.length === 0 ? (
            <div className="empty-state">
              <h3>No platform data</h3>
              <p style={{ fontSize: 13 }}>Record impressions across platforms to see data here.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={platformData}
                margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="platform"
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
                <Bar dataKey="ctr" radius={[6, 6, 0, 0]}>
                  {platformData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={getPlatformColor(entry.platform)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h2
            className="font-semibold"
            style={{ fontSize: 16, marginBottom: 24, color: '#0f172a' }}
          >
            Overall CTR Trend (7 Days)
          </h2>
          {trendData.length === 0 ? (
            <div className="empty-state">
              <h3>No trend data</h3>
              <p style={{ fontSize: 13 }}>Trend data will appear as you accumulate history.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart
                data={trendData}
                margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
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

      {platformData.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h2
            className="font-semibold"
            style={{ fontSize: 16, marginBottom: 16, color: '#0f172a' }}
          >
            Platform Breakdown
          </h2>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Platform</th>
                  <th>Impressions</th>
                  <th>Clicks</th>
                  <th>CTR</th>
                </tr>
              </thead>
              <tbody>
                {platformData.map(item => (
                  <tr key={item.platform}>
                    <td>
                      <span style={{ fontWeight: 600, color: getPlatformColor(item.platform) }}>
                        {item.platform}
                      </span>
                    </td>
                    <td>{item.impressions.toLocaleString()}</td>
                    <td>{item.clicks.toLocaleString()}</td>
                    <td>
                      <span style={{ color: '#6366f1', fontWeight: 700 }}>
                        {item.ctr}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
