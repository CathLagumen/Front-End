import React, { useState, useEffect } from 'react'

export default function App() {
  // ---------- AUTH ----------
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('Advisor')

  useEffect(() => {
    const storedUser = localStorage.getItem('user_v1')
    if (storedUser) setUser(JSON.parse(storedUser))
  }, [])

  function handleLogin(e) {
    e.preventDefault()
    if (!email.trim()) return alert('Please enter your email')
    const newUser = { email, role }
    setUser(newUser)
    localStorage.setItem('user_v1', JSON.stringify(newUser))
  }

  function handleLogout() {
    if (confirm('Logout now?')) {
      localStorage.removeItem('user_v1')
      setUser(null)
    }
  }

  // ---------- SUBJECT DASHBOARD ----------
  const [subjects, setSubjects] = useState([])
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [grade, setGrade] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [q, setQ] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const raw = localStorage.getItem('subjects_v1')
    if (raw) setSubjects(JSON.parse(raw))
  }, [])

  useEffect(() => {
    localStorage.setItem('subjects_v1', JSON.stringify(subjects))
  }, [subjects])

  function nowISO() {
    return new Date().toISOString()
  }

  function resetForm() {
    setName('')
    setCode('')
    setGrade('')
    setEditingId(null)
    setError('')
  }

  function handleCreateOrUpdate(e) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return setError('Subject name is required')

    const duplicate = subjects.find(
      (s) => s.name.toLowerCase() === trimmed.toLowerCase() && s.id !== editingId
    )
    if (duplicate) return setError('A subject with this name already exists')

    if (editingId) {
      setSubjects((prev) =>
        prev.map((s) =>
          s.id !== editingId
            ? s
            : {
                ...s,
                name: trimmed,
                code: code.trim() || s.code,
                grade: grade === '' ? s.grade : grade,
                updatedAt: nowISO(),
              }
        )
      )
      resetForm()
      return
    }

    const id = Math.random().toString(36).slice(2, 9)
    const item = {
      id,
      name: trimmed,
      code: code.trim() || null,
      grade: grade === '' ? null : grade,
      createdAt: nowISO(),
      updatedAt: nowISO(),
    }
    setSubjects((prev) => [item, ...prev])
    resetForm()
  }

  function handleEdit(id) {
    const s = subjects.find((x) => x.id === id)
    if (!s) return
    setEditingId(id)
    setName(s.name)
    setCode(s.code || '')
    setGrade(s.grade || '')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleDelete(id) {
    if (!window.confirm('Delete this subject?')) return
    setSubjects((prev) => prev.filter((s) => s.id !== id))
    if (editingId === id) resetForm()
  }

  const filtered = subjects.filter((s) => {
    const term = q.trim().toLowerCase()
    if (!term) return true
    return (
      s.name.toLowerCase().includes(term) ||
      (s.code || '').toLowerCase().includes(term)
    )
  })

  // ---------- LOGIN SCREEN ----------
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-md">
          <h1 className="text-2xl font-bold text-center text-slate-800 mb-6">
            Class Advisor Login
          </h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full border rounded-lg px-3 py-2"
                placeholder="example@gmail.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1 w-full border rounded-lg px-3 py-2"
              >
                <option>Advisor</option>
                <option>Student</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-slate-800 text-white rounded-lg hover:opacity-90"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ---------- DASHBOARD ----------
  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12 font-sans">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-semibold text-slate-800">
              Subject Dashboard
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Logged in as {user.email} ({user.role})
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="px-3 py-2 text-sm bg-rose-600 text-white rounded-lg hover:opacity-90"
          >
            Logout
          </button>
        </header>

        {/* Main Form & List */}
        <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Form */}
          <section className="md:col-span-1 bg-white p-6 rounded-2xl shadow-sm">
            <h2 className="text-lg font-medium mb-2">
              {editingId ? 'Edit Subject' : 'Create Subject'}
            </h2>
            <form onSubmit={handleCreateOrUpdate} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Subject name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full rounded-md border px-3 py-2"
                  placeholder="e.g. Math 1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Code (optional)
                </label>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="mt-1 block w-full rounded-md border px-3 py-2"
                  placeholder="e.g. MATH101"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Grade (optional)
                </label>
                <input
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="mt-1 block w-full rounded-md border px-3 py-2"
                  placeholder="e.g. 87.5"
                />
              </div>

              {error && <div className="text-sm text-red-600">{error}</div>}

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-800 text-white hover:opacity-95"
                >
                  {editingId ? 'Save changes' : 'Create subject'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 rounded-xl border"
                >
                  Clear
                </button>
              </div>
            </form>
          </section>

          {/* Subject List */}
          <section className="md:col-span-2 bg-white p-6 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium">
                Subjects ({subjects.length})
              </h2>
              <div className="flex gap-2 items-center">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search name or code"
                  className="rounded-md border px-3 py-2"
                />
                <button
                  onClick={() => setQ('')}
                  className="text-sm text-slate-500"
                >
                  Reset
                </button>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="text-sm text-slate-500 py-10 text-center">
                No subjects found. Create your first subject.
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-gray-50 p-3 rounded-lg"
                  >
                    <div>
                      <div className="flex items-baseline gap-3">
                        <div className="text-md font-semibold text-slate-800">
                          {s.name}
                        </div>
                        {s.code && (
                          <div className="text-xs px-2 py-1 rounded-md bg-white border text-slate-600">
                            {s.code}
                          </div>
                        )}
                        {s.grade ? (
                          <div className="ml-2 text-sm font-medium">
                            Grade:{' '}
                            <span className="font-semibold">{s.grade}</span>
                          </div>
                        ) : (
                          <div className="ml-2 text-sm text-slate-500">
                            Grade: —
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Created: {new Date(s.createdAt).toLocaleString()} •
                        Updated: {new Date(s.updatedAt).toLocaleString()}
                      </div>
                    </div>

                    <div className="flex gap-2 md:items-center">
                      <button
                        onClick={() => handleEdit(s.id)}
                        className="px-3 py-1 rounded-md border text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="px-3 py-1 rounded-md border text-sm text-rose-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}
