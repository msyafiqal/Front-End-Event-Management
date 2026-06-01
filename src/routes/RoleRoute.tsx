import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  role: 'CUSTOMER' | 'ORGANIZER'
}

const RoleRoute = ({ children, role }: Props) => {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (user?.role !== role) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

export default RoleRoute