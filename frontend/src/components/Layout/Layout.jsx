import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

const TITLES = {
  '/dashboard': 'Dashboard',
  '/projects': 'Projects',
  '/customers': 'Customers',
  '/bookings': 'Sales & Bookings',
  '/payments': 'Payments',
  '/reports': 'Reports',
  '/settings': 'Settings',
}

function getTitle(path) {
  const match = Object.entries(TITLES).find(([k]) => path.startsWith(k))
  return match ? match[1] : 'Real Estate PMS'
}

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { pathname } = useLocation()

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(true)} title={getTitle(pathname)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
