// Home view — the landing page.
// Hero: large student photo, headline, short text, prominent "Book a demo"
// CTA (switches to the Contact view), plus short text about the services
// (GCSE, IGCSE, A Level, AS-Levels, 11+ exam, Quran), small stats and a
// "why us" strip. The hero image loads eagerly; all other images are lazy.
import { IMAGES } from '../images.js'
import SmartImage from '../components/SmartImage.jsx'
import { config } from '../config.js'

const SERVICES_SUMMARY = ['GCSE', 'IGCSE', 'A Level', 'AS-Levels', '11+ exam', 'Quran']

export default function HomeView({ onNavigate }) {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <span className="tag tag-peach">One-to-one online tutoring</span>
            <h1>Great tutors. Real results. From anywhere in the world.</h1>
            <p className="lead">
              Live one-to-one lessons for GCSE, IGCSE, A Level, AS-Levels, 11+ exam
              preparation and Quran — taught by patient, qualified tutors who know
              the syllabus inside out.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary" type="button" onClick={() => onNavigate('contact')}>
                Book a demo
              </button>
              <button className="btn btn-secondary" type="button" onClick={() => onNavigate('services')}>
                Explore services
              </button>
            </div>
            <p className="hero-note">Your first demo lesson is free — no payment needed.</p>
          </div>
          <SmartImage src={IMAGES.hero.src} alt={IMAGES.hero.alt} loading="eager" className="hero-img" />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">What we teach</h2>
          <p className="section-sub">
            Six programmes, one approach: a tutor who knows the syllabus, a plan
            for your child, and regular progress updates for parents.
          </p>
          <ul className="pill-list">
            {SERVICES_SUMMARY.map((s) => (
              <li key={s} className="pill">{s}</li>
            ))}
          </ul>
          <div className="hero-stats">
            <div><strong>18+</strong><span>subjects taught</span></div>
            <div><strong>10+</strong><span>countries served</span></div>
            <div><strong>20+</strong><span>qualified tutors</span></div>
            <div><strong>500+</strong><span>lessons delivered</span></div>
          </div>
          <p className="section-sub" style={{ marginTop: '1.5rem' }}>
            Every lesson is live and one-to-one — never a recorded video. Your child
            gets the tutor&rsquo;s full attention, homework help, past-paper practice
            and a study plan built around their exam date.
          </p>
          <div className="center">
            <button className="btn btn-mint" type="button" onClick={() => onNavigate('services')}>
              See all services
            </button>
          </div>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <h2 className="section-title">Why families choose {config.name}</h2>
          <div className="card-grid why-grid">
            <article className="card"><h3>Syllabus-first teaching</h3><p>Lessons follow the official syllabus topic by topic — nothing missed, nothing wasted.</p></article>
            <article className="card"><h3>Past-paper practice</h3><p>Real past papers and exam technique, so students walk into the exam knowing exactly what to expect.</p></article>
            <article className="card"><h3>Flexible times</h3><p>Lessons across time zones, after school and at weekends — reschedule when life gets in the way.</p></article>
            <article className="card"><h3>Parents kept in the loop</h3><p>A short progress update after every lesson, and a plan you can actually follow.</p></article>
          </div>
        </div>
      </section>
    </>
  )
}
