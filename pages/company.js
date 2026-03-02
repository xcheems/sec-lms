import { useState, useEffect } from 'react'
import { getSession } from 'next-auth/react'
import Layout from '../components/Layout'
import Head from 'next/head'

export default function Company() {
  const [company, setCompany] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})

  useEffect(() => {
    fetch('/api/company').then(r => r.json()).then(data => { setCompany(data); setForm(data) })
  }, [])

  const handleSave = async () => {
    const res = await fetch('/api/company', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    if (res.ok) {
      const data = await res.json()
      setCompany(data)
      setEditing(false)
    }
  }

  if (!company) return <Layout><div className="p-8 text-gray-500">Đang tải...</div></Layout>

  return (
    <>
      <Head><title>Thông tin Công ty - SEC LMS</title></Head>
      <Layout>
        <div className="p-8 max-w-3xl">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Thông tin Công ty</h1>
            {!editing
              ? <button onClick={() => setEditing(true)} className="btn-primary">Chỉnh sửa</button>
              : <div className="flex gap-2">
                <button onClick={handleSave} className="btn-primary">Lưu</button>
                <button onClick={() => { setEditing(false); setForm(company) }} className="btn-secondary">Hủy</button>
              </div>}
          </div>

          <div className="card space-y-5">
            {[
              { label: 'Tên công ty', key: 'name' },
              { label: 'Slogan', key: 'tagline' },
              { label: 'Địa chỉ', key: 'address' },
              { label: 'Điện thoại', key: 'phone' },
              { label: 'Email', key: 'email' },
              { label: 'Website', key: 'website' },
            ].map(({ label, key }) => (
              <div key={key} className="flex gap-4">
                <span className="text-gray-500 w-32 flex-shrink-0 pt-2 text-sm">{label}</span>
                {editing
                  ? <input className="input flex-1" value={form[key] || ''} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                  : <span className="font-medium text-gray-900 pt-2">{company[key] || '-'}</span>}
              </div>
            ))}
            <div className="flex gap-4">
              <span className="text-gray-500 w-32 flex-shrink-0 pt-2 text-sm">Ngày thành lập</span>
              {editing
                ? <input className="input flex-1" type="date" value={form.foundedDate?.split('T')[0] || ''} onChange={e => setForm({ ...form, foundedDate: e.target.value })} />
                : <span className="font-medium text-gray-900 pt-2">{company.foundedDate ? new Date(company.foundedDate).toLocaleDateString('vi-VN') : '-'}</span>}
            </div>
            <div className="flex gap-4">
              <span className="text-gray-500 w-32 flex-shrink-0 pt-2 text-sm">Mô tả</span>
              {editing
                ? <textarea className="input flex-1" rows={4} value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} />
                : <p className="font-medium text-gray-900 pt-2 flex-1">{company.description || '-'}</p>}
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
  if (session.user.role !== 'Admin') return { redirect: { destination: '/dashboard', permanent: false } }
  return { props: {} }
}
