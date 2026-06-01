import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import RoleRoute from './RoleRoute'

import LandingPage from '../pages/LandingPage'
import EventDetailPage from '../pages/EventDetailPage'
import CheckoutPage from '../pages/CheckoutPage'
import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'

import DashboardPage from '../pages/organizer/DashboardPage'
import CreateEventPage from '../pages/organizer/CreateEventPage'
import EditEventPage from '../pages/organizer/EditEventPage'
import MyEventsPage from '../pages/organizer/MyEventsPage'
import TransactionsPage from '../pages/organizer/TransactionsPage'

import ProfilePage from '../pages/customer/ProfilePage'
import MyTicketsPage from '../pages/customer/MyTicketsPage'
import PointsPage from '../pages/customer/PointsPage'

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/events/:id" element={<EventDetailPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Customer routes */}
      <Route path="/checkout/:ticketTypeId" element={
        <RoleRoute role="CUSTOMER">
          <CheckoutPage />
        </RoleRoute>
      } />
      <Route path="/profile" element={
        <RoleRoute role="CUSTOMER">
          <ProfilePage />
        </RoleRoute>
      } />
      <Route path="/my-tickets" element={
        <RoleRoute role="CUSTOMER">
          <MyTicketsPage />
        </RoleRoute>
      } />
      <Route path="/points" element={
        <RoleRoute role="CUSTOMER">
          <PointsPage />
        </RoleRoute>
      } />

      {/* Organizer routes */}
      <Route path="/dashboard" element={
        <RoleRoute role="ORGANIZER">
          <DashboardPage />
        </RoleRoute>
      } />
      <Route path="/dashboard/events" element={
        <RoleRoute role="ORGANIZER">
          <MyEventsPage />
        </RoleRoute>
      } />
      <Route path="/dashboard/events/create" element={
        <RoleRoute role="ORGANIZER">
          <CreateEventPage />
        </RoleRoute>
      } />
      <Route path="/dashboard/events/edit/:id" element={
        <RoleRoute role="ORGANIZER">
          <EditEventPage />
        </RoleRoute>
      } />
      <Route path="/dashboard/transactions" element={
        <RoleRoute role="ORGANIZER">
          <TransactionsPage />
        </RoleRoute>
      } />
    </Routes>
  )
}

export default AppRoutes