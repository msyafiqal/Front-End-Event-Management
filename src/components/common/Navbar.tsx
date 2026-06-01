import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav style={{ background: '#fff', borderBottom: '0.5px solid var(--border)' }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 1.5rem',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none' }}>
          <span style={{ fontSize: '20px', fontWeight: 500, color: 'var(--primary)' }}>
            EventHub
          </span>
        </Link>

        {/* Nav links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <Link to="/" style={{ textDecoration: 'none', color: 'var(--text-secondary)', fontSize: '14px' }}>
            Events
          </Link>

          {!isAuthenticated ? (
            <div style={{ display: 'flex', gap: '12px' }}>
              <Link to="/login" style={{
                textDecoration: 'none',
                color: 'var(--primary)',
                fontSize: '14px',
                fontWeight: 500
              }}>
                Login
              </Link>
              <Link to="/register" style={{
                textDecoration: 'none',
                background: 'var(--primary)',
                color: '#fff',
                fontSize: '14px',
                fontWeight: 500,
                padding: '8px 16px',
                borderRadius: '8px'
              }}>
                Register
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {user?.role === 'ORGANIZER' && (
                <Link to="/dashboard" style={{
                  textDecoration: 'none',
                  color: 'var(--text-secondary)',
                  fontSize: '14px'
                }}>
                  Dashboard
                </Link>
              )}
              {user?.role === 'CUSTOMER' && (
                <>
                  <Link to="/my-tickets" style={{
                    textDecoration: 'none',
                    color: 'var(--text-secondary)',
                    fontSize: '14px'
                  }}>
                    My Tickets
                  </Link>
                  <Link to="/points" style={{
                    textDecoration: 'none',
                    color: 'var(--text-secondary)',
                    fontSize: '14px'
                  }}>
                    Points
                  </Link>
                  
                </>
              )}
              <Link to="/profile" style={{
                textDecoration: 'none',
                color: 'var(--text-secondary)',
                fontSize: '14px'
              }}>
                {user?.name}
              </Link>
              <button onClick={handleLogout} style={{
                background: 'none',
                border: '1px solid var(--danger)',
                color: 'var(--danger)',
                fontSize: '14px',
                padding: '6px 14px',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar