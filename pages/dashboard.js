import { useSession, getSession } from 'next-auth/react'
import Layout from '../components/Layout'
import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import Head from 'next/head'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444']

const StatCard = ({ label, value, icon, color }) => (
  <div className="card flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
)

export default function Dashboard() {
  const { data: session } = useSession()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(setStats)
  }, [])

  const role = session?.user?.role

  return (
    <>
      <Head><title>Dashboard - SEC LMS</title></Head>
      <Layout>
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">
              Xin chào, {session?.user?.name}! 👋
            </h1>
            <p className="text-gray-500 mt-1">Chào mừng đến với SEC LMS</p>
          </div>

          {/* Stats */}
          {['Admin', 'CAA'].includes(role) && stats && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard label="Tổng học viên" value={stats.totalStudents} icon="🎓" color="bg-blue-50" />
                <StatCard label="Giảng viên" value={stats.totalLecturers} icon="👨‍🏫" color="bg-green-50" />
                <StatCard label="Lớp đang hoạt động" value={stats.activeClasses} icon="🏫" color="bg-yellow-50" />
                <StatCard label="Khóa học" value={stats.totalCourses} icon="📚" color="bg-purple-50" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Monthly students chart */}
                <div className="card">
                  <h2 className="text-lg font-semibold mb-4">Học viên mới theo tháng</h2>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={stats.monthlyStudents.map(m => ({
                      name: `T${m._id.month}`,
                      'Học viên': m.count
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="Học viên" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Class status pie */}
                <div className="card">
                  <h2 className="text-lg font-semibold mb-4">Trạng thái lớp học</h2>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={stats.classStatus.map(s => ({
                          name: s._id === 'active' ? 'Đang học' : s._id === 'upcoming' ? 'Sắp khai giảng' : 'Đã kết thúc',
                          value: s.count
                        }))}
                        cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                        {stats.classStatus.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {/* Role-based quick links */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            {role === 'STU' && <>
              <QuickLink href="/classes" icon="🏫" title="Lớp học của tôi" desc="Xem thông tin các lớp đang học" />
              <QuickLink href="/grades" icon="📝" title="Bài tập & Điểm" desc="Xem điểm và bài tập được giao" />
              <QuickLink href="/courses" icon="📚" title="Tài nguyên học tập" desc="Truy cập tài liệu khóa học" />
            </>}
            {role === 'LECT' && <>
              <QuickLink href="/classes" icon="🏫" title="Lớp học" desc="Quản lý lớp học của bạn" />
              <QuickLink href="/attendance" icon="✅" title="Điểm danh" desc="Điểm danh học viên" />
              <QuickLink href="/grades" icon="📝" title="Chấm điểm" desc="Chấm bài tập học viên" />
            </>}
            {role === 'SALE' && <>
              <QuickLink href="/users?role=STU" icon="🎓" title="Học viên" desc="Quản lý thông tin học viên" />
              <QuickLink href="/courses" icon="📚" title="Khóa học" desc="Xem thông tin khóa học" />
            </>}
          </div>
        </div>
      </Layout>
    </>
  )
}

function QuickLink({ href, icon, title, desc }) {
  return (
    <a href={href} className="card hover:shadow-md transition-shadow cursor-pointer group">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{title}</h3>
      <p className="text-sm text-gray-500 mt-1">{desc}</p>
    </a>
  )
}

export async function getServerSideProps(context) {
  const session = await getSession(context)
  if (!session) return { redirect: { destination: '/login', permanent: false } }
  return { props: {} }
}
