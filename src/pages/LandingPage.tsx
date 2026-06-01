import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/common/Navbar'
import EmptyState from '../components/common/EmptyState'
import { useDebounce } from '../hooks/useDebounce'
import { formatCurrency } from '../lib/formatCurrency'
import api from '../lib/axios'

interface Event {
  id: string
  title: string
  description: string
  location: string
  category: string
  eventType: 'FREE' | 'PAID'
  startDate: string
  availableSeats: number
  imageUrl?: string
  organizer: { name: string }
  ticketTypes: { price: number }[]
}

const CATEGORIES = ['Semua', 'Music', 'Tech', 'Food', 'Sport', 'Art', 'Business', 'Education']

const LandingPage = () => {
  const navigate = useNavigate()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Semua')
  const [location, setLocation] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const debouncedSearch = useDebounce(search, 500)

  const fetchEvents = async () => {
    setLoading(true)
    try {
      const params: any = { page, limit: 9 }
      if (debouncedSearch) params.search = debouncedSearch
      if (category !== 'Semua') params.category = category
      if (location) params.location = location

      const res = await api.get('/events', { params })
      setEvents(res.data.data?.data || [])
      setTotalPages(res.data.data?.meta?.totalPages || 1)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, category, location])

  useEffect(() => {
    fetchEvents()
  }, [debouncedSearch, category, location, page])

  const getLowestPrice = (ticketTypes: { price: number }[]) => {
    if (!ticketTypes || ticketTypes.length === 0) return 0
    return Math.min(...ticketTypes.map(t => Number(t.price)))
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
        padding: '4rem 1.5rem',
        textAlign: 'center'
      }}>
        <h1 style={{ color: '#fff', fontSize: '36px', fontWeight: 500, margin: '0 0 1rem' }}>
          Temukan Event Seru di Sekitarmu
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '16px', margin: '0 0 2rem' }}>
          Ribuan event menakjubkan menunggumu
        </p>

        {/* Search bar */}
        <div style={{
          maxWidth: '600px',
          margin: '0 auto',
          display: 'flex',
          gap: '12px',
          flexWrap: 'wrap'
        }}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari event..."
            style={{
              flex: 1,
              minWidth: '200px',
              padding: '12px 16px',
              borderRadius: '10px',
              border: 'none',
              fontSize: '15px',
              outline: 'none'
            }}
          />
          <input
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="Lokasi"
            style={{
              width: '160px',
              padding: '12px 16px',
              borderRadius: '10px',
              border: 'none',
              fontSize: '15px',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.5rem' }}>

        {/* Category filter */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '2rem' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: '6px 16px',
                borderRadius: '99px',
                border: '1px solid',
                borderColor: category === cat ? 'var(--primary)' : 'var(--border)',
                background: category === cat ? 'var(--primary-light)' : '#fff',
                color: category === cat ? 'var(--primary-dark)' : 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: category === cat ? 500 : 400,
                cursor: 'pointer'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Events grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
            Memuat event...
          </div>
        ) : events.length === 0 ? (
          <EmptyState message="Tidak ada event yang ditemukan" />
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '20px',
            marginBottom: '2rem'
          }}>
            {events.map(event => (
              <div
                key={event.id}
                onClick={() => navigate(`/events/${event.id}`)}
                style={{
                  background: '#fff',
                  borderRadius: '12px',
                  border: '0.5px solid var(--border)',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'transform 0.15s, box-shadow 0.15s'
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'
                  ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                  ;(e.currentTarget as HTMLDivElement).style.boxShadow = 'none'
                }}
              >
                {/* Card image */}
                <div style={{
                  height: '160px',
                  background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}>
                  {event.imageUrl && (
                    <img src={event.imageUrl} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  )}
                  <span style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    background: event.eventType === 'FREE' ? 'var(--success-light)' : 'var(--primary-light)',
                    color: event.eventType === 'FREE' ? 'var(--success)' : 'var(--primary-dark)',
                    fontSize: '12px',
                    fontWeight: 500,
                    padding: '3px 10px',
                    borderRadius: '99px'
                  }}>
                    {event.eventType === 'FREE' ? 'Gratis' : 'Berbayar'}
                  </span>
                </div>

                {/* Card body */}
                <div style={{ padding: '16px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 500, margin: '0 0 6px', color: 'var(--text-primary)' }}>
                    {event.title}
                  </h3>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 4px' }}>
                    📍 {event.location}
                  </p>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 12px' }}>
                    📅 {new Date(event.startDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--primary)' }}>
                      {event.eventType === 'FREE' ? 'Gratis' : formatCurrency(getLowestPrice(event.ticketTypes))}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {event.availableSeats} kursi tersisa
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '2rem' }}>
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: '0.5px solid var(--border)',
                background: page === 1 ? 'var(--bg)' : '#fff',
                color: page === 1 ? 'var(--text-secondary)' : 'var(--text-primary)',
                cursor: page === 1 ? 'not-allowed' : 'pointer',
                fontSize: '14px'
              }}
            >
              ← Prev
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '0.5px solid',
                  borderColor: page === p ? 'var(--primary)' : 'var(--border)',
                  background: page === p ? 'var(--primary)' : '#fff',
                  color: page === p ? '#fff' : 'var(--text-primary)',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: page === p ? 500 : 400
                }}
              >
                {p}
              </button>
            ))}

            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: '0.5px solid var(--border)',
                background: page === totalPages ? 'var(--bg)' : '#fff',
                color: page === totalPages ? 'var(--text-secondary)' : 'var(--text-primary)',
                cursor: page === totalPages ? 'not-allowed' : 'pointer',
                fontSize: '14px'
              }}
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default LandingPage