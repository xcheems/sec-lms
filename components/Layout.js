import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import clsx from 'clsx'

const navItems = [
  { href: '/dashboard', label: 'Tổng quan', icon: '🏠', roles: ['Admin', 'CAA', 'LECT', 'STU', 'SALE'] },
  { href: '/company', label: 'Thông tin Công ty', icon: '🏢', roles: ['Admin'] },
  { href: '/users', label: 'Người dùng', icon: '👥', roles: ['Admin'] },
  { href: '/users?role=STU', label: 'Học viên', icon: '🎓', roles: ['CAA', 'SALE'] },
  { href: '/courses', label: 'Khóa học', icon: '📚', roles: ['Admin', 'CAA', 'LECT', 'STU'] },
  { href: '/classes', label: 'Lớp học', icon: '🏫', roles: ['Admin', 'CAA', 'LECT', 'STU'] },
  { href: '/attendance', label: 'Điểm danh', icon: '✅', roles: ['Admin', 'CAA', 'LECT'] },
  { href: '/grades', label: 'Bài tập & Điểm', icon: '📝', roles: ['Admin', 'CAA', 'LECT', 'STU'] },
  { href: '/profile', label: 'Hồ sơ cá nhân', icon: '👤', roles: ['Admin', 'CAA', 'LECT', 'STU', 'SALE'] },
]

const roleColors = {
  Admin: 'bg-purple-100 text-purple-800',
  SALE: 'bg-green-100 text-green-800',
  CAA: 'bg-yellow-100 text-yellow-800',
  LECT: 'bg-blue-100 text-blue-800',
  STU: 'bg-gray-100 text-gray-800',
}

export default function Layout({ children }) {
  const { data: session } = useSession()
  const router = useRouter()
  const role = session?.user?.role

  const filteredNav = navItems.filter(item => item.roles.includes(role))

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-sm">SEC</span>
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">SEC LMS</p>
              <p className="text-xs text-gray-500">Simple English Center</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {filteredNav.map(item => {
            const isActive = router.pathname === item.href.split('?')[0]
            return (
              <Link key={item.href} href={item.href}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                )}>
                <span>{item.icon}</span>
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold">
              {session?.user?.name?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{session?.user?.name}</p>
              <span className={clsx('badge', roleColors[role])}>{role}</span>
            </div>
          </div>
          <button onClick={() => signOut({ callbackUrl: '/login' })}
            className="w-full text-left text-sm text-red-600 hover:text-red-800 px-3 py-1.5 rounded hover:bg-red-50 transition-colors">
            🚪 Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
