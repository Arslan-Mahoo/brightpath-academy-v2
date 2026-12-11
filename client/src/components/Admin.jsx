// Admin panel — /admin
// Lets an admin upload content and documents to the website:
// subjects, syllabus topics, past papers, and files.
// ADMIN AUTH (demo-grade): log in with the password from env
// ADMIN_PASSWORD (default "admin123" for local demo ONLY — change it
// before any real deployment, see README "Admin panel").
// Login returns a token; the token is stored in sessionStorage only
// and sent as `Authorization: Bearer <token>` on every admin call.
// Tabs: Subjects | Syllabus | Past Papers | Documents.
// After any change, the public Grades & Subjects section shows the
// new content on reload — it reads from the same database.

import { useCallback, useEffect, useState } from 'react'

const TOKEN_KEY = 'bp_admin_token'

function authHeaders() {
  const token = sessionStorage.getItem(TOKEN_KEY) || ''
  return { Authorization: `Bearer ${token}` }
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: { ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...authHeaders(), ...(options.headers || {}) },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Something went wrong.')
  return data
}

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [tab, setTab] = useState('subjects')
  const [grades, setGrades] = useState([])
  const [subjects, setSubjects] = useState([])
  const [uploads, setUploads] = useState([])
  const [status, setStatus] = useState('')
  // The full nested catalogue (for editing syllabus / past papers).
  const [catalogue, setCatalogue] = useState([])

  const loadAll = useCallback(async () => {
    const [adminData, gradeData] = await Promise.all([
      api('/api/admin/grades'),
      api('/api/grades'),
    ])
    setGrades(adminData.grades || [])
    setSubjects(adminData.subjects || [])
    setCatalogue(gradeData.grades || [])
    const up = await api('/api/admin/uploads')
    setUploads(up.uploads || [])
  }, [])

  useEffect(() => {
    if (token) loadAll().catch((e) => setStatus(e.message))
  }, [token, loadAll])

  const login = async (e) => {
    e.preventDefault()
    setLoginError('')
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Login failed.')
      sessionStorage.setItem(TOKEN_KEY, data.token)
      setToken(data.token)
      setPassword('')
    } catch (err) {
      setLoginError(err.message)
    }
  }

  const logout = () => {
    sessionStorage.removeItem(TOKEN_KEY)
    setToken('')
  }

  const refresh = async (msg) => {
    setStatus(msg)
    await loadAll()
  }

  // --- Login screen (shown until a token is stored) ---
  if (!token) {
    return (
      <main className="section admin-page">
        <div className="container admin-narrow">
          <h1>Admin — sign in</h1>
          <p className="muted-text">
            Demo password is <code>admin123</code> — change it in <code>.env</code>{' '}
            (<code>ADMIN_PASSWORD</code>) before any real deployment.
          </p>
          <form onSubmit={login}>
            <label htmlFor="admin-password">Admin password</label>
            <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button className="btn btn-primary" type="submit">Sign in</button>
            {loginError ? <p className="form-status error" role="alert">{loginError}</p> : null}
          </form>
          <p><a className="btn btn-secondary" href="/">← Back to the website</a></p>
        </div>
      </main>
    )
  }

  const allSubjects = catalogue.flatMap((g) =>
    (g.subjects || []).map((s) => ({ ...s, gradeName: g.name })),
  )

  return (
    <main className="section admin-page">
      <div className="container">
        <div className="admin-head">
          <h1>Admin panel</h1>
          <div>
            <a className="btn btn-secondary" href="/">View website</a>{' '}
            <button className="btn btn-primary" type="button" onClick={logout}>Sign out</button>
          </div>
        </div>
        <p className="muted-text">
          Changes here appear on the public Grades &amp; Subjects section after a reload.
          Uploaded files go to <code>/uploads/</code> — they are not committed and do not
          persist on free/ephemeral hosting.
        </p>
        <div className="admin-tabs" role="tablist" aria-label="Admin sections">
          {['subjects', 'syllabus', 'past-papers', 'documents'].map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={`btn ${tab === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab(t)}>
              {t === 'past-papers' ? 'Past Papers' : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        {status ? <p className="form-status success" role="status">{status}</p> : null}

        {tab === 'subjects' && <SubjectsTab grades={grades} subjects={subjects} onDone={refresh} />}
        {tab === 'syllabus' && <SyllabusTab subjects={allSubjects} onDone={refresh} />}
        {tab === 'past-papers' && <PapersTab subjects={allSubjects} uploads={uploads} onDone={refresh} />}
        {tab === 'documents' && <UploadsTab uploads={uploads} onDone={refresh} />}
      </div>
    </main>
  )
}

// --- Tab: Subjects (create / edit / delete under a grade or track) ---
function SubjectsTab({ grades, subjects, onDone }) {
  const [gradeId, setGradeId] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [editing, setEditing] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    try {
      if (editing) {
        await api(`/api/admin/subjects/${editing.id}`, { method: 'PUT', body: JSON.stringify({ name, description }) })
        await onDone('Subject updated.')
      } else {
        await api('/api/admin/subjects', { method: 'POST', body: JSON.stringify({ grade_id: Number(gradeId), name, description }) })
        await onDone('Subject added.')
      }
      setName(''); setDescription(''); setEditing(null)
    } catch (err) { await onDone(err.message) }
  }
  const remove = async (id) => {
    if (!window.confirm('Delete this subject? Its syllabus and past papers are deleted too.')) return
    try { await api(`/api/admin/subjects/${id}`, { method: 'DELETE' }); await onDone('Subject deleted.') } catch (err) { await onDone(err.message) }
  }
  return (
    <section>
      <h2>Subjects</h2>
      <form onSubmit={submit}>
        {!editing ? (
          <>
            <label htmlFor="subject-grade">Grade / track</label>
            <select id="subject-grade" value={gradeId} onChange={(e) => setGradeId(e.target.value)} required>
              <option value="">Choose a grade or track…</option>
              {grades.map((g) => <option key={g.id} value={g.id}>{g.name}{g.kind === 'track' ? ' (track)' : ''}</option>)}
            </select>
          </>
        ) : <p>Editing: <strong>{editing.name}</strong></p>}
        <label htmlFor="subject-name">Subject name</label>
        <input id="subject-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength="100" placeholder="e.g. Mathematics" />
        <label htmlFor="subject-desc">Description</label>
        <textarea id="subject-desc" rows="2" value={description} onChange={(e) => setDescription(e.target.value)} maxLength="500" />
        <button className="btn btn-primary" type="submit">{editing ? 'Save changes' : 'Add subject'}</button>
        {editing ? <button className="btn btn-secondary" type="button" onClick={() => { setEditing(null); setName(''); setDescription('') }}>Cancel</button> : null}
      </form>
      <ul className="admin-list">
        {subjects.map((s) => {
          const grade = grades.find((g) => g.id === s.grade_id)
          return (
            <li key={s.id}>
              <span><strong>{s.name}</strong> — {grade ? grade.name : ''}</span>
              <span>
                <button className="btn btn-small btn-secondary" type="button" onClick={() => { setEditing(s); setName(s.name); setDescription('') }}>Edit</button>{' '}
                <button className="btn btn-small btn-primary" type="button" onClick={() => remove(s.id)}>Delete</button>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// --- Tab: Syllabus (add / edit / delete topics for a subject) ---
function SyllabusTab({ subjects, onDone }) {
  const [subjectId, setSubjectId] = useState('')
  const [title, setTitle] = useState('')
  const [detail, setDetail] = useState('')
  const [editing, setEditing] = useState(null)
  const subject = subjects.find((s) => String(s.id) === String(subjectId))

  const submit = async (e) => {
    e.preventDefault()
    try {
      if (editing) {
        await api(`/api/admin/syllabus/${editing.id}`, { method: 'PUT', body: JSON.stringify({ title, detail }) })
        await onDone('Syllabus topic updated.')
      } else {
        await api('/api/admin/syllabus', { method: 'POST', body: JSON.stringify({ subject_id: Number(subjectId), title, detail }) })
        await onDone('Syllabus topic added.')
      }
      setTitle(''); setDetail(''); setEditing(null)
    } catch (err) { await onDone(err.message) }
  }
  const remove = async (id) => {
    try { await api(`/api/admin/syllabus/${id}`, { method: 'DELETE' }); await onDone('Syllabus topic deleted.') } catch (err) { await onDone(err.message) }
  }
  return (
    <section>
      <h2>Syllabus</h2>
      <label htmlFor="syllabus-subject">Subject</label>
      <select id="syllabus-subject" value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setEditing(null); setTitle(''); setDetail('') }}>
        <option value="">Choose a subject…</option>
        {subjects.map((s) => <option key={s.id} value={s.id}>{s.gradeName} — {s.name}</option>)}
      </select>
      {subject ? (
        <>
          <form onSubmit={submit}>
            <label htmlFor="syllabus-title">Topic title</label>
            <input id="syllabus-title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength="200" placeholder="e.g. Number" />
            <label htmlFor="syllabus-detail">Detail</label>
            <textarea id="syllabus-detail" rows="2" value={detail} onChange={(e) => setDetail(e.target.value)} maxLength="1000" placeholder="What this topic covers…" />
            <button className="btn btn-primary" type="submit">{editing ? 'Save changes' : 'Add topic'}</button>
            {editing ? <button className="btn btn-secondary" type="button" onClick={() => { setEditing(null); setTitle(''); setDetail('') }}>Cancel</button> : null}
          </form>
          <ul className="admin-list">
            {(subject.syllabus || []).map((item) => (
              <li key={item.id}>
                <span><strong>{item.title}</strong>{item.detail ? ` — ${item.detail}` : ''}</span>
                <span>
                  <button className="btn btn-small btn-secondary" type="button" onClick={() => { setEditing(item); setTitle(item.title); setDetail(item.detail || '') }}>Edit</button>{' '}
                  <button className="btn btn-small btn-primary" type="button" onClick={() => remove(item.id)}>Delete</button>
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : <p className="muted-text">Pick a subject to see and edit its syllabus.</p>}
    </section>
  )
}

// --- Tab: Past Papers (add / edit / delete; link an uploaded file or a URL) ---
function PapersTab({ subjects, uploads, onDone }) {
  const [subjectId, setSubjectId] = useState('')
  const [title, setTitle] = useState('')
  const [board, setBoard] = useState('')
  const [year, setYear] = useState('')
  const [session, setSession] = useState('')
  const [kind, setKind] = useState('past_paper')
  const [fileUrl, setFileUrl] = useState('')
  const [externalUrl, setExternalUrl] = useState('')
  const [editing, setEditing] = useState(null)
  const subject = subjects.find((s) => String(s.id) === String(subjectId))

  const submit = async (e) => {
    e.preventDefault()
    const body = { subject_id: Number(subjectId), title, board, year: year === '' ? null : Number(year), session, kind, file_url: fileUrl, external_url: externalUrl }
    try {
      if (editing) {
        await api(`/api/admin/past-papers/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) })
        await onDone('Past paper updated.')
      } else {
        await api('/api/admin/past-papers', { method: 'POST', body: JSON.stringify(body) })
        await onDone('Past paper added.')
      }
      setTitle(''); setBoard(''); setYear(''); setSession(''); setFileUrl(''); setExternalUrl(''); setEditing(null)
    } catch (err) { await onDone(err.message) }
  }
  const remove = async (id) => {
    try { await api(`/api/admin/past-papers/${id}`, { method: 'DELETE' }); await onDone('Past paper deleted.') } catch (err) { await onDone(err.message) }
  }
  return (
    <section>
      <h2>Past Papers</h2>
      <p className="muted-text">For Quran subjects choose kind “Practice material”. Leave both links empty and the public site shows “Available soon — ask us”.</p>
      <label htmlFor="paper-subject">Subject</label>
      <select id="paper-subject" value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setEditing(null) }}>
        <option value="">Choose a subject…</option>
        {subjects.map((s) => <option key={s.id} value={s.id}>{s.gradeName} — {s.name}</option>)}
      </select>
      {subject ? (
        <>
          <form onSubmit={submit}>
            <label htmlFor="paper-title">Title</label>
            <input id="paper-title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength="200" placeholder="e.g. Mathematics Paper 1" />
            <label htmlFor="paper-board">Board</label>
            <input id="paper-board" value={board} onChange={(e) => setBoard(e.target.value)} maxLength="100" placeholder="e.g. Cambridge / Edexcel / AQA" />
            <label htmlFor="paper-year">Year</label>
            <input id="paper-year" type="number" min="1900" max="2100" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2024" />
            <label htmlFor="paper-session">Session</label>
            <input id="paper-session" value={session} onChange={(e) => setSession(e.target.value)} maxLength="50" placeholder="May/June or Oct/Nov" />
            <label htmlFor="paper-kind">Kind</label>
            <select id="paper-kind" value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="past_paper">Past paper</option>
              <option value="practice">Practice material (Quran)</option>
            </select>
            <label htmlFor="paper-file">Uploaded file (optional)</label>
            <select id="paper-file" value={fileUrl} onChange={(e) => setFileUrl(e.target.value)}>
              <option value="">No file yet</option>
              {uploads.map((u) => <option key={u.id} value={u.url}>{u.original_name}</option>)}
            </select>
            <label htmlFor="paper-url">Or external link (optional)</label>
            <input id="paper-url" type="url" value={externalUrl} onChange={(e) => setExternalUrl(e.target.value)} placeholder="https://…" />
            <button className="btn btn-primary" type="submit">{editing ? 'Save changes' : 'Add past paper'}</button>
            {editing ? <button className="btn btn-secondary" type="button" onClick={() => { setEditing(null); setTitle(''); setBoard(''); setYear(''); setSession(''); setFileUrl(''); setExternalUrl('') }}>Cancel</button> : null}
          </form>
          <ul className="admin-list">
            {(subject.past_papers || []).map((p) => (
              <li key={p.id}>
                <span><strong>{p.title}</strong> — {[p.board, p.year, p.session].filter(Boolean).join(' · ')}</span>
                <span>
                  <button className="btn btn-small btn-secondary" type="button" onClick={() => { setEditing(p); setTitle(p.title); setBoard(p.board || ''); setYear(p.year || ''); setSession(p.session || ''); setKind(p.kind || 'past_paper'); setFileUrl(p.file_url || ''); setExternalUrl(p.external_url || '') }}>Edit</button>{' '}
                  <button className="btn btn-small btn-primary" type="button" onClick={() => remove(p.id)}>Delete</button>
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : <p className="muted-text">Pick a subject to see and edit its past papers.</p>}
    </section>
  )
}

// --- Tab: Documents (upload a file, list, copy URL, delete) ---
function UploadsTab({ uploads, onDone }) {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!file) return
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const data = await api('/api/admin/upload', { method: 'POST', body: form })
      await onDone(`Uploaded: ${data.original_name} (${data.url})`)
      setFile(null)
      e.target.reset()
    } catch (err) { await onDone(err.message) } finally { setUploading(false) }
  }
  const remove = async (id) => {
    try { await api(`/api/admin/uploads/${id}`, { method: 'DELETE' }); await onDone('Upload deleted.') } catch (err) { await onDone(err.message) }
  }
  return (
    <section>
      <h2>Documents</h2>
      <p className="muted-text">PDF, Word (.doc/.docx) and images only, max 10 MB. Files are served at <code>/uploads/…</code> and can be linked from a past paper.</p>
      <form onSubmit={submit}>
        <label htmlFor="upload-file">Choose a file</label>
        <input id="upload-file" type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} required />
        <button className="btn btn-primary" type="submit" disabled={uploading || !file}>{uploading ? 'Uploading…' : 'Upload file'}</button>
      </form>
      <ul className="admin-list">
        {uploads.map((u) => (
          <li key={u.id}>
            <span>
              <strong>{u.original_name}</strong> — {(u.size_bytes / 1024).toFixed(1)} KB · {new Date(u.created_at).toLocaleDateString()}
              <br /><code>{u.url}</code>
            </span>
            <span>
              <a className="btn btn-small btn-mint" href={u.url} target="_blank" rel="noreferrer">Open</a>{' '}
              <button className="btn btn-small btn-secondary" type="button" onClick={() => navigator.clipboard?.writeText(`${window.location.origin}${u.url}`)}>Copy URL</button>{' '}
              <button className="btn btn-small btn-primary" type="button" onClick={() => remove(u.id)}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
      {uploads.length === 0 ? <p className="muted-text">No files uploaded yet.</p> : null}
    </section>
  )
}
