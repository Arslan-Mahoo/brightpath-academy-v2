// Services view — one card per programme: GCSE, IGCSE, A Level, AS-Levels,
// 11+ exam, Quran. Each card says who it is for, which subjects it covers
// and what students get, with a student photo.
// Clicking a card's "View syllabus & past papers" button expands that
// service to show its subjects (fetched from GET /api/grades — the same
// grades/subjects data model as v0.3.0: a grade/track HAS MANY subjects,
// each subject HAS MANY syllabus topics and past papers; Quran subjects
// have practice material instead). If the API fails, a small inline
// fallback is used so the page never renders empty.
import { useEffect, useState } from 'react'
import { IMAGES } from '../images.js'
import SmartImage from '../components/SmartImage.jsx'

const SERVICE_INFO = {
  gcse: { who: 'Ages 14–16 · UK GCSE students', get: 'Syllabus lessons, past papers, exam technique and mock practice.', img: IMAGES.services.gcse },
  igcse: { who: 'Ages 14–16 · Cambridge & Edexcel IGCSE worldwide', get: 'Full syllabus coverage, past papers and timed practice.', img: IMAGES.services.igcse },
  'a-levels': { who: 'Ages 16–18 · A Level students', get: 'Deep subject help, past papers and university-preparation guidance.', img: IMAGES.services.alevels },
  'as-levels': { who: 'Ages 16–17 · AS-Level students', get: 'First-year A Level content, worked examples and past papers.', img: IMAGES.services.aslevels },
  '11-plus': { who: 'Ages 9–11 · 11+ entrance exam candidates', get: 'Maths, English and reasoning practice, mock tests and exam technique.', img: IMAGES.services.elevenplus },
  quran: { who: 'All ages · children and adults', get: 'Reading, Tajweed and Hifz with patient, qualified teachers.', img: IMAGES.services.quran },
}

// Fallback used only if GET /api/grades is unreachable.
const FALLBACK = [
  { slug: 'gcse', name: 'GCSE', kind: 'grade', tag: 'Ages 14–16', description: 'Maths, English, Sciences and more.', subjects: [{ name: 'Mathematics', description: 'Number, algebra, geometry and statistics.', syllabus: [{ title: 'Number', detail: 'Fractions, decimals, percentages and ratio.' }], past_papers: [{ title: 'Mathematics Paper 1', board: 'Edexcel', year: 2024, session: 'May/June', kind: 'past_paper', file_url: '', external_url: '' }] }] },
  { slug: 'igcse', name: 'IGCSE', kind: 'grade', tag: 'Ages 14–16', description: 'Cambridge and Edexcel IGCSE support worldwide.', subjects: [{ name: 'Mathematics', description: 'IGCSE Maths — number, algebra, geometry and statistics.', syllabus: [{ title: 'Number', detail: 'Indices, surds and standard form.' }], past_papers: [{ title: 'Mathematics 0580 Paper 2', board: 'Cambridge', year: 2024, session: 'May/June', kind: 'past_paper', file_url: '', external_url: '' }] }] },
  { slug: 'a-levels', name: 'A Level', kind: 'grade', tag: 'Ages 16–18', description: 'Advanced Maths, Sciences and more.', subjects: [{ name: 'Physics', description: 'Mechanics, fields, particles and practical skills.', syllabus: [{ title: 'Mechanics', detail: 'Motion, forces and energy.' }], past_papers: [{ title: 'Physics Paper 1', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper', file_url: '', external_url: '' }] }] },
  { slug: 'as-levels', name: 'AS-Levels', kind: 'grade', tag: 'Ages 16–17', description: 'First-year A Level subjects.', subjects: [{ name: 'Mathematics', description: 'Pure maths, statistics and mechanics.', syllabus: [{ title: 'Pure mathematics', detail: 'Algebra, calculus and trigonometry.' }], past_papers: [{ title: 'Mathematics Paper 1', board: 'Edexcel', year: 2024, session: 'May/June', kind: 'past_paper', file_url: '', external_url: '' }] }] },
  { slug: '11-plus', name: '11+ exam', kind: 'grade', tag: 'Ages 9–11', description: '11+ entrance exam preparation.', subjects: [{ name: 'Mathematics', description: 'Number, algebra and problem solving for the 11+.', syllabus: [{ title: 'Number', detail: 'Fractions, decimals, percentages and ratio.' }], past_papers: [{ title: '11+ Maths Practice Paper 1', board: 'Academy', year: 2024, session: 'Practice', kind: 'practice', file_url: '', external_url: '' }] }] },
  { slug: 'quran', name: 'Quran', kind: 'track', tag: 'All ages', description: 'Reading, Tajweed and Hifz.', subjects: [{ name: 'Tajweed', description: 'Correct pronunciation and the rules of Tajweed.', syllabus: [{ title: 'Makharij', detail: 'Where each Arabic letter is pronounced from.' }], past_papers: [{ title: 'Tajweed Rules — Practice Exercises 1', board: 'Academy', year: null, session: 'Practice', kind: 'practice', file_url: '', external_url: '' }] }] },
]

function SubjectDetail({ subject }) {
  const isPractice = (subject.past_papers || []).some((p) => p.kind === 'practice')
  return (
    <article className="card subject-card">
      <h4>{subject.name}</h4>
      {subject.description ? <p>{subject.description}</p> : null}
      <h5>Syllabus</h5>
      {(subject.syllabus || []).length ? (
        <ul className="syllabus-list">
          {subject.syllabus.map((item) => (
            <li key={item.id || item.title}><strong>{item.title}</strong>{item.detail ? ` — ${item.detail}` : ''}</li>
          ))}
        </ul>
      ) : (<p className="muted-text">Syllabus coming soon.</p>)}
      <h5>{isPractice ? 'Practice material' : 'Past Papers'}</h5>
      {(subject.past_papers || []).length ? (
        <ul className="paper-list">
          {subject.past_papers.map((paper) => {
            const href = paper.file_url || paper.external_url || ''
            const meta = [paper.board, paper.year, paper.session].filter(Boolean).join(' · ')
            return (
              <li className="paper-item" key={paper.id || paper.title}>
                <span><strong>{paper.title}</strong><span className="paper-meta">{meta}</span></span>
                {href ? (
                  <a className="btn btn-small btn-mint" href={href} target="_blank" rel="noreferrer">{paper.file_url ? 'Download' : 'View'}</a>
                ) : (<span className="paper-soon">Available soon — ask us</span>)}
              </li>
            )
          })}
        </ul>
      ) : (<p className="muted-text">Past papers coming soon.</p>)}
    </article>
  )
}

export default function ServicesView({ onNavigate }) {
  const [grades, setGrades] = useState(FALLBACK)
  const [openSlug, setOpenSlug] = useState(null)

  useEffect(() => {
    fetch('/api/grades')
      .then((r) => r.json())
      .then((data) => {
        if (data && data.grades && data.grades.length) setGrades(data.grades)
      })
      .catch(() => { /* keep the fallback — the page never renders empty */ })
  }, [])

  return (
    <section className="section">
      <div className="container">
        <h2 className="section-title">Our services</h2>
        <p className="section-sub">
          Six programmes, one-to-one and live online. Pick a service to see its
          subjects, syllabus and past papers.
        </p>
        <div className="service-grid">
          {grades.map((g) => {
            const info = SERVICE_INFO[g.slug] || { who: g.tag, get: g.description, img: IMAGES.services.gcse }
            const open = openSlug === g.slug
            return (
              <article className="card service-card" key={g.slug}>
                <SmartImage src={info.img.src} alt={info.img.alt} className="service-img" />
                <span className="tag tag-blue">{g.kind === 'track' ? 'Track' : 'Grade'} · {g.tag}</span>
                <h3>{g.name}</h3>
                <p><strong>Who it&rsquo;s for:</strong> {info.who}</p>
                <p>{g.description}</p>
                <p><strong>What students get:</strong> {info.get}</p>
                <p className="muted-text">Subjects: {(g.subjects || []).map((s) => s.name).join(', ') || 'coming soon'}</p>
                <button className="btn btn-small btn-primary" type="button" aria-expanded={open} onClick={() => setOpenSlug(open ? null : g.slug)}>
                  {open ? 'Hide syllabus & past papers' : `View ${g.name} syllabus & past papers`}
                </button>
                {open ? (
                  <div className="service-detail">
                    {(g.subjects || []).map((s) => (
                      <SubjectDetail key={s.id || s.name} subject={s} />
                    ))}
                  </div>
                ) : null}
              </article>
            )
          })}
        </div>
        <div className="center" style={{ marginTop: '2rem' }}>
          <button className="btn btn-primary" type="button" onClick={() => onNavigate('contact')}>Book a demo</button>
        </div>
      </div>
    </section>
  )
}
