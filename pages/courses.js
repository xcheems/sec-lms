import { useState, useEffect } from 'react'
import { useSession, getSession } from 'next-auth/react'
import Layout from '../components/Layout'
import Head from 'next/head'

const LEVELS = ['Beginner', 'Elementary', 'Intermediate', 'Upper-Intermediate', 'Advanced']
const levelColors = {
  Beginner: 'bg-green-100 text-green-800',
  Elementary: 'bg-teal-100 text-teal-800',
  Intermediate: 'bg-blue-100 text-blue-800',
  'Upper-Intermediate': 'bg-purple-100 text-purple-800',
  Advanced: 'bg-red-100 text-red-800',
}

export default function Courses() {
  const { data: session } = useSession()
  const [courses, setCourses] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editCourse, setEditCourse] = useState(null)
  const [showResourceModal, setShowResourceModal] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [form, setForm] = useState({ name: '', code: '', description: '', level: 'Beginner', duration: '' })
  const [resourceForm, setResourceForm] = useState({ title: '', type: 'document', url: '', description: '' })

  const fetchCourses = () => fetch('/api/courses').then(r => r.json()).then(setCourses)
  useEffect(() => { fetchCourses() }, [])

  const isAdmin = session?.user?.role === 'Admin'

  const handleSubmit = async () => {
    const url = editCourse ? `/api/courses/${editCourse._id}` : '/api/courses'
    const method = editCourse ? 'PUT' : 'POST'
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (res.ok) { setShowModal(false); fetchCourses() }
  }

  const handleDelete = async (id) => {
    if (!confirm('Xóa khóa học này?')) return
    await fetch(`/api/courses/${id}`, { method: 'DELETE' })
    fetchCourses()
  }

  const addResource = async () => {
    const resources = [...(selectedCourse.resources || []), resourceForm]
    await fetch(`/api/courses/${selectedCourse._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resources })
    })
    setShowResourceModal(false)
    fetchCourses()
  }

  const openEdit = (course) => {
    setEditCourse(course)
    setForm({ name: course.name, code: course.code, description: course.description || '', level: course.level, duration: course.duration || '' })
    setShowModal(true)
  }

  return (
    <>
      <Head><title>Khóa học - SEC LMS</title></Head>
      <Layout>
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Khóa học</h1>
            {isAdmin && <button onClick={() => { setEditCourse(null); setForm({ name: '', code: '', description: '', level: 'Beginner', duration: '' }); setShowModal(true) }} className="btn-primary">+ Thêm khóa học</button>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {courses.map(course => (
              <div key={course._id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900">{course.name}</h3>
                    <p className="text-sm text-gray-500">{course.code}</p>
                  </div>
                  {course.level && <span className={`badge ${levelColors[course.level]}`}>{course.level}</span>}
                </div>
                {course.description && <p className="text-sm text-gray-600 mb-3 line-clamp-2">{course.description}</p>}
                <div className="text-sm text-gray-500 space-y-1">
                  {course.duration && <p>⏱ {course.duration} tuần</p>}
                  <p>📎 {course.resources?.length || 0} tài nguyên</p>
                </div>
                {course.resources?.length > 0 && (
                  <div className="mt-3 p-2 bg-gray-50 rounded-lg">
                    {course.resources.slice(0, 3).map((r, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-xs text-gray-600 py-0.5">
                        <span>{r.type === 'video' ? '🎥' : r.type === 'exercise' ? '📝' : '📄'}</span>
                        {r.url ? <a href={r.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline truncate">{r.title}</a> : <span>{r.title}</span>}
                      </div>
                    ))}
                    {course.resources.length > 3 && <p className="text-xs text-gray-400 mt-1">+{course.resources.length - 3} tài nguyên khác</p>}
                  </div>
                )}
                {isAdmin && (
                  <div className="flex gap-2 mt-4">
                    <button onClick={() => { setSelectedCourse(course); setResourceForm({ title: '', type: 'document', url: '', description: '' }); setShowResourceModal(true) }} className="btn-secondary text-xs px-2 py-1.5 flex-1">+ Tài nguyên</button>
                    <button onClick={() => openEdit(course)} className="btn-secondary text-xs px-2 py-1.5">Sửa</button>
                    <button onClick={() => handleDelete(course._id)} className="btn-danger text-xs px-2 py-1.5">Xóa</button>
                  </div>
                )}
              </div>
            ))}
            {courses.length === 0 && <div className="col-span-3 text-center py-12 text-gray-500">Chưa có khóa học</div>}
          </div>
        </div>

        {/* Course Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
              <h2 className="text-xl font-bold mb-4">{editCourse ? 'Sửa khóa học' : 'Thêm khóa học'}</h2>
              <div className="space-y-3">
                <div><label className="label">Tên khóa học</label><input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                <div><label className="label">Mã khóa học</label><input className="input" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} /></div>
                <div><label className="label">Mô tả</label><textarea className="input" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Trình độ</label>
                    <select className="input" value={form.level} onChange={e => setForm({ ...form, level: e.target.value })}>
                      {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                  <div><label className="label">Thời lượng (tuần)</label><input className="input" type="number" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} /></div>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleSubmit} className="btn-primary flex-1">Lưu</button>
                <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Hủy</button>
              </div>
            </div>
          </div>
        )}

        {/* Resource Modal */}
        {showResourceModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
              <h2 className="text-xl font-bold mb-4">Thêm tài nguyên</h2>
              <div className="space-y-3">
                <div><label className="label">Tên tài nguyên</label><input className="input" value={resourceForm.title} onChange={e => setResourceForm({ ...resourceForm, title: e.target.value })} /></div>
                <div>
                  <label className="label">Loại</label>
                  <select className="input" value={resourceForm.type} onChange={e => setResourceForm({ ...resourceForm, type: e.target.value })}>
                    <option value="document">Tài liệu</option>
                    <option value="video">Video</option>
                    <option value="exercise">Bài tập</option>
                    <option value="reference">Tham khảo</option>
                  </select>
                </div>
                <div><label className="label">URL (tùy chọn)</label><input className="input" value={resourceForm.url} onChange={e => setResourceForm({ ...resourceForm, url: e.target.value })} /></div>
                <div><label className="label">Mô tả</label><input className="input" value={resourceForm.description} onChange={e => setResourceForm({ ...resourceForm, description: e.target.value })} /></div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={addResource} className="btn-primary flex-1">Thêm</button>
                <button onClick={() => setShowResourceModal(false)} className="btn-secondary flex-1">Hủy</button>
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
