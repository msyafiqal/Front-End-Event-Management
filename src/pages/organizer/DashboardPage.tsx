import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../../components/common/Navbar'
import { formatCurrency } from '../../lib/formatCurrency'
import api from '../../lib/axios'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface Stats {
  totalEvents: number
  totalRevenue: number
  totalTicketsSold: number
  totalAttendees: number
  avgRating: number
}

interface ChartData {
  date: string
  revenue: number
}

interface EventStat {
  id: string
  title: string
  ticketsSold: number
  revenue: number
  avgRating: number
  availableSeats: number
  totalSeats: number
}

const DashboardPage = () => {
  const navigate = useNavigate()
  const [stats, setStats] = useState<Stats | null>(null)
  const [chartData, setChartData] = useState<ChartData[]>([])
  const [eventStats, setEventStats] = useState<EventStat[]>([])
  const [range, setRange] = useState<'daily' | 'monthly' | 'yearly'>('monthly')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, chartRes, eventStatsRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/revenue', { params: { range } }),
          api.get('/dashboard/events')
        ])
        setStats(statsRes.data.data)
        setChartData(chartRes.data.data)
        setEventStats(eventStatsRes.data.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [range])

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>Memuat...</div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: '1200px', margin: '2rem auto', padding: '0 1.5rem' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 500, margin: 0 }}>Dashboard</h1>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => navigate('/dashboard/events')}
              style={{ background: 'none', border: '0.5px solid var(--border)', padding: '8px 16px', borderRadius: '8px', fontSize: '13px', cursor: 'pointer' }}
            >
              Event Saya
            </button>
            <button
              onClick={() => navigate('/dashboard/events/create')}
              style={{ background: 'var(--primary)', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}
            >
              + Buat Event
            </button>
          </div>
        </div>

        {/* Stat cards */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '2rem' }}>
            {[
              { label: 'Total Event', value: stats.totalEvents, color: 'var(--primary)' },
              { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue), color: 'var(--success)' },
              { label: 'Tiket Terjual', value: stats.totalTicketsSold, color: 'var(--accent)' },
              { label: 'Total Peserta', value: stats.totalAttendees, color: 'var(--warning)' },
              { label: 'Avg Rating', value: `${stats.avgRating} ★`, color: '#EF9F27' },
            ].map(stat => (
              <div key={stat.label} style={{ background: 'var(--color-background-secondary)', borderRadius: '8px', padding: '1rem' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>{stat.label}</div>
                <div style={{ fontSize: '22px', fontWeight: 500, color: stat.color }}>{stat.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Revenue chart */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 500, margin: 0 }}>Grafik Revenue</h2>
            <div style={{ display: 'flex', gap: '6px' }}>
              {(['daily', 'monthly', 'yearly'] as const).map(r => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  style={{
                    padding: '4px 12px',
                    borderRadius: '6px',
                    border: '0.5px solid',
                    borderColor: range === r ? 'var(--primary)' : 'var(--border)',
                    background: range === r ? 'var(--primary-light)' : '#fff',
                    color: range === r ? 'var(--primary-dark)' : 'var(--text-secondary)',
                    fontSize: '12px',
                    cursor: 'pointer',
                    fontWeight: range === r ? 500 : 400
                  }}
                >
                  {r === 'daily' ? 'Harian' : r === 'monthly' ? 'Bulanan' : 'Tahunan'}
                </button>
              ))}
            </div>
          </div>

          {chartData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)', fontSize: '14px' }}>
              Belum ada data revenue
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Line type="monotone" dataKey="revenue" stroke="#7F77DD" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Event stats table */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 1rem' }}>Statistik Per Event</h2>
          {eventStats.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)', fontSize: '14px' }}>Belum ada event</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '0.5px solid var(--border)' }}>
                    {['Event', 'Tiket Terjual', 'Revenue', 'Rating', 'Kursi'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '8px 12px', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {eventStats.map(event => (
                    <tr key={event.id} style={{ borderBottom: '0.5px solid var(--border)' }}>
                      <td style={{ padding: '12px', fontWeight: 500 }}>{event.title}</td>
                      <td style={{ padding: '12px' }}>{event.ticketsSold}</td>
                      <td style={{ padding: '12px', color: 'var(--success)', fontWeight: 500 }}>{formatCurrency(event.revenue)}</td>
                      <td style={{ padding: '12px', color: '#EF9F27' }}>{event.avgRating > 0 ? `${event.avgRating} ★` : '-'}</td>
                      <td style={{ padding: '12px' }}>{event.availableSeats}/{event.totalSeats}</td>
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

export default DashboardPage