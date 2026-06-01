import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../../components/common/Navbar'
import EmptyState from '../../components/common/EmptyState'
import { formatCurrency } from '../../lib/formatCurrency'
import api from '../../lib/axios'

interface Transaction {
  id: string
  quantity: number
  finalPrice: number
  status: 'PENDING' | 'SUCCESS' | 'CANCELLED'
  createdAt: string
  event: { id: string; title: string; location: string; startDate: string }
  ticketType: { name: string; price: number }
}

const MyTicketsPage = () => {
  const navigate = useNavigate()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await api.get('/transactions/my')
        setTransactions(res.data.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchTransactions()
  }, [])

  const getStatusStyle = (status: string) => {
    if (status === 'SUCCESS') return { background: 'var(--success-light)', color: 'var(--success)' }
    if (status === 'PENDING') return { background: 'var(--warning-light)', color: '#633806' }
    return { background: 'var(--danger-light)', color: 'var(--danger)' }
  }

  const getStatusLabel = (status: string) => {
    if (status === 'SUCCESS') return 'Berhasil'
    if (status === 'PENDING') return 'Menunggu'
    return 'Dibatalkan'
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '0 1.5rem' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 500, marginBottom: '1.5rem' }}>Tiket Saya</h1>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>Memuat...</div>
        ) : transactions.length === 0 ? (
          <EmptyState message="Belum ada tiket. Yuk beli tiket event favoritmu!" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {transactions.map(t => (
              <div
                key={t.id}
                style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.25rem' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <h3
                      onClick={() => navigate(`/events/${t.event.id}`)}
                      style={{ fontSize: '15px', fontWeight: 500, margin: '0 0 4px', cursor: 'pointer', color: 'var(--primary)' }}
                    >
                      {t.event.title}
                    </h3>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', gap: '12px' }}>
                      <span>📍 {t.event.location}</span>
                      <span>📅 {new Date(t.event.startDate).toLocaleDateString('id-ID')}</span>
                    </div>
                  </div>
                  <span style={{
                    ...getStatusStyle(t.status),
                    fontSize: '12px',
                    fontWeight: 500,
                    padding: '3px 10px',
                    borderRadius: '99px'
                  }}>
                    {getStatusLabel(t.status)}
                  </span>
                </div>

                <div style={{ borderTop: '0.5px solid var(--border)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <span>{t.ticketType.name}</span>
                    <span style={{ margin: '0 8px' }}>·</span>
                    <span>{t.quantity} tiket</span>
                  </div>
                  <span style={{ fontWeight: 500, color: 'var(--primary)' }}>
                    {formatCurrency(Number(t.finalPrice))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyTicketsPage