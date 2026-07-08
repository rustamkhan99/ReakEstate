import { Menu, Bell } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Header({ onMenuClick, title }) {
  const { user } = useAuth()
  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-gray-100 px-4 py-3 flex items-center gap-4">
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-xl hover:bg-gray-100 text-gray-600 transition-all"
      >
        <Menu size={20} />
      </button>
      <h1 className="text-lg font-semibold text-gray-900 flex-1 truncate">{title}</h1>
      <div className="flex items-center gap-2">
        <button className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 relative">
          <Bell size={18} />
        </button>
        <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-gray-100">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 text-xs font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <span className="text-sm font-medium text-gray-700 hidden md:block">{user?.name}</span>
        </div>
      </div>
    </header>
  )
}
