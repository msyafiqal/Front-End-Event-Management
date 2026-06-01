import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../../components/common/Navbar'
import api from '../../lib/axios'

const CATEGORIES = ['Music', 'Tech', 'Food', 'Sport', 'Art', 'Business', 'Education', 'Other']

interface TicketTypeForm {
  name: string
  price: number
  quota: number
}

const CreateEventPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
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
  const [ticketTypes, setTicketTypes] = useState<TicketTypeForm[]>([
    { name: 'Regular', price: 0, quota: 100 }
  ])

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

  const addTicketType = () => {
    setTicketTypes([...ticketTypes, { name: '', price: 0, quota: 0 }])
  }

  const removeTicketType = (index: number) => {
    setTicketTypes(ticketTypes.filter((_, i) => i !== index))
  }

  const updateTicketType = (index: number, field: keyof TicketTypeForm, value: string | number) => {
    const updated = [...ticketTypes]
    updated[index] = { ...updated[index], [field]: value }
    setTicketTypes(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      // buat event dulu
      const eventRes = await api.post('/events', {
        ...form,
        totalSeats: Number(form.totalSeats)
      })
      const eventId = eventRes.data.data.id

      // lalu buat ticket types
      await Promise.all(
        ticketTypes.map(ticket =>
          api.post(`/events/${eventId}/tickets`, {
            name: ticket.name,
            price: Number(ticket.price),
            quota: Number(ticket.quota)
          })
        )
      )

      navigate('/dashboard/events')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal membuat event')
    } finally {
      setLoading(false)
    }
  }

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
          <h1 style={{ fontSize: '22px', fontWeight: 500, margin: 0 }}>Buat Event Baru</h1>
        </div>

        {error && (
          <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Informasi dasar */}
          <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 1rem' }}>Informasi Dasar</h2>

            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Nama Event</label>
              <input
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="Nama event"
                required
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Deskripsi</label>
              <textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Deskripsi event"
                required
                rows={4}
                style={{ ...inputStyle, resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={labelStyle}>Lokasi</label>
                <input
                  value={form.location}
                  onChange={e => setForm({ ...form, location: e.target.value })}
                  placeholder="Jakarta"
                  required
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Kategori</label>
                <select
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                  style={{ ...inputStyle, cursor: 'pointer' }}
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={labelStyle}>Tanggal Mulai</label>
                <input
                  type="datetime-local"
                  value={form.startDate}
                  onChange={e => setForm({ ...form, startDate: e.target.value })}
                  required
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Tanggal Selesai</label>
                <input
                  type="datetime-local"
                  value={form.endDate}
                  onChange={e => setForm({ ...form, endDate: e.target.value })}
                  required
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={labelStyle}>Tipe Event</label>
                <select
                  value={form.eventType}
                  onChange={e => setForm({ ...form, eventType: e.target.value })}
                  style={{ ...inputStyle, cursor: 'pointer' }}
                >
                  <option value="FREE">Gratis</option>
                  <option value="PAID">Berbayar</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Total Kursi</label>
                <input
                  type="number"
                  value={form.totalSeats}
                  onChange={e => setForm({ ...form, totalSeats: Number(e.target.value) })}
                  min={1}
                  required
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>
                URL Gambar{' '}
                <span style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>(opsional)</span>
              </label>
              <input
                value={form.imageUrl}
                onChange={e => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://..."
                style={inputStyle}
              />
            </div>
          </div>

          {/* Ticket types */}
          <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 500, margin: 0 }}>Tipe Tiket</h2>
              <button
                type="button"
                onClick={addTicketType}
                style={{
                  background: 'var(--primary-light)',
                  color: 'var(--primary-dark)',
                  border: 'none',
                  padding: '6px 14px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
              >
                + Tambah Tipe
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {ticketTypes.map((ticket, index) => (
                <div
                  key={index}
                  style={{
                    padding: '1rem',
                    border: '0.5px solid var(--border)',
                    borderRadius: '10px',
                    background: 'var(--bg)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                      Tipe #{index + 1}
                    </span>
                    {ticketTypes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTicketType(index)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--danger)',
                          cursor: 'pointer',
                          fontSize: '13px'
                        }}
                      >
                        Hapus
                      </button>
                    )}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ ...labelStyle, fontSize: '13px' }}>Nama Tiket</label>
                      <input
                        value={ticket.name}
                        onChange={e => updateTicketType(index, 'name', e.target.value)}
                        placeholder="VIP, Regular, dll"
                        required
                        style={{ ...inputStyle, fontSize: '13px', padding: '8px 12px' }}
                      />
                    </div>
                    <div>
                      <label style={{ ...labelStyle, fontSize: '13px' }}>
                        Harga (IDR){' '}
                        {form.eventType === 'FREE' && (
                          <span style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>(gratis = 0)</span>
                        )}
                      </label>
                      <input
                        type="number"
                        value={ticket.price}
                        onChange={e => updateTicketType(index, 'price', Number(e.target.value))}
                        min={0}
                        required
                        disabled={form.eventType === 'FREE'}
                        style={{
                          ...inputStyle,
                          fontSize: '13px',
                          padding: '8px 12px',
                          background: form.eventType === 'FREE' ? 'var(--bg)' : '#fff'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ ...labelStyle, fontSize: '13px' }}>Kuota</label>
                      <input
                        type="number"
                        value={ticket.quota}
                        onChange={e => updateTicketType(index, 'quota', Number(e.target.value))}
                        min={1}
                        required
                        style={{ ...inputStyle, fontSize: '13px', padding: '8px 12px' }}
                      />
                    </div>
                  </div>
                </div>
              ))}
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
            {loading ? 'Menyimpan...' : 'Buat Event'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default CreateEventPage