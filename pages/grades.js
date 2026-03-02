import { useState, useEffect } from 'react'
import { useSession, getSession } from 'next-auth/react'
import Layout from '../components/Layout'
import Head from 'next/head'

export default function Grades() {
  const { data: session } = useSession()
  const [classes, setClasses] = useState([])
  const [selectedClass, setSelectedClass] = useState('')
  const [classData, setClassData] = useState(null)
  const [grades, setGrades] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [gradeForm, setGradeForm] = useState({ student: '', assignmentId: '', score: '', feedback: '' })

  const role = session?.user?.role

  useEffect(() => {
    fetch('/api/classes').then(r => r.json()).then(setClasses)
  }, [])

  useEffect(() => {
    if (!selectedClass) return
    fetch(`/api/classes/${selectedClass}`).then(r => r.json()).then(setClassData)
    fetch(`/api/grades?classId=${selectedClass}`).then(r => r.json()).then(setGrades)
  }, [selectedClass])

  const getGrade = (studentId, assignmentId) => {
    return grades.find(g => g.student?._id === studentId && g.assignment?.toString() === assignmentId?.toString())
  }

  const openGradeModal = (student, assignmentId) => {
    const existing = getGrade(student._id, assignmentId)
    setGradeForm({
      student: student._id,
      assignmentId,
      score: existing?.score || '',
      feedback: existing?.feedback || '',
      maxScore: classData?.assignments?.find(a => a._id?.toString() === assignmentId?.toString())?.maxScore || 10
    })
    setShowModal(true)
  }

  const submitGrade = async () => {
    await fetch('/api/grades', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student: gradeForm.student,
        classId: selectedClass,
        assignmentId: gradeForm.assignmentId,
        score: parseFloat(gradeForm.score),
        maxScore: gradeForm.maxScore,
        feedback: gradeForm.feedback
      })
    })
    setShowModal(false)
    fetch(`/api/grades?classId=${selectedClass}`).then(r => r.json()).then(setGrades)
  }

  const canGrade = ['Admin', 'LECT'].includes(role)

  return (
    <>
      <Head><title>Bài tập & Điểm - SEC LMS</title></Head>
      <Layout>
        <div className="p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Bài tập & Điểm số</h1>

          <div className="mb-6">
            <label className="label">Chọn lớp học</label>
            <select className="input max-w-sm" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
              <option value="">-- Chọn lớp --</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
            </select>
          </div>

          {selectedClass && classData && (
            <>
              {!classData.assignments?.length ? (
                <div className="card text-center py-8 text-gray-500">Lớp này chưa có bài tập</div>
              ) : (
                <div className="card p-0 overflow-hidden overflow-x-auto">
                  <table className="w-full min-w-max">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase sticky left-0 bg-gray-50">Học viên</th>
                        {classData.assignments.map(ass => (
                          <th key={ass._id} className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                            <div>{ass.title}</div>
                            <div className="text-gray-400 font-normal">/{ass.maxScore}</div>
                          </th>
                        ))}
                        <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase">Trung bình</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {classData.students?.map(student => {
                        const studentGrades = classData.assignments.map(ass => getGrade(student._id, ass._id))
                        const scored = studentGrades.filter(g => g?.score !== undefined && g?.score !== null)
                        const avg = scored.length ? (scored.reduce((sum, g) => sum + g.score, 0) / scored.length).toFixed(1) : '-'
                        return (
                          <tr key={student._id} className="hover:bg-gray-50">
                            <td className="px-6 py-3 sticky left-0 bg-white">
                              <p className="font-medium text-sm">{student.name}</p>
                            </td>
                            {classData.assignments.map(ass => {
                              const grade = getGrade(student._id, ass._id)
                              return (
                                <td key={ass._id} className="px-4 py-3 text-center">
                                  {canGrade ? (
                                    <button
                                      onClick={() => openGradeModal(student, ass._id)}
                                      className={`px-3 py-1 rounded text-sm font-medium transition-colors ${grade?.score !== undefined ? 'bg-blue-100 text-blue-800 hover:bg-blue-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                                      {grade?.score !== undefined ? grade.score : '-'}
                                    </button>
                                  ) : (
                                    <span className={`text-sm font-medium ${grade?.score !== undefined ? 'text-blue-600' : 'text-gray-400'}`}>
                                      {grade?.score !== undefined ? grade.score : '-'}
                                    </span>
                                  )}
                                </td>
                              )
                            })}
                            <td className="px-4 py-3 text-center">
                              <span className="font-bold text-gray-900">{avg}</span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {!selectedClass && (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">📝</p>
              <p>Chọn một lớp học để xem bài tập và điểm số</p>
            </div>
          )}
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
              <h2 className="text-xl font-bold mb-4">Nhập điểm</h2>
              <div className="space-y-3">
                <div>
                  <label className="label">Điểm (tối đa {gradeForm.maxScore})</label>
                  <input className="input" type="number" min="0" max={gradeForm.maxScore} step="0.5" value={gradeForm.score} onChange={e => setGradeForm({ ...gradeForm, score: e.target.value })} />
                </div>
                <div>
                  <label className="label">Nhận xét</label>
                  <textarea className="input" rows={3} value={gradeForm.feedback} onChange={e => setGradeForm({ ...gradeForm, feedback: e.target.value })} />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={submitGrade} className="btn-primary flex-1">Lưu điểm</button>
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
