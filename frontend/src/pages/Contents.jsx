import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getContents, createContent, updateContent, deleteContent } from '../api.js'

const PLATFORMS = ['YouTube', 'Instagram', 'TikTok', 'Twitter', 'Facebook', 'Other']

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

const emptyForm = { title: '', description: '', thumbnailUrl: '', platform: 'YouTube' }

export default function Contents() {
  const [contents, setContents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  async function load() {
    try {
      const res = await getContents()
      if (!res || !res.ok) return
      const data = await res.json()
      setContents(Array.isArray(data) ? data : data.contents || data.data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  function openCreate() {
    setEditItem(null)
    setForm(emptyForm)
    setError('')
    setShowModal(true)
  }

  function openEdit(item) {
    setEditItem(item)
    setForm({
      title: item.title || '',
      description: item.description || '',
      thumbnailUrl: item.thumbnailUrl || '',
      platform: item.platform || 'YouTube'
    })
    setError('')
    setShowModal(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const res = editItem
        ? await updateContent(editItem.id, form)
        : await createContent(form)
      if (!res || !res.ok) {
        const d = await res?.json().catch(() => ({}))
        setError(d.message || d.error || 'Failed to save')
        return
      }
      setShowModal(false)
      await load()
    } catch {
      setError('Network error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    try {
      await deleteContent(id)
      setDeleteId(null)
      await load()
    } catch {}
  }

  if (loading) return <div className="loading">Loading contents...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Contents</h1>
          <p className="page-subtitle">Manage your content items</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          + New Content
        </button>
      </div>

      <div className="card">
        {contents.length === 0 ? (
          <div className="empty-state">
            <h3>No content yet</h3>
            <p style={{ fontSize: 13 }}>Click "New Content" to add your first item.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Platform</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contents.map(item => (
                  <tr key={item.id}>
                    <td>
                      <Link
                        to={`/contents/${item.id}`}
                        className="content-title-link"
                      >
                        {item.title}
                      </Link>
                    </td>
                    <td>
                      <span className={platformBadgeClass(item.platform)}>
                        {item.platform || '—'}
                      </span>
                    </td>
                    <td className="text-muted text-sm">
                      {item.description
                        ? item.description.length > 60
                          ? item.description.slice(0, 60) + '…'
                          : item.description
                        : '—'}
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEdit(item)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleteId(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">
              {editItem ? 'Edit Content' : 'New Content'}
            </h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input
                  className="form-input"
                  type="text"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={form.description}
                  onChange={e =>
                    setForm(f => ({ ...f, description: e.target.value }))
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Thumbnail URL</label>
                <input
                  className="form-input"
                  type="text"
                  value={form.thumbnailUrl}
                  onChange={e =>
                    setForm(f => ({ ...f, thumbnailUrl: e.target.value }))
                  }
                  placeholder="https://..."
                />
              </div>
              <div className="form-group">
                <label className="form-label">Platform</label>
                <select
                  className="form-select"
                  value={form.platform}
                  onChange={e =>
                    setForm(f => ({ ...f, platform: e.target.value }))
                  }
                >
                  {PLATFORMS.map(p => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : editItem ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Delete Content</h2>
            <p style={{ color: '#64748b', fontSize: 14 }}>
              Are you sure you want to delete this content item? This action cannot
              be undone.
            </p>
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setDeleteId(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={() => handleDelete(deleteId)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
