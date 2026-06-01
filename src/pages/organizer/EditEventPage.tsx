import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Navbar from '../../components/common/Navbar'
import api from '../../lib/axios'

const CATEGORIES = ['Music', 'Tech', 'Food', 'Sport', 'Art', 'Business', 'Education', 'Other']

const EditEventPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    category: 'Music',
    eventType: 'FREE',
    startDate: '',
    endDate: '',
    totalSeats: 100,
    imageUrl: ''
  })

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    border: '0.5px solid var(--border)',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    background: '#fff'
  }

  const labelStyle = {
    fontSize: '14px',
    fontWeight: 500,
    display: 'block',
    marginBottom: '6px'
  } as React.CSSProperties

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await api.get(`/events/${id}`)
        const event = res.data.data
        setForm({
          title: event.title,
          description: event.description,
          location: event.location,
          category: event.category,
          eventType: event.eventType,
          startDate: new Date(event.startDate).toISOString().slice(0, 16),
          endDate: new Date(event.endDate).toISOString().slice(0, 16),
          totalSeats: event.totalSeats,
          imageUrl: event.imageUrl || ''
        })
      } catch (err) {
        console.error(err)
      } finally {
        setFetching(false)
      }
    }
    fetchEvent()
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.put(`/events/${id}`, {
        ...form,
        totalSeats: Number(form.totalSeats)
      })
      navigate('/dashboard/events')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal mengupdate event')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>Memuat...</div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: '700px', margin: '2rem auto', padding: '0 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
          <button
            onClick={() => navigate('/dashboard/events')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '14px' }}
          >
            ← Kembali
          </button>
          <h1 style={{ fontSize: '22px', fontWeight: 500, margin: 0 }}>Edit Event</h1>
        </div>

        {error && (
          <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 1rem' }}>Informasi Event</h2>

            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Nama Event</label>
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required style={inputStyle} />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Deskripsi</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required rows={4} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={labelStyle}>Lokasi</label>
                <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} required style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Kategori</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
                  {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={labelStyle}>Tanggal Mulai</label>
                <input type="datetime-local" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} required style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Tanggal Selesai</label>
                <input type="datetime-local" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} required style={inputStyle} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={labelStyle}>Tipe Event</label>
                <select value={form.eventType} onChange={e => setForm({ ...form, eventType: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="FREE">Gratis</option>
                  <option value="PAID">Berbayar</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Total Kursi</label>
                <input type="number" value={form.totalSeats} onChange={e => setForm({ ...form, totalSeats: Number(e.target.value) })} min={1} required style={inputStyle} />
              </div>
            </div>

            <div>
              <label style={labelStyle}>URL Gambar <span style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>(opsional)</span></label>
              <input value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." style={inputStyle} />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              background: loading ? '#B4B2A9' : 'var(--primary)',
              color: '#fff',
              border: 'none',
              padding: '14px',
              borderRadius: '8px',
              fontSize: '15px',
              fontWeight: 500,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default EditEventPage