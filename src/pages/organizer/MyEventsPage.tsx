import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../../components/common/Navbar'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import EmptyState from '../../components/common/EmptyState'
import { formatCurrency } from '../../lib/formatCurrency'
import api from '../../lib/axios'

interface Event {
  id: string
  title: string
  location: string
  startDate: string
  eventType: 'FREE' | 'PAID'
  availableSeats: number
  totalSeats: number
  ticketTypes: { price: number }[]
}

const MyEventsPage = () => {
  const navigate = useNavigate()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events/organizer/my-events')
      setEvents(res.data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchEvents() }, [])

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await api.delete(`/events/${deleteId}`)
      setDeleteId(null)
      fetchEvents()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: '1000px', margin: '2rem auto', padding: '0 1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 500, margin: 0 }}>Event Saya</h1>
          <button
            onClick={() => navigate('/dashboard/events/create')}
            style={{
              background: 'var(--primary)',
              color: '#fff',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            + Buat Event
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>Memuat...</div>
        ) : events.length === 0 ? (
          <EmptyState message="Belum ada event. Buat event pertamamu!" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {events.map(event => (
              <div key={event.id} style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: 500, margin: 0 }}>{event.title}</h3>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 500,
                      padding: '2px 8px',
                      borderRadius: '99px',
                      background: event.eventType === 'FREE' ? 'var(--success-light)' : 'var(--primary-light)',
                      color: event.eventType === 'FREE' ? 'var(--success)' : 'var(--primary-dark)'
                    }}>
                      {event.eventType === 'FREE' ? 'Gratis' : 'Berbayar'}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', gap: '16px' }}>
                    <span>📍 {event.location}</span>
                    <span>📅 {new Date(event.startDate).toLocaleDateString('id-ID')}</span>
                    <span>🪑 {event.availableSeats}/{event.totalSeats} kursi</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginLeft: '1rem' }}>
                  <button
                    onClick={() => navigate(`/dashboard/events/edit/${event.id}`)}
                    style={{
                      background: 'none',
                      border: '0.5px solid var(--border)',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      cursor: 'pointer',
                      color: 'var(--text-primary)'
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteId(event.id)}
                    style={{
                      background: 'none',
                      border: '0.5px solid var(--danger)',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      cursor: 'pointer',
                      color: 'var(--danger)'
                    }}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteId}
        title="Hapus Event"
        message="Apakah kamu yakin ingin menghapus event ini? Tindakan ini tidak dapat dibatalkan."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}

export default MyEventsPage