import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../../components/common/Navbar'
import EmptyState from '../../components/common/EmptyState'
import { formatCurrency } from '../../lib/formatCurrency'
import api from '../../lib/axios'

interface Event {
  id: string
  title: string
}

interface Transaction {
  id: string
  quantity: number
  finalPrice: number
  status: string
  createdAt: string
  user: { name: string; email: string }
  ticketType: { name: string }
}

const TransactionsPage = () => {
  const navigate = useNavigate()
  const [events, setEvents] = useState<Event[]>([])
  const [selectedEvent, setSelectedEvent] = useState<string>('')
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await api.get('/events/organizer/my-events')
        setEvents(res.data.data)
        if (res.data.data.length > 0) {
          setSelectedEvent(res.data.data[0].id)
        }
      } catch (err) {
        console.error(err)
      }
    }
    fetchEvents()
  }, [])

  useEffect(() => {
    if (!selectedEvent) return
    const fetchTransactions = async () => {
      setLoading(true)
      try {
        const res = await api.get(`/transactions/event/${selectedEvent}`)
        setTransactions(res.data.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchTransactions()
  }, [selectedEvent])

  const getStatusStyle = (status: string) => {
    if (status === 'SUCCESS') return { background: 'var(--success-light)', color: 'var(--success)' }
    if (status === 'PENDING') return { background: 'var(--warning-light)', color: '#633806' }
    return { background: 'var(--danger-light)', color: 'var(--danger)' }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: '1000px', margin: '2rem auto', padding: '0 1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 500, margin: 0 }}>Transaksi</h1>
          <button
            onClick={() => navigate('/dashboard')}
            style={{ background: 'none', border: '0.5px solid var(--border)', padding: '8px 16px', borderRadius: '8px', fontSize: '13px', cursor: 'pointer' }}
          >
            ← Dashboard
          </button>
        </div>

        {/* Event selector */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1rem 1.5rem', marginBottom: '1rem' }}>
          <label style={{ fontSize: '14px', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Pilih Event</label>
          <select
            value={selectedEvent}
            onChange={e => setSelectedEvent(e.target.value)}
            style={{ width: '100%', padding: '10px 14px', border: '0.5px solid var(--border)', borderRadius: '8px', fontSize: '14px', outline: 'none', background: '#fff', cursor: 'pointer' }}
          >
            {events.map(event => (
              <option key={event.id} value={event.id}>{event.title}</option>
            ))}
          </select>
        </div>

        {/* Transactions */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Memuat...</div>
          ) : transactions.length === 0 ? (
            <EmptyState message="Belum ada transaksi untuk event ini" />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '0.5px solid var(--border)' }}>
                    {['Peserta', 'Tiket', 'Qty', 'Total', 'Status', 'Tanggal'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '8px 12px', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(t => (
                    <tr key={t.id} style={{ borderBottom: '0.5px solid var(--border)' }}>
                      <td style={{ padding: '12px' }}>
                        <div style={{ fontWeight: 500 }}>{t.user.name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{t.user.email}</div>
                      </td>
                      <td style={{ padding: '12px' }}>{t.ticketType.name}</td>
                      <td style={{ padding: '12px' }}>{t.quantity}</td>
                      <td style={{ padding: '12px', fontWeight: 500, color: 'var(--success)' }}>{formatCurrency(Number(t.finalPrice))}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ ...getStatusStyle(t.status), fontSize: '12px', fontWeight: 500, padding: '3px 10px', borderRadius: '99px' }}>
                          {t.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '13px' }}>
                        {new Date(t.createdAt).toLocaleDateString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TransactionsPage