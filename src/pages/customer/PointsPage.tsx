import { useState, useEffect } from 'react'
import Navbar from '../../components/common/Navbar'
import EmptyState from '../../components/common/EmptyState'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/axios'

interface PointsLedger {
  id: string
  amount: number
  source: string
  expiresAt: string
  createdAt: string
}

const PointsPage = () => {
  const { user } = useAuth()
  const [history, setHistory] = useState<PointsLedger[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPoints = async () => {
      try {
        const res = await api.get('/users/points')
        setHistory(res.data.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchPoints()
  }, [])

  const getSourceLabel = (source: string) => {
    if (source === 'REFERRAL') return 'Referral'
    if (source === 'REDEEMED') return 'Digunakan'
    return source
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: '600px', margin: '2rem auto', padding: '0 1.5rem' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 500, marginBottom: '1.5rem' }}>Points Saya</h1>

        {/* Balance card */}
        <div style={{
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
          borderRadius: '12px',
          padding: '2rem',
          marginBottom: '1.5rem',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)', marginBottom: '8px' }}>Total Saldo Points</div>
          <div style={{ fontSize: '40px', fontWeight: 500, color: '#fff' }}>
            {(user?.pointsBalance || 0).toLocaleString('id-ID')}
          </div>
          <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)', marginTop: '4px' }}>points</div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', marginTop: '12px' }}>
            Setara dengan diskon Rp {(user?.pointsBalance || 0).toLocaleString('id-ID')}
          </div>
        </div>

        {/* Info */}
        <div style={{ background: 'var(--primary-light)', borderRadius: '12px', padding: '1rem 1.25rem', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 500, color: 'var(--primary-dark)', margin: '0 0 8px' }}>Cara mendapatkan points</h3>
          <ul style={{ fontSize: '13px', color: 'var(--primary-dark)', margin: 0, paddingLeft: '1.25rem', lineHeight: 1.8 }}>
            <li>Bagikan kode referral kamu ke teman</li>
            <li>Setiap teman yang daftar pakai kode kamu = +10.000 points</li>
            <li>Points berlaku 3 bulan sejak diterima</li>
          </ul>
        </div>

        {/* History */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 1rem' }}>Riwayat Points</h2>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Memuat...</div>
          ) : history.length === 0 ? (
            <EmptyState message="Belum ada riwayat points" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              {history.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '0.5px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 500 }}>{getSourceLabel(item.source)}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      Berlaku hingga {new Date(item.expiresAt).toLocaleDateString('id-ID')}
                    </div>
                  </div>
                  <span style={{
                    fontSize: '15px',
                    fontWeight: 500,
                    color: item.amount > 0 ? 'var(--success)' : 'var(--danger)'
                  }}>
                    {item.amount > 0 ? '+' : ''}{item.amount.toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PointsPage