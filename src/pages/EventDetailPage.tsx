import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/common/Navbar'
import { useAuth } from '../context/AuthContext'
import { formatCurrency } from '../lib/formatCurrency'
import api from '../lib/axios'

interface TicketType {
  id: string
  name: string
  price: number
  quota: number
  sold: number
}

interface Review {
  id: string
  rating: number
  comment: string
  user: { name: string }
  createdAt: string
}

interface Event {
  id: string
  title: string
  description: string
  location: string
  category: string
  eventType: 'FREE' | 'PAID'
  startDate: string
  endDate: string
  totalSeats: number
  availableSeats: number
  imageUrl?: string
  organizer: { name: string }
  ticketTypes: TicketType[]
  reviews: Review[]
}

const EventDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedTicket, setSelectedTicket] = useState<string>('')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await api.get(`/events/${id}`)
        setEvent(res.data.data)
        if (res.data.data.ticketTypes.length > 0) {
          setSelectedTicket(res.data.data.ticketTypes[0].id)
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchEvent()
  }, [id])

  const handleBuyTicket = () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    if (user?.role === 'ORGANIZER') return
    navigate(`/checkout/${selectedTicket}?quantity=${quantity}&eventId=${id}`)
  }

  const selectedTicketData = event?.ticketTypes.find(t => t.id === selectedTicket)
  const avgRating = event?.reviews.length
    ? event.reviews.reduce((sum, r) => sum + r.rating, 0) / event.reviews.length
    : 0

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>Memuat...</div>
    </div>
  )

  if (!event) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>Event tidak ditemukan</div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      {/* Hero */}
      <div style={{
        height: '300px',
        background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
        display: 'flex',
        alignItems: 'flex-end',
        padding: '2rem'
      }}>
        {event.imageUrl && (
          <img src={event.imageUrl} alt={event.title} style={{ position: 'absolute', width: '100%', height: '300px', objectFit: 'cover', top: 64, left: 0, opacity: 0.3 }} />
        )}
        <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
          <span style={{
            background: event.eventType === 'FREE' ? 'var(--success-light)' : 'var(--primary-light)',
            color: event.eventType === 'FREE' ? 'var(--success)' : 'var(--primary-dark)',
            fontSize: '12px',
            fontWeight: 500,
            padding: '4px 12px',
            borderRadius: '99px',
            display: 'inline-block',
            marginBottom: '12px'
          }}>
            {event.eventType === 'FREE' ? 'Gratis' : 'Berbayar'}
          </span>
          <h1 style={{ color: '#fff', fontSize: '28px', fontWeight: 500, margin: 0 }}>{event.title}</h1>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.5rem', display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem' }}>

        {/* Left */}
        <div>
          {/* Info */}
          <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 500, margin: '0 0 1rem' }}>Informasi Event</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Tanggal Mulai</div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>
                  {new Date(event.startDate).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Tanggal Selesai</div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>
                  {new Date(event.endDate).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Lokasi</div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>📍 {event.location}</div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Kategori</div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>{event.category}</div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Penyelenggara</div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>{event.organizer.name}</div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Kursi Tersedia</div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>{event.availableSeats} / {event.totalSeats}</div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 500, margin: '0 0 1rem' }}>Deskripsi</h2>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>{event.description}</p>
          </div>

          {/* Reviews */}
          <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 500, margin: 0 }}>Ulasan</h2>
              {event.reviews.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ color: '#EF9F27', fontSize: '16px' }}>★</span>
                  <span style={{ fontWeight: 500 }}>{avgRating.toFixed(1)}</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>({event.reviews.length} ulasan)</span>
                </div>
              )}
            </div>

            {event.reviews.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Belum ada ulasan</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {event.reviews.map(review => (
                  <div key={review.id} style={{ borderTop: '0.5px solid var(--border)', paddingTop: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 500, fontSize: '14px' }}>{review.user.name}</span>
                      <div style={{ display: 'flex', gap: '2px' }}>
                        {[1,2,3,4,5].map(s => (
                          <span key={s} style={{ color: s <= review.rating ? '#EF9F27' : 'var(--border)', fontSize: '14px' }}>★</span>
                        ))}
                      </div>
                    </div>
                    {review.comment && (
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>{review.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right - Ticket selector */}
        <div>
          <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem', position: 'sticky', top: '80px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 500, margin: '0 0 1rem' }}>Pilih Tiket</h2>

            {event.ticketTypes.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Tidak ada tiket tersedia</p>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '1rem' }}>
                  {event.ticketTypes.map(ticket => (
                    <div
                      key={ticket.id}
                      onClick={() => setSelectedTicket(ticket.id)}
                      style={{
                        padding: '12px',
                        borderRadius: '8px',
                        border: '1.5px solid',
                        borderColor: selectedTicket === ticket.id ? 'var(--primary)' : 'var(--border)',
                        background: selectedTicket === ticket.id ? 'var(--primary-light)' : '#fff',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 500, fontSize: '14px' }}>{ticket.name}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            {ticket.quota - ticket.sold} tersisa
                          </div>
                        </div>
                        <div style={{ fontWeight: 500, color: 'var(--primary)' }}>
                          {event.eventType === 'FREE' ? 'Gratis' : formatCurrency(Number(ticket.price))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Quantity */}
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ fontSize: '14px', fontWeight: 500, display: 'block', marginBottom: '8px' }}>Jumlah</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      style={{ width: '36px', height: '36px', borderRadius: '8px', border: '0.5px solid var(--border)', background: '#fff', cursor: 'pointer', fontSize: '18px' }}
                    >-</button>
                    <span style={{ fontWeight: 500, fontSize: '16px', minWidth: '24px', textAlign: 'center' }}>{quantity}</span>
                    <button
                      onClick={() => setQuantity(q => q + 1)}
                      style={{ width: '36px', height: '36px', borderRadius: '8px', border: '0.5px solid var(--border)', background: '#fff', cursor: 'pointer', fontSize: '18px' }}
                    >+</button>
                  </div>
                </div>

                {/* Total */}
                {selectedTicketData && event.eventType === 'PAID' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', padding: '12px', background: 'var(--bg)', borderRadius: '8px' }}>
                    <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Total</span>
                    <span style={{ fontWeight: 500, color: 'var(--primary)' }}>
                      {formatCurrency(Number(selectedTicketData.price) * quantity)}
                    </span>
                  </div>
                )}

                <button
                  onClick={handleBuyTicket}
                  disabled={user?.role === 'ORGANIZER'}
                  style={{
                    width: '100%',
                    background: user?.role === 'ORGANIZER' ? '#B4B2A9' : 'var(--primary)',
                    color: '#fff',
                    border: 'none',
                    padding: '12px',
                    borderRadius: '8px',
                    fontSize: '15px',
                    fontWeight: 500,
                    cursor: user?.role === 'ORGANIZER' ? 'not-allowed' : 'pointer'
                  }}
                >
                  {!isAuthenticated ? 'Login untuk Beli' : user?.role === 'ORGANIZER' ? 'Organizer tidak bisa beli' : 'Beli Tiket'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default EventDetailPage