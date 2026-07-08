import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import {
  LayoutDashboard, FolderOpen, Users, ShoppingBag,
  CreditCard, BarChart2, Settings, LogOut, Building2, X, ChevronDown
} from 'lucide-react'
import { useState } from 'react'
import clsx from 'clsx'

const NAV = [
  { icon: LayoutDashboard, label: 'Dashboard', to: '/dashboard' },
  {
    icon: FolderOpen, label: 'Projects', children: [
      { to: '/projects', label: 'All Projects' },
      { to: '/projects/new', label: 'Create Project' },
    ]
  },
  {
    icon: Users, label: 'Customers', children: [
      { to: '/customers', label: 'All Customers' },
      { to: '/customers/new', label: 'Add Customer' },
    ]
  },
  {
    icon: ShoppingBag, label: 'Sales', children: [
      { to: '/bookings', label: 'All Bookings' },
      { to: '/bookings/new', label: 'New Booking' },
    ]
  },
  {
    icon: CreditCard, label: 'Payments', children: [
      { to: '/payments/new', label: 'Record Payment' },
      { to: '/payments', label: 'Payment History' },
    ]
  },
  {
    icon: BarChart2, label: 'Reports', children: [
      { to: '/reports/plots', label: 'Plot Status' },
      { to: '/reports/sales', label: 'Sales Report' },
      { to: '/reports/ledger', label: 'Customer Ledger' },
      { to: '/reports/due', label: 'Installment Due' },
      { to: '/reports/revenue', label: 'Revenue' },
    ]
  },
  {
    icon: Settings, label: 'Settings', children: [
      { to: '/settings/company', label: 'Company Profile' },
      { to: '/settings/users', label: 'Users' },
    ]
  },
]

function NavItem({ item, onClose }) {
  const [open, setOpen] = useState(false)
  const Icon = item.icon

  if (item.to) {
    return (
      <NavLink
        to={item.to}
        onClick={onClose}
        className={({ isActive }) =>
          clsx('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
            isActive ? 'bg-primary-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900')
        }
      >
        <Icon className="w-4.5 h-4.5 flex-shrink-0" size={18} />
        {item.label}
      </NavLink>
    )
  }

  return (
    <div>
      <button
        onClick={() => setOpen(p => !p)}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all"
      >
        <Icon size={18} className="flex-shrink-0" />
        <span className="flex-1 text-left">{item.label}</span>
        <ChevronDown size={14} className={clsx('transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="ml-7 mt-1 space-y-0.5 border-l-2 border-gray-100 pl-3">
          {item.children.map(c => (
            <NavLink
              key={c.to}
              to={c.to}
              onClick={onClose}
              className={({ isActive }) =>
                clsx('block px-3 py-2 rounded-lg text-sm transition-all',
                  isActive ? 'text-primary-600 font-semibold bg-primary-50' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50')
              }
            >
              {c.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
    toast.success('Logged out')
  }

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden" onClick={onClose} />
      )}

      <aside className={clsx(
        'fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-100 z-50 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-sm font-bold text-gray-900 leading-tight">Real Estate</div>
              <div className="text-xs text-gray-400">PMS v1.0</div>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV.map(item => <NavItem key={item.label} item={item} onClose={onClose} />)}
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-gray-100 space-y-2">
          <div className="flex items-center gap-3 px-3 py-2.5 bg-gray-50 rounded-xl">
            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 text-xs font-bold flex-shrink-0">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-gray-800 truncate">{user?.name}</div>
              <div className="text-xs text-gray-400 capitalize">{user?.role?.replace('_',' ')}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-600 hover:bg-red-50 transition-all font-medium">
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  )
}
