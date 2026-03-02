import { useState, useEffect } from 'react'
import { useSession, getSession } from 'next-auth/react'
import Layout from '../components/Layout'
import Head from 'next/head'
import Link from 'next/link'

const statusColors = {
  upcoming: 'bg-yellow-100 text-yellow-800',
  active: 'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-800',
}
const statusLabels = { upcoming: 'Sắp khai giảng', active: 'Đang học', completed: 'Đã kết thúc' }

const DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

export default function Classes() {
  const { data: session } = useSession()
  const [classes, setClasses] = useState([])
  const [courses, setCourses] = useState([])
  const [lecturers, setLecturers] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editClass, setEditClass] = useState(null)
  const [form, setForm] = useState({
    name: '', code: '', course: '', lecturer: '', startDate: '', endDate: '',
    maxStudents: 30, status: 'upcoming', students: []
  })

  const fetchAll = async () => {
    setLoading(true)
    const [classRes, courseRes, userRes] = await Promise.all([
      fetch('/api/classes'),
      fetch('/api/courses'),
      session?.user?.role === 'Admin' || session?.user?.role === 'CAA'
        ? fetch('/api/users')
        : Promise.resolve({ json: () => ({ users: [] }) })
    ])
    setClasses(await classRes.json())
    setCourses(await courseRes.json())
    const userData = await userRes.json()
    setLecturers((userData.users || []).filter(u => u.role === 'LECT'))
    setStudents((userData.users || []).filter(u => u.role === 'STU'))
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [])

  const canManage = ['Admin', 'CAA'].includes(session?.user?.role)

  const openCreate = () => {
    setEditClass(null)
    setForm({ name: '', code: '', course: '', lecturer: '', startDate: '', endDate: '', maxStudents: 30, status: 'upcoming', students: [] })
    setShowModal(true)
  }

  const openEdit = (cls) => {
    setEditClass(cls)
    setForm({
      name: cls.name, code: cls.code, course: cls.course?._id || cls.course,
      lecturer: cls.lecturer?._id || cls.lecturer || '',
      startDate: cls.startDate ? cls.startDate.split('T')[0] : '',
      endDate: cls.endDate ? cls.endDate.split('T')[0] : '',
      maxStudents: cls.maxStudents, status: cls.status,
      students: (cls.students || []).map(s => s._id || s)
    })
    setShowModal(true)
  }

  const handleSubmit = async () => {
    const url = editClass ? `/api/classes/${editClass._id}` : '/api/classes'
    const method = editClass ? 'PUT' : 'POST'
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (res.ok) { setShowModal(false); fetchAll() }
  }

  const handleDelete = async (id) => {
    if (!confirm('Xóa lớp học này?')) return
    await fetch(`/api/classes/${id}`, { method: 'DELETE' })
    fetchAll()
  }

  const toggleStudent = (sid) => {
    setForm(f => ({
      ...f, students: f.students.includes(sid) ? f.students.filter(s => s !== sid) : [...f.students, sid]
    }))
  }

  return (
    <>
      <Head><title>Lớp học - SEC LMS</title></Head>
      <Layout>
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Lớp học</h1>
            {canManage && <button onClick={openCreate} className="btn-primary">+ Thêm lớp học</button>}
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-500">Đang tải...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {classes.map(cls => (
                <div key={cls._id} className="card hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-gray-900">{cls.name}</h3>
                      <p className="text-sm text-gray-500">{cls.code}</p>
                    </div>
                    <span className={`badge ${statusColors[cls.status]}`}>{statusLabels[cls.status]}</span>
                  </div>
                  <div className="space-y-1.5 text-sm text-gray-600">
                    <p>📚 {cls.course?.name || 'Chưa có khóa học'}</p>
                    <p>👨‍🏫 {cls.lecturer?.name || 'Chưa phân công giảng viên'}</p>
                    <p>🎓 {cls.students?.length || 0} học viên</p>
                    {cls.startDate && <p>📅 {new Date(cls.startDate).toLocaleDateString('vi-VN')} - {cls.endDate ? new Date(cls.endDate).toLocaleDateString('vi-VN') : '?'}</p>}
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Link href={`/classes/${cls._id}`} className="btn-secondary text-sm px-3 py-1.5 flex-1 text-center">
                      Chi tiết
                    </Link>
                    {canManage && <>
                      <button onClick={() => openEdit(cls)} className="btn-secondary text-sm px-3 py-1.5">Sửa</button>
                      <button onClick={() => handleDelete(cls._id)} className="btn-danger text-sm px-3 py-1.5">Xóa</button>
                    </>}
                  </div>
                </div>
              ))}
              {classes.length === 0 && (
                <div className="col-span-3 text-center py-12 text-gray-500">Chưa có lớp học nào</div>
              )}
            </div>
          )}
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 my-4">
              <h2 className="text-xl font-bold mb-4">{editClass ? 'Sửa lớp học' : 'Thêm lớp học'}</h2>
              <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Tên lớp</label>
                    <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Mã lớp</label>
                    <input className="input" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="label">Khóa học</label>
                  <select className="input" value={form.course} onChange={e => setForm({ ...form, course: e.target.value })}>
                    <option value="">-- Chọn khóa học --</option>
                    {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Giảng viên</label>
                  <select className="input" value={form.lecturer} onChange={e => setForm({ ...form, lecturer: e.target.value })}>
                    <option value="">-- Chọn giảng viên --</option>
                    {lecturers.map(l => <option key={l._id} value={l._id}>{l.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Ngày bắt đầu</label>
                    <input className="input" type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Ngày kết thúc</label>
                    <input className="input" type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Sĩ số tối đa</label>
                    <input className="input" type="number" value={form.maxStudents} onChange={e => setForm({ ...form, maxStudents: +e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Trạng thái</label>
                    <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                      <option value="upcoming">Sắp khai giảng</option>
                      <option value="active">Đang học</option>
                      <option value="completed">Đã kết thúc</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">Học viên ({form.students.length} đã chọn)</label>
                  <div className="border rounded-lg max-h-40 overflow-y-auto p-2 space-y-1">
                    {students.map(s => (
                      <label key={s._id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
                        <input type="checkbox" checked={form.students.includes(s._id)} onChange={() => toggleStudent(s._id)} />
                        <span className="text-sm">{s.name} - {s.email}</span>
                      </label>
                    ))}
                  </div>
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
  return { props: {} }
}
