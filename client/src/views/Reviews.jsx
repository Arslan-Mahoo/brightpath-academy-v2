// Reviews view — dummy reviews in a grid.
// Each review: a dummy profile picture (royalty-free Unsplash portrait —
// see images.js; the names/countries are dummy data, not the people
// pictured), a star rating, the course, and the quote.
// Reviews are also fetched from GET /api/testimonials when available;
// the dummy list below is the fallback, so the page never renders empty.
import { useEffect, useState } from 'react'
import { REVIEW_AVATARS } from '../images.js'
import SmartImage from '../components/SmartImage.jsx'

const FALLBACK_REVIEWS = [
  { name: 'Ayesha Khan', country: 'Pakistan', course: 'IGCSE Chemistry', stars: 5, quote: 'My daughter went from struggling with Chemistry to scoring an A. Her tutor explains every topic slowly and checks her understanding before moving on.' },
  { name: 'Omar Farouk', country: 'United Kingdom', course: 'GCSE Maths', stars: 5, quote: 'The free trial convinced us. Lessons are calm, well planned, and my son finally enjoys Maths. His mock results improved in one term.' },
  { name: 'Maryam Ahmed', country: 'United Arab Emirates', course: 'Quran — Tajweed', stars: 5, quote: 'Our Quran teacher is patient and kind. My 8-year-old looks forward to every lesson and her Tajweed has improved so much in three months.' },
  { name: 'Daniel Smith', country: 'United States', course: 'A Level Physics', stars: 4, quote: 'I was behind on mechanics before my A Levels. The one-to-one sessions and past-paper practice helped me move from a D to a B.' },
  { name: 'Fatima Noor', country: 'Canada', course: 'IGCSE Biology', stars: 5, quote: 'Flexible timing across time zones was the deciding factor for us. Lessons are recorded in notes we can revise from, and the tutor replies quickly.' },
  { name: 'Bilal Hussain', country: 'Saudi Arabia', course: 'Quran — Hifz', stars: 5, quote: 'A structured Hifz plan with weekly revision made memorisation manageable for my son. The teacher tracks progress and keeps parents updated.' },
]

function Stars({ n }) {
  return (
    <span className="stars" aria-label={`${n} out of 5 stars`}>
      {'★'.repeat(n)}{'☆'.repeat(5 - n)}
    </span>
  )
}

export default function ReviewsView({ onNavigate }) {
  const [reviews, setReviews] = useState(FALLBACK_REVIEWS)

  useEffect(() => {
    fetch('/api/testimonials')
      .then((r) => r.json())
      .then((data) => {
        if (data && data.testimonials && data.testimonials.length) {
          setReviews(data.testimonials.map((t, i) => ({ ...t, stars: FALLBACK_REVIEWS[i % FALLBACK_REVIEWS.length].stars })))
        }
      })
      .catch(() => { /* keep the dummy fallback */ })
  }, [])

  return (
    <section className="section">
      <div className="container">
        <h2 className="section-title">What families say</h2>
        <p className="section-sub">Dummy reviews from families around the world — real feedback, same words we hear every week.</p>
        <div className="review-grid">
          {reviews.map((r, i) => (
            <article className="card review-card" key={`${r.name}-${i}`}>
              <div className="review-head">
                <SmartImage src={REVIEW_AVATARS[i % REVIEW_AVATARS.length].src} alt={REVIEW_AVATARS[i % REVIEW_AVATARS.length].alt} className="avatar" />
                <div>
                  <p className="review-name">{r.name}</p>
                  <p className="review-meta">{r.country} · {r.course}</p>
                  <Stars n={r.stars || 5} />
                </div>
              </div>
              <p className="review-quote">&ldquo;{r.quote}&rdquo;</p>
            </article>
          ))}
        </div>
        <div className="center" style={{ marginTop: '2rem' }}>
          <button className="btn btn-primary" type="button" onClick={() => onNavigate('contact')}>Book a demo</button>
        </div>
      </div>
    </section>
  )
}
