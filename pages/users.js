import { useState, useEffect, useCallback } from 'react'
import { useSession, getSession } from 'next-auth/react'
import Layout from '../components/Layout'
import Head from 'next/head'

const ROLES = ['Admin', 'SALE', 'CAA', 'LECT', 'STU']
const roleColors = {
  Admin: 'bg-purple-100 text-purple-800',
  SALE: 'bg-green-100 text-green-800',
  CAA: 'bg-yellow-100 text-yellow-800',
  LECT: 'bg-blue-100 text-blue-800',
  STU: 'bg-gray-100 text-gray-800',
}

export default function Users() {
  const { data: session } = useSession()
  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STU', phone: '', address: '' })

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (filterRole) params.set('role', filterRole)
    const res = await fetch(`/api/users?${params}`)
    const data = await res.json()
    setUsers(data.users || [])
    setTotal(data.total || 0)
    setLoading(false)
  }, [search, filterRole])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const openCreate = () => {
    setEditUser(null)
    setForm({ name: '', email: '', password: '', role: 'STU', phone: '', address: '' })
    setShowModal(true)
  }

  const openEdit = (user) => {
    setEditUser(user)
    setForm({ name: user.name, email: user.email, password: '', role: user.role, phone: user.phone || '', address: user.address || '' })
    setShowModal(true)
  }

  const handleSubmit = async () => {
    const url = editUser ? `/api/users/${editUser._id}` : '/api/users'
    const method = editUser ? 'PUT' : 'POST'
    const body = { ...form }
    if (!body.password) delete body.password

    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    if (res.ok) {
      setShowModal(false)
      fetchUsers()
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Xác nhận vô hiệu hóa người dùng này?')) return
    await fetch(`/api/users/${id}`, { method: 'DELETE' })
    fetchUsers()
  }

  const isAdmin = session?.user?.role === 'Admin'

  return (
    <>
      <Head><title>Quản lý người dùng - SEC LMS</title></Head>
      <Layout>
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Quản lý người dùng</h1>
              <p className="text-gray-500 text-sm mt-1">Tổng: {total} người dùng</p>
            </div>
            {isAdmin && <button onClick={openCreate} className="btn-primary">+ Thêm người dùng</button>}
          </div>

          {/* Filters */}
          <div className="flex gap-3 mb-6">
            <input
              className="input max-w-xs"
              placeholder="Tìm kiếm tên, email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <select className="input max-w-xs" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
              <option value="">Tất cả vai trò</option>
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          {/* Table */}
          <div className="card p-0 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Tên</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Vai trò</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Điện thoại</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
                  {isAdmin && <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Thao tác</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan={6} className="text-center py-8 text-gray-500">Đang tải...</td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-8 text-gray-500">Không có dữ liệu</td></tr>
                ) : users.map(user => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm">
                          {user.name[0]}
                        </div>
                        <span className="font-medium text-gray-900">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`badge ${roleColors[user.role]}`}>{user.role}</span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{user.phone || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`badge ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {user.isActive ? 'Hoạt động' : 'Vô hiệu'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => openEdit(user)} className="text-blue-600 hover:text-blue-800 text-sm mr-3">Sửa</button>
                        <button onClick={() => handleDelete(user._id)} className="text-red-600 hover:text-red-800 text-sm">Xóa</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
              <h2 className="text-xl font-bold mb-4">{editUser ? 'Sửa người dùng' : 'Thêm người dùng'}</h2>
              <div className="space-y-3">
                <div>
                  <label className="label">Tên đầy đủ</label>
                  <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input className="input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} disabled={!!editUser} />
                </div>
                <div>
                  <label className="label">Mật khẩu {editUser && '(để trống nếu không đổi)'}</label>
                  <input className="input" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                </div>
                <div>
                  <label className="label">Vai trò</label>
                  <select className="input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Điện thoại</label>
                  <input className="input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div>
                  <label className="label">Địa chỉ</label>
                  <input className="input" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleSubmit} className="btn-primary flex-1">Lưu</button>
                <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Hủy</button>
              </div>
            </div>
          </div>
        )}
      </Layout>
    </>
  )
}

export async function getServerSideProps(context) {
  const session = await getSession(context)
  if (!session) return { redirect: { destination: '/login', permanent: false } }
  if (!['Admin', 'CAA', 'SALE'].includes(session.user.role)) return { redirect: { destination: '/dashboard', permanent: false } }
  return { props: {} }
}
