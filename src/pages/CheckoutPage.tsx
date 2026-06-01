import { useState, useEffect } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/common/Navbar'
import { useAuth } from '../context/AuthContext'
import { formatCurrency } from '../lib/formatCurrency'
import api from '../lib/axios'

interface TicketType {
  id: string
  name: string
  price: number
  event: {
    id: string
    title: string
    location: string
    startDate: string
    eventType: 'FREE' | 'PAID'
  }
}

const CheckoutPage = () => {
  const { ticketTypeId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const quantity = Number(searchParams.get('quantity')) || 1
  const eventId = searchParams.get('eventId') || ''

  const [ticketType, setTicketType] = useState<TicketType | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [voucherCode, setVoucherCode] = useState('')
  const [voucherValid, setVoucherValid] = useState<boolean | null>(null)
  const [voucherDiscount, setVoucherDiscount] = useState(0)
  const [usePoints, setUsePoints] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const res = await api.get(`/events/${eventId}/tickets`)
        const ticket = res.data.data.find((t: TicketType) => t.id === ticketTypeId)
        setTicketType(ticket)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    if (eventId) fetchTicket()
  }, [eventId, ticketTypeId])

  const basePrice = ticketType ? Number(ticketType.price) * quantity : 0
  const pointsDeduction = usePoints ? Math.min(user?.pointsBalance || 0, basePrice - voucherDiscount) : 0
  const finalPrice = Math.max(0, basePrice - voucherDiscount - pointsDeduction)

  const handleCheckVoucher = async () => {
    if (!voucherCode) return
    try {
      const res = await api.get('/vouchers/check', { params: { code: voucherCode, eventId } })
      const voucher = res.data.data
      setVoucherValid(true)
      setVoucherDiscount((basePrice * voucher.discountPct) / 100)
    } catch {
      setVoucherValid(false)
      setVoucherDiscount(0)
    }
  }

  const handleSubmit = async () => {
    setError('')
    setSubmitting(true)
    try {
      await api.post('/transactions', {
        eventId,
        ticketTypeId,
        quantity,
        voucherCode: voucherValid ? voucherCode : undefined,
        usePoints
      })
      setSuccess(true)
      setTimeout(() => navigate('/my-tickets'), 2000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Transaksi gagal')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>Memuat...</div>
    </div>
  )

  if (success) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <div style={{ fontSize: '48px', marginBottom: '1rem' }}>🎉</div>
        <h2 style={{ fontWeight: 500, color: 'var(--success)' }}>Transaksi Berhasil!</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Mengalihkan ke tiket saya...</p>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: '600px', margin: '2rem auto', padding: '0 1.5rem' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 500, marginBottom: '1.5rem' }}>Checkout</h1>

        {/* Event info */}
        {ticketType && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 0.5rem' }}>Detail Pemesanan</h2>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              {ticketType.event?.title}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px' }}>
              <span>Tipe tiket</span>
              <span style={{ fontWeight: 500 }}>{ticketType.name}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px' }}>
              <span>Jumlah</span>
              <span style={{ fontWeight: 500 }}>{quantity}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span>Harga satuan</span>
              <span style={{ fontWeight: 500 }}>{formatCurrency(Number(ticketType.price))}</span>
            </div>
          </div>
        )}

        {/* Voucher */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 1rem' }}>Kode Voucher</h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              value={voucherCode}
              onChange={e => { setVoucherCode(e.target.value); setVoucherValid(null); setVoucherDiscount(0) }}
              placeholder="Masukkan kode voucher"
              style={{
                flex: 1,
                padding: '10px 14px',
                border: '0.5px solid var(--border)',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none'
              }}
            />
            <button
              onClick={handleCheckVoucher}
              style={{
                background: 'var(--primary)',
                color: '#fff',
                border: 'none',
                padding: '10px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 500,
                cursor: 'pointer'
              }}
            >
              Pakai
            </button>
          </div>
          {voucherValid === true && (
            <p style={{ color: 'var(--success)', fontSize: '13px', marginTop: '6px' }}>
              ✓ Voucher berhasil — hemat {formatCurrency(voucherDiscount)}
            </p>
          )}
          {voucherValid === false && (
            <p style={{ color: 'var(--danger)', fontSize: '13px', marginTop: '6px' }}>
              ✗ Voucher tidak valid atau sudah habis
            </p>
          )}
        </div>

        {/* Points */}
        {(user?.pointsBalance || 0) > 0 && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 4px' }}>Gunakan Points</h2>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                  Saldo points: {formatCurrency(user?.pointsBalance || 0)}
                </p>
              </div>
              <div
                onClick={() => setUsePoints(!usePoints)}
                style={{
                  width: '44px',
                  height: '24px',
                  borderRadius: '99px',
                  background: usePoints ? 'var(--primary)' : 'var(--border)',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'background 0.2s'
                }}
              >
                <div style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: '#fff',
                  position: 'absolute',
                  top: '3px',
                  left: usePoints ? '23px' : '3px',
                  transition: 'left 0.2s'
                }} />
              </div>
            </div>
            {usePoints && (
              <p style={{ fontSize: '13px', color: 'var(--success)', marginTop: '8px' }}>
                ✓ Points digunakan — hemat {formatCurrency(pointsDeduction)}
              </p>
            )}
          </div>
        )}

        {/* Summary */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 1rem' }}>Ringkasan</h2>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px' }}>
            <span>Subtotal</span>
            <span>{formatCurrency(basePrice)}</span>
          </div>
          {voucherDiscount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px', color: 'var(--success)' }}>
              <span>Diskon voucher</span>
              <span>- {formatCurrency(voucherDiscount)}</span>
            </div>
          )}
          {pointsDeduction > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px', color: 'var(--success)' }}>
              <span>Points</span>
              <span>- {formatCurrency(pointsDeduction)}</span>
            </div>
          )}
          <div style={{ borderTop: '0.5px solid var(--border)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 500 }}>
            <span>Total</span>
            <span style={{ color: 'var(--primary)' }}>{formatCurrency(finalPrice)}</span>
          </div>
        </div>

        {error && (
          <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={submitting}
          style={{
            width: '100%',
            background: submitting ? '#B4B2A9' : 'var(--primary)',
            color: '#fff',
            border: 'none',
            padding: '14px',
            borderRadius: '8px',
            fontSize: '15px',
            fontWeight: 500,
            cursor: submitting ? 'not-allowed' : 'pointer'
          }}
        >
          {submitting ? 'Memproses...' : `Bayar ${formatCurrency(finalPrice)}`}
        </button>
      </div>
    </div>
  )
}

export default CheckoutPage