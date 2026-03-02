import { useEffect, useState } from 'react'
import { useSession, getSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import Layout from '../../components/Layout'
import Head from 'next/head'

const DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

export default function ClassDetail() {
  const router = useRouter()
  const { id } = router.query
  const { data: session } = useSession()
  const [cls, setCls] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [showAttModal, setShowAttModal] = useState(false)
  const [attDate, setAttDate] = useState(new Date().toISOString().split('T')[0])
  const [attRecords, setAttRecords] = useState({})
  const [showAssModal, setShowAssModal] = useState(false)
  const [assForm, setAssForm] = useState({ title: '', description: '', dueDate: '', maxScore: 10 })

  useEffect(() => {
    if (!id) return
    fetch(`/api/classes/${id}`).then(r => r.json()).then(setCls)
    fetch(`/api/attendance?classId=${id}`).then(r => r.json()).then(setAttendance)
  }, [id])

  const canManage = ['Admin', 'CAA'].includes(session?.user?.role)
  const isLect = session?.user?.role === 'LECT'

  const openAttendance = () => {
    const initial = {}
    cls?.students?.forEach(s => { initial[s._id] = 'present' })
    setAttRecords(initial)
    setShowAttModal(true)
  }

  const submitAttendance = async () => {
    const records = Object.entries(attRecords).map(([student, status]) => ({ student, status }))
    await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ classId: id, date: attDate, records })
    })
    setShowAttModal(false)
    fetch(`/api/attendance?classId=${id}`).then(r => r.json()).then(setAttendance)
  }

  const addAssignment = async () => {
    const updatedAssignments = [...(cls.assignments || []), { ...assForm }]
    await fetch(`/api/classes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignments: updatedAssignments })
    })
    setShowAssModal(false)
    fetch(`/api/classes/${id}`).then(r => r.json()).then(setCls)
  }

  if (!cls) return <Layout><div className="p-8 text-gray-500">Đang tải...</div></Layout>

  return (
    <>
      <Head><title>{cls.name} - SEC LMS</title></Head>
      <Layout>
        <div className="p-8">
          <div className="mb-6">
            <button onClick={() => router.back()} className="text-blue-600 text-sm mb-3 hover:underline">← Quay lại</button>
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{cls.name}</h1>
                <p className="text-gray-500">Mã: {cls.code} | {cls.course?.name}</p>
              </div>
              <span className={`badge text-sm px-3 py-1 ${cls.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                {cls.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Students list */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-lg">Học viên ({cls.students?.length || 0})</h2>
                  {(canManage || isLect) && (
                    <button onClick={openAttendance} className="btn-primary text-sm">Điểm danh</button>
                  )}
                </div>
                <div className="space-y-2">
                  {cls.students?.map((s, i) => (
                    <div key={s._id} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
                      <span className="text-gray-400 text-sm w-5">{i + 1}</span>
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm">
                        {s.name[0]}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{s.name}</p>
                        <p className="text-gray-500 text-xs">{s.email}</p>
                      </div>
                    </div>
                  ))}
                  {!cls.students?.length && <p className="text-gray-500 text-sm">Chưa có học viên</p>}
                </div>
              </div>

              {/* Assignments */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-lg">Bài tập ({cls.assignments?.length || 0})</h2>
                  {(canManage || isLect) && (
                    <button onClick={() => setShowAssModal(true)} className="btn-primary text-sm">+ Thêm bài tập</button>
                  )}
                </div>
                <div className="space-y-3">
                  {cls.assignments?.map((ass, i) => (
                    <div key={i} className="p-3 border border-gray-200 rounded-lg">
                      <div className="flex items-start justify-between">
                        <h3 className="font-medium">{ass.title}</h3>
                        <span className="text-sm text-gray-500">Điểm tối đa: {ass.maxScore}</span>
                      </div>
                      {ass.description && <p className="text-sm text-gray-600 mt-1">{ass.description}</p>}
                      {ass.dueDate && <p className="text-xs text-orange-600 mt-1">Hạn: {new Date(ass.dueDate).toLocaleDateString('vi-VN')}</p>}
                    </div>
                  ))}
                  {!cls.assignments?.length && <p className="text-gray-500 text-sm">Chưa có bài tập</p>}
                </div>
              </div>

              {/* Attendance history */}
              <div className="card">
                <h2 className="font-semibold text-lg mb-4">Lịch sử điểm danh</h2>
                <div className="space-y-2">
                  {attendance.slice(0, 10).map(att => {
                    const presentCount = att.records?.filter(r => r.status === 'present').length || 0
                    const total = att.records?.length || 0
                    return (
                      <div key={att._id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                        <span className="text-sm">{new Date(att.date).toLocaleDateString('vi-VN')}</span>
                        <span className="text-sm text-gray-600">{presentCount}/{total} có mặt</span>
                      </div>
                    )
                  })}
                  {!attendance.length && <p className="text-gray-500 text-sm">Chưa có dữ liệu điểm danh</p>}
                </div>
              </div>
            </div>

            {/* Right column */}
            <div className="space-y-4">
              <div className="card">
                <h2 className="font-semibold mb-3">Thông tin lớp</h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Giảng viên</span>
                    <span className="font-medium">{cls.lecturer?.name || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Bắt đầu</span>
                    <span>{cls.startDate ? new Date(cls.startDate).toLocaleDateString('vi-VN') : '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Kết thúc</span>
                    <span>{cls.endDate ? new Date(cls.endDate).toLocaleDateString('vi-VN') : '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Sĩ số tối đa</span>
                    <span>{cls.maxStudents}</span>
                  </div>
                </div>
              </div>

              {cls.course?.resources?.length > 0 && (
                <div className="card">
                  <h2 className="font-semibold mb-3">Tài nguyên học tập</h2>
                  <div className="space-y-2">
                    {cls.course.resources.map((r, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <span>{r.type === 'video' ? '🎥' : r.type === 'exercise' ? '📝' : '📄'}</span>
                        <a href={r.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">{r.title}</a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Attendance Modal */}
        {showAttModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
              <h2 className="text-xl font-bold mb-4">Điểm danh</h2>
              <div className="mb-4">
                <label className="label">Ngày</label>
                <input className="input" type="date" value={attDate} onChange={e => setAttDate(e.target.value)} />
              </div>
              <div className="max-h-60 overflow-y-auto space-y-2">
                {cls.students?.map(s => (
                  <div key={s._id} className="flex items-center justify-between p-2 border border-gray-100 rounded">
                    <span className="text-sm font-medium">{s.name}</span>
                    <select
                      className="text-sm border rounded px-2 py-1"
                      value={attRecords[s._id] || 'present'}
                      onChange={e => setAttRecords({ ...attRecords, [s._id]: e.target.value })}>
                      <option value="present">Có mặt</option>
                      <option value="absent">Vắng</option>
                      <option value="late">Muộn</option>
                      <option value="excused">Có phép</option>
                    </select>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={submitAttendance} className="btn-primary flex-1">Lưu điểm danh</button>
                <button onClick={() => setShowAttModal(false)} className="btn-secondary flex-1">Hủy</button>
              </div>
            </div>
          </div>
        )}

        {/* Assignment Modal */}
        {showAssModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
              <h2 className="text-xl font-bold mb-4">Thêm bài tập</h2>
              <div className="space-y-3">
                <div>
                  <label className="label">Tiêu đề</label>
                  <input className="input" value={assForm.title} onChange={e => setAssForm({ ...assForm, title: e.target.value })} />
                </div>
                <div>
                  <label className="label">Mô tả</label>
                  <textarea className="input" rows={3} value={assForm.description} onChange={e => setAssForm({ ...assForm, description: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Hạn nộp</label>
                    <input className="input" type="date" value={assForm.dueDate} onChange={e => setAssForm({ ...assForm, dueDate: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Điểm tối đa</label>
                    <input className="input" type="number" value={assForm.maxScore} onChange={e => setAssForm({ ...assForm, maxScore: +e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={addAssignment} className="btn-primary flex-1">Thêm</button>
                <button onClick={() => setShowAssModal(false)} className="btn-secondary flex-1">Hủy</button>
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
