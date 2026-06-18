import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { createAbTest } from '../api.js'

const VARIANT_TYPES = ['thumbnail', 'title', 'description', 'cta']

export default function NewAbTest() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    contentId: '',
    name: '',
    variants: [
      { variantType: 'thumbnail', value: '' },
      { variantType: 'thumbnail', value: '' }
    ]
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function updateVariant(index, field, value) {
    setForm(f => {
      const variants = [...f.variants]
      variants[index] = { ...variants[index], [field]: value }
      return { ...f, variants }
    })
  }

  function addVariant() {
    setForm(f => ({
      ...f,
      variants: [...f.variants, { variantType: 'thumbnail', value: '' }]
    }))
  }

  function removeVariant(index) {
    if (form.variants.length <= 2) return
    setForm(f => ({
      ...f,
      variants: f.variants.filter((_, i) => i !== index)
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.variants.some(v => !v.value.trim())) {
      setError('All variant values are required')
      return
    }
    setSaving(true)
    try {
      const res = await createAbTest({
        contentId: form.contentId,
        name: form.name,
        variants: form.variants
      })
      if (!res || !res.ok) {
        const d = await res?.json().catch(() => ({}))
        setError(d.message || d.error || 'Failed to create A/B test')
        return
      }
      const data = await res.json()
      const newId = data.id || data.testId
      navigate(newId ? `/abtests/${newId}` : '/abtests')
    } catch {
      setError('Network error')
    } finally {
      setSaving(false)
    }
  }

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
              New Test
            </span>
          </div>
          <h1 className="page-title">New A/B Test</h1>
          <p className="page-subtitle">Set up a split test for your content</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 600 }}>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Test Name</label>
            <input
              className="form-input"
              type="text"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Thumbnail A/B Test Q1"
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label">Content ID</label>
            <input
              className="form-input"
              type="text"
              value={form.contentId}
              onChange={e => setForm(f => ({ ...f, contentId: e.target.value }))}
              placeholder="Enter content ID"
              required
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <div
              className="flex items-center justify-between"
              style={{ marginBottom: 12 }}
            >
              <span className="form-label" style={{ marginBottom: 0 }}>
                Variants
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={addVariant}
              >
                + Add Variant
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {form.variants.map((variant, i) => (
                <div
                  key={i}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 10,
                    padding: '14px 16px',
                    background: '#fafafa'
                  }}
                >
                  <div
                    className="flex items-center justify-between"
                    style={{ marginBottom: 10 }}
                  >
                    <span className="font-semibold text-sm">
                      Variant {String.fromCharCode(65 + i)}
                    </span>
                    {form.variants.length > 2 && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeVariant(i)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="flex gap-3">
                    <div className="form-group" style={{ marginBottom: 0, flex: '0 0 160px' }}>
                      <label className="form-label">Type</label>
                      <select
                        className="form-select"
                        value={variant.variantType}
                        onChange={e => updateVariant(i, 'variantType', e.target.value)}
                      >
                        {VARIANT_TYPES.map(t => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
                      <label className="form-label">Value</label>
                      <input
                        className="form-input"
                        type="text"
                        value={variant.value}
                        onChange={e => updateVariant(i, 'value', e.target.value)}
                        placeholder="Variant value or URL"
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="flex gap-3"
            style={{ marginTop: 24, justifyContent: 'flex-end' }}
          >
            <Link to="/abtests" className="btn btn-secondary">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Creating...' : 'Create Test'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
