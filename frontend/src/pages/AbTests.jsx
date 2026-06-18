import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAbTests } from '../api.js'

function statusBadge(status) {
  if (!status) return <span className="badge badge-draft">Unknown</span>
  const s = status.toLowerCase()
  if (s === 'running') return <span className="badge badge-running">Running</span>
  if (s === 'completed') return <span className="badge badge-completed">Completed</span>
  if (s === 'paused') return <span className="badge badge-paused">Paused</span>
  return <span className="badge badge-draft">{status}</span>
}

export default function AbTests() {
  const [tests, setTests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await getAbTests()
        if (!res || !res.ok) return
        const data = await res.json()
        setTests(Array.isArray(data) ? data : data.tests || data.data || [])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <div className="loading">Loading A/B tests...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">A/B Tests</h1>
          <p className="page-subtitle">Manage and monitor your split tests</p>
        </div>
        <Link to="/abtests/new" className="btn btn-primary">
          + New A/B Test
        </Link>
      </div>

      <div className="card">
        {tests.length === 0 ? (
          <div className="empty-state">
            <h3>No A/B tests yet</h3>
            <p style={{ fontSize: 13 }}>
              <Link to="/abtests/new" className="auth-link">
                Create your first A/B test
              </Link>
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Variants</th>
                  <th>Content ID</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tests.map(test => (
                  <tr key={test.id}>
                    <td>
                      <span className="font-semibold" style={{ color: '#0f172a' }}>
                        {test.name}
                      </span>
                    </td>
                    <td>{statusBadge(test.status)}</td>
                    <td className="text-muted">
                      {Array.isArray(test.variants)
                        ? test.variants.length
                        : test.variantCount || '—'}
                    </td>
                    <td className="text-muted text-sm">
                      {test.contentId || test.content_id || '—'}
                    </td>
                    <td>
                      <Link
                        to={`/abtests/${test.id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
