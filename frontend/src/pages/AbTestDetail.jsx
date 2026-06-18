import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getAbTest, recordAbImpression, recordAbClick, declareWinner } from '../api.js'

function statusBadge(status) {
  if (!status) return <span className="badge badge-draft">Unknown</span>
  const s = status.toLowerCase()
  if (s === 'running') return <span className="badge badge-running">Running</span>
  if (s === 'completed') return <span className="badge badge-completed">Completed</span>
  if (s === 'paused') return <span className="badge badge-paused">Paused</span>
  return <span className="badge badge-draft">{status}</span>
}

export default function AbTestDetail() {
  const { id } = useParams()
  const [test, setTest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState({})
  const [message, setMessage] = useState('')

  async function load() {
    try {
      const res = await getAbTest(id)
      if (!res || !res.ok) return
      const data = await res.json()
      setTest(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  async function handleImpression(variantId) {
    setActionLoading(p => ({ ...p, [`imp_${variantId}`]: true }))
    try {
      await recordAbImpression(id, variantId)
      setMessage('Impression recorded')
      await load()
    } catch {
      setMessage('Failed to record impression')
    } finally {
      setActionLoading(p => ({ ...p, [`imp_${variantId}`]: false }))
      setTimeout(() => setMessage(''), 2500)
    }
  }

  async function handleClick(variantId) {
    setActionLoading(p => ({ ...p, [`click_${variantId}`]: true }))
    try {
      await recordAbClick(id, variantId)
      setMessage('Click recorded')
      await load()
    } catch {
      setMessage('Failed to record click')
    } finally {
      setActionLoading(p => ({ ...p, [`click_${variantId}`]: false }))
      setTimeout(() => setMessage(''), 2500)
    }
  }

  async function handleDeclareWinner(variantId) {
    setActionLoading(p => ({ ...p, [`win_${variantId}`]: true }))
    try {
      await declareWinner(id, variantId)
      setMessage('Winner declared!')
      await load()
    } catch {
      setMessage('Failed to declare winner')
    } finally {
      setActionLoading(p => ({ ...p, [`win_${variantId}`]: false }))
      setTimeout(() => setMessage(''), 3000)
    }
  }

  if (loading) return <div className="loading">Loading A/B test...</div>
  if (!test) {
    return (
      <div>
        <div className="page-header">
          <h1 className="page-title">A/B Test Not Found</h1>
        </div>
        <Link to="/abtests" className="btn btn-secondary">
          Back to A/B Tests
        </Link>
      </div>
    )
  }

  const variants = Array.isArray(test.variants) ? test.variants : []
  const isRunning = test.status?.toLowerCase() === 'running'
  const winnerId = test.winnerId || test.winner_id || null

  const maxCtr = Math.max(
    ...variants.map(v => {
      const imp = v.impressions || 0
      const clk = v.clicks || 0
      if (v.ctr !== undefined) return parseFloat((v.ctr * 100).toFixed(2))
      return imp > 0 ? parseFloat(((clk / imp) * 100).toFixed(2)) : 0
    }),
    0.01
  )

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="flex items-center gap-2" style={{ marginBottom: 4 }}>
            <Link
              to="/abtests"
              className="text-muted text-sm"
              style={{ textDecoration: 'none' }}
            >
              A/B Tests
            </Link>
            <span className="text-muted text-sm">/</span>
            <span className="text-sm font-semibold" style={{ color: '#0f172a' }}>
              {test.name}
            </span>
          </div>
          <h1 className="page-title">{test.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            {statusBadge(test.status)}
            {test.contentId && (
              <span className="text-muted text-sm">
                Content ID: {test.contentId}
              </span>
            )}
          </div>
        </div>
      </div>

      {message && (
        <div className="success-msg" style={{ marginBottom: 20 }}>
          {message}
        </div>
      )}

      {variants.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <h3>No variants</h3>
            <p style={{ fontSize: 13 }}>This test has no variants configured.</p>
          </div>
        </div>
      ) : (
        <div className="card-grid grid-2">
          {variants.map((variant, i) => {
            const imp = variant.impressions || 0
            const clk = variant.clicks || 0
            const ctr =
              variant.ctr !== undefined
                ? parseFloat((variant.ctr * 100).toFixed(2))
                : imp > 0
                ? parseFloat(((clk / imp) * 100).toFixed(2))
                : 0
            const isWinner =
              winnerId && (variant.id === winnerId || variant.id === String(winnerId))
            const barWidth = Math.min((ctr / maxCtr) * 100, 100)

            return (
              <div
                key={variant.id || i}
                className={`variant-card${isWinner ? ' winner' : ''}`}
              >
                <div
                  className="flex items-center justify-between"
                  style={{ marginBottom: 12 }}
                >
                  <div>
                    <span className="font-semibold" style={{ fontSize: 15 }}>
                      Variant {String.fromCharCode(65 + i)}
                    </span>
                    {isWinner && (
                      <span
                        className="badge"
                        style={{
                          background: '#fef3c7',
                          color: '#d97706',
                          marginLeft: 8
                        }}
                      >
                        Winner
                      </span>
                    )}
                  </div>
                  <span className="badge badge-default text-sm">
                    {variant.variantType || 'variant'}
                  </span>
                </div>

                {variant.value && (
                  <p
                    className="text-sm text-muted"
                    style={{ marginBottom: 14, wordBreak: 'break-word' }}
                  >
                    {variant.value}
                  </p>
                )}

                <div
                  className="flex items-center justify-between"
                  style={{ marginBottom: 6 }}
                >
                  <span className="text-sm text-muted">{imp.toLocaleString()} impr.</span>
                  <span
                    className="font-bold"
                    style={{ color: '#6366f1', fontSize: 18 }}
                  >
                    {ctr}%
                  </span>
                </div>
                <div className="ctr-bar-wrap" style={{ marginBottom: 6 }}>
                  <div
                    className="ctr-bar"
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                <div
                  className="text-sm text-muted"
                  style={{ marginBottom: 16 }}
                >
                  {clk.toLocaleString()} clicks
                </div>

                {isRunning && (
                  <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      disabled={actionLoading[`imp_${variant.id}`]}
                      onClick={() => handleImpression(variant.id)}
                    >
                      {actionLoading[`imp_${variant.id}`]
                        ? '...'
                        : 'Record Impression'}
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      disabled={actionLoading[`click_${variant.id}`]}
                      onClick={() => handleClick(variant.id)}
                    >
                      {actionLoading[`click_${variant.id}`]
                        ? '...'
                        : 'Record Click'}
                    </button>
                    {!isWinner && (
                      <button
                        className="btn btn-winner btn-sm"
                        disabled={actionLoading[`win_${variant.id}`]}
                        onClick={() => handleDeclareWinner(variant.id)}
                      >
                        {actionLoading[`win_${variant.id}`]
                          ? '...'
                          : 'Declare Winner'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
