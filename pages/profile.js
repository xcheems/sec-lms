import { useState, useEffect } from 'react'
import { useSession, getSession } from 'next-auth/react'
import Layout from '../components/Layout'
import Head from 'next/head'

const roleLabels = { Admin: 'Quản trị viên', SALE: 'Tư vấn viên', CAA: 'Trợ giảng hành chính', LECT: 'Giảng viên', STU: 'Học viên' }

export default function Profile() {
  const { data: session } = useSession()
  const [user, setUser] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', address: '', password: '' })
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!session?.user?.id) return
    fetch(`/api/users/${session.user.id}`).then(r => r.json()).then(data => {
      setUser(data)
      setForm({ name: data.name, phone: data.phone || '', address: data.address || '', password: '' })
    })
  }, [session])

  const handleSave = async () => {
    const body = { name: form.name, phone: form.phone, address: form.address }
    if (form.password) body.password = form.password
    const res = await fetch(`/api/users/${session.user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
    if (res.ok) {
      const data = await res.json()
      setUser(data)
      setEditing(false)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  if (!user) return <Layout><div className="p-8 text-gray-500">Đang tải...</div></Layout>

  return (
    <>
      <Head><title>Hồ sơ cá nhân - SEC LMS</title></Head>
      <Layout>
        <div className="p-8 max-w-2xl">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Hồ sơ cá nhân</h1>

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm">
              ✓ Cập nhật thành công!
            </div>
          )}

          <div className="card">
            <div className="flex items-center gap-5 mb-6 pb-6 border-b border-gray-200">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-3xl font-bold">
                {user.name[0]}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
                <p className="text-gray-500">{user.email}</p>
                <span className="inline-block mt-1 px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                  {roleLabels[user.role] || user.role}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {[
                { label: 'Họ và tên', key: 'name', type: 'text' },
                { label: 'Điện thoại', key: 'phone', type: 'tel' },
                { label: 'Địa chỉ', key: 'address', type: 'text' },
              ].map(({ label, key, type }) => (
                <div key={key} className="flex gap-4 items-center">
                  <span className="text-gray-500 w-32 flex-shrink-0 text-sm">{label}</span>
                  {editing
                    ? <input className="input flex-1" type={type} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                    : <span className="text-gray-900 font-medium">{user[key] || '-'}</span>}
                </div>
              ))}

              {editing && (
                <div className="flex gap-4 items-center">
                  <span className="text-gray-500 w-32 flex-shrink-0 text-sm">Mật khẩu mới</span>
                  <input className="input flex-1" type="password" placeholder="Để trống nếu không đổi" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                </div>
              )}

              <div className="flex gap-4 items-center">
                <span className="text-gray-500 w-32 flex-shrink-0 text-sm">Ngày tham gia</span>
                <span className="text-gray-900">{new Date(user.createdAt).toLocaleDateString('vi-VN')}</span>
              </div>
            </div>

            <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
              {!editing
                ? <button onClick={() => setEditing(true)} className="btn-primary">Chỉnh sửa</button>
                : <>
                  <button onClick={handleSave} className="btn-primary">Lưu thay đổi</button>
                  <button onClick={() => setEditing(false)} className="btn-secondary">Hủy</button>
                </>}
            </div>
          </div>
        </div>
      </Layout>
    </>
  )
}

export async function getServerSideProps(context) {
  const session = await getSession(context)
  if (!session) return { redirect: { destination: '/login', permanent: false } }
  return { props: {} }
}
