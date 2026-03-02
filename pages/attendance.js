import { useState, useEffect } from 'react'
import { useSession, getSession } from 'next-auth/react'
import Layout from '../components/Layout'
import Head from 'next/head'

export default function AttendancePage() {
  const { data: session } = useSession()
  const [classes, setClasses] = useState([])
  const [selectedClass, setSelectedClass] = useState('')
  const [classData, setClassData] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [records, setRecords] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/classes').then(r => r.json()).then(setClasses)
  }, [])

  useEffect(() => {
    if (!selectedClass) return
    fetch(`/api/classes/${selectedClass}`).then(r => r.json()).then(data => {
      setClassData(data)
      const initial = {}
      data.students?.forEach(s => { initial[s._id] = 'present' })
      setRecords(initial)
    })
    fetch(`/api/attendance?classId=${selectedClass}`).then(r => r.json()).then(setAttendance)
  }, [selectedClass])

  useEffect(() => {
    if (!selectedClass || !classData) return
    // Load existing attendance for this date
    const existing = attendance.find(a => a.date?.split('T')[0] === selectedDate)
    if (existing) {
      const loaded = {}
      existing.records?.forEach(r => { loaded[r.student] = r.status })
      setRecords(loaded)
    } else {
      const initial = {}
      classData.students?.forEach(s => { initial[s._id] = 'present' })
      setRecords(initial)
    }
  }, [selectedDate, attendance])

  const saveAttendance = async () => {
    setSaving(true)
    const recs = Object.entries(records).map(([student, status]) => ({ student, status }))
    await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ classId: selectedClass, date: selectedDate, records: recs })
    })
    const updated = await fetch(`/api/attendance?classId=${selectedClass}`).then(r => r.json())
    setAttendance(updated)
    setSaving(false)
  }

  const statusConfig = {
    present: { label: 'Có mặt', color: 'bg-green-100 text-green-800', border: 'border-green-400' },
    absent: { label: 'Vắng', color: 'bg-red-100 text-red-800', border: 'border-red-400' },
    late: { label: 'Muộn', color: 'bg-yellow-100 text-yellow-800', border: 'border-yellow-400' },
    excused: { label: 'Có phép', color: 'bg-blue-100 text-blue-800', border: 'border-blue-400' },
  }

  const canMark = ['Admin', 'CAA', 'LECT'].includes(session?.user?.role)

  return (
    <>
      <Head><title>Điểm danh - SEC LMS</title></Head>
      <Layout>
        <div className="p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Điểm danh</h1>

          <div className="flex gap-4 mb-6 flex-wrap">
            <div>
              <label className="label">Chọn lớp</label>
              <select className="input" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
                <option value="">-- Chọn lớp --</option>
                {classes.map(c => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
              </select>
            </div>
            {selectedClass && (
              <div>
                <label className="label">Ngày</label>
                <input className="input" type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
              </div>
            )}
          </div>

          {selectedClass && classData && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <div className="card">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold">Danh sách học viên - {new Date(selectedDate).toLocaleDateString('vi-VN')}</h2>
                    {canMark && (
                      <button onClick={saveAttendance} disabled={saving} className="btn-primary text-sm">
                        {saving ? 'Đang lưu...' : 'Lưu điểm danh'}
                      </button>
                    )}
                  </div>

                  {/* Quick set all */}
                  {canMark && (
                    <div className="flex gap-2 mb-4">
                      <span className="text-sm text-gray-500">Đặt tất cả:</span>
                      {Object.entries(statusConfig).map(([s, cfg]) => (
                        <button key={s} onClick={() => {
                          const newRec = {}
                          classData.students?.forEach(st => { newRec[st._id] = s })
                          setRecords(newRec)
                        }} className={`text-xs px-2 py-1 rounded ${cfg.color}`}>{cfg.label}</button>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2">
                    {classData.students?.map((s, i) => (
                      <div key={s._id} className={`flex items-center gap-3 p-3 rounded-lg border-l-4 ${statusConfig[records[s._id] || 'present']?.border} bg-gray-50`}>
                        <span className="text-gray-400 text-sm w-6">{i + 1}</span>
                        <div className="flex-1">
                          <p className="font-medium text-sm">{s.name}</p>
                          <p className="text-xs text-gray-500">{s.email}</p>
                        </div>
                        {canMark ? (
                          <select
                            className="text-sm border rounded px-2 py-1.5"
                            value={records[s._id] || 'present'}
                            onChange={e => setRecords({ ...records, [s._id]: e.target.value })}>
                            {Object.entries(statusConfig).map(([v, cfg]) => (
                              <option key={v} value={v}>{cfg.label}</option>
                            ))}
                          </select>
                        ) : (
                          <span className={`badge ${statusConfig[records[s._id] || 'present']?.color}`}>
                            {statusConfig[records[s._id] || 'present']?.label}
                          </span>
                        )}
                      </div>
                    ))}
                    {!classData.students?.length && <p className="text-gray-500 text-sm text-center py-4">Không có học viên</p>}
                  </div>
                </div>
              </div>

              {/* Attendance history */}
              <div>
                <div className="card">
                  <h2 className="font-semibold mb-3">Lịch sử điểm danh</h2>
                  <div className="space-y-2">
                    {attendance.map(att => {
                      const presentCount = att.records?.filter(r => r.status === 'present').length || 0
                      const total = att.records?.length || 0
                      const rate = total ? Math.round(presentCount / total * 100) : 0
                      return (
                        <button key={att._id} onClick={() => setSelectedDate(att.date.split('T')[0])}
                          className="w-full text-left p-2 border rounded hover:bg-gray-50 transition-colors">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">{new Date(att.date).toLocaleDateString('vi-VN')}</span>
                            <span className={`text-xs ${rate >= 80 ? 'text-green-600' : 'text-red-600'}`}>{rate}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded h-1 mt-1">
                            <div className="bg-green-500 h-1 rounded" style={{ width: `${rate}%` }} />
                          </div>
                        </button>
                      )
                    })}
                    {!attendance.length && <p className="text-gray-500 text-sm">Chưa có dữ liệu</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {!selectedClass && (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">✅</p>
              <p>Chọn một lớp học để bắt đầu điểm danh</p>
            </div>
          )}
        </div>
      </Layout>
    </>
  )
}

export async function getServerSideProps(context) {
  const session = await getSession(context)
  if (!session) return { redirect: { destination: '/login', permanent: false } }
  if (!['Admin', 'CAA', 'LECT'].includes(session.user.role)) return { redirect: { destination: '/dashboard', permanent: false } }
  return { props: {} }
}
