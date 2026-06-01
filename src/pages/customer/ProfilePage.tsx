import { useState, useEffect } from 'react'
import Navbar from '../../components/common/Navbar'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/axios'

const ProfilePage = () => {
  const { login, token } = useAuth()
  const [profile, setProfile] = useState<any>(null)
  const [fetching, setFetching] = useState(true)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', password: '' })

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
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/profile')
        setProfile(res.data.data)
        setForm({ name: res.data.data.name, email: res.data.data.email, password: '' })
      } catch (err) {
        console.error(err)
      } finally {
        setFetching(false)
      }
    }
    fetchProfile()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    setLoading(true)
    try {
      const body: any = { name: form.name, email: form.email }
      if (form.password) body.password = form.password
      const res = await api.put('/users/profile', body)
      login(token!, res.data.data)
      setProfile(res.data.data)
      setSuccess(true)
      setForm(f => ({ ...f, password: '' }))
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal update profile')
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
      <div style={{ maxWidth: '600px', margin: '2rem auto', padding: '0 1.5rem' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 500, marginBottom: '1.5rem' }}>Profile Saya</h1>

        {/* Referral code */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 1rem' }}>Kode Referral</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              flex: 1,
              padding: '12px 16px',
              background: 'var(--primary-light)',
              borderRadius: '8px',
              fontSize: '18px',
              fontWeight: 500,
              color: 'var(--primary-dark)',
              letterSpacing: '2px'
            }}>
              {profile?.referralCode}
            </div>
            <button
              onClick={() => navigator.clipboard.writeText(profile?.referralCode || '')}
              style={{
                background: 'var(--primary)',
                color: '#fff',
                border: 'none',
                padding: '10px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer'
              }}
            >
              Salin
            </button>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '8px 0 0' }}>
            Bagikan kode ini ke teman untuk mendapatkan 10.000 poin
          </p>
        </div>

        {/* Points balance */}
        <div style={{
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
          borderRadius: '12px',
          padding: '1.5rem',
          marginBottom: '1rem'
        }}>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', marginBottom: '4px' }}>Saldo Points</div>
          <div style={{ fontSize: '28px', fontWeight: 500, color: '#fff' }}>
            {(profile?.pointsBalance || 0).toLocaleString('id-ID')} pts
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>
            Bisa digunakan untuk diskon pembelian tiket
          </div>
        </div>

        {/* Edit profile */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 1rem' }}>Edit Profile</h2>

          {success && (
            <div style={{ background: 'var(--success-light)', color: 'var(--success)', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', marginBottom: '1rem' }}>
              Profile berhasil diupdate!
            </div>
          )}

          {error && (
            <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Nama</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required style={inputStyle} />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Email</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required style={inputStyle} />
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={labelStyle}>
                Password baru{' '}
                <span style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>(kosongkan jika tidak ingin mengubah)</span>
              </label>
              <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" style={inputStyle} />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                background: loading ? '#B4B2A9' : 'var(--primary)',
                color: '#fff',
                border: 'none',
                padding: '12px',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: 500,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Menyimpan...' : 'Simpan'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage