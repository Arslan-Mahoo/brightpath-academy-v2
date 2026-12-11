// Contact view — contact form + WhatsApp + social links + email.
// Form: name, email, service interested in, message. POSTs to
// /api/contact (saved to SQLite), success/error shown without reload.
// WhatsApp: the icon/button uses config.WHATSAPP_NUMBER — empty ("") means
// "WhatsApp coming soon" and links nowhere; a number turns it into a
// wa.me link. Social links are "#" placeholders in config.js.
import { useState } from 'react'
import { config } from '../config.js'

const SERVICES = ['GCSE', 'IGCSE', 'A Level', 'AS-Levels', '11+ exam', 'Quran', 'Other / not sure yet']

export default function ContactView() {
  const [form, setForm] = useState({ name: '', email: '', subject: 'GCSE', message: '' })
  const [status, setStatus] = useState({ text: '', kind: '' })
  const [sending, setSending] = useState(false)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    setStatus({ text: 'Sending…', kind: '' })
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name.trim(), email: form.email.trim(), subject: form.subject, message: form.message.trim() }),
      })
      const data = await res.json()
      if (res.status === 201 && data.ok) {
        setStatus({ text: 'Thank you! Your message has been received. We will reply within 24 hours to arrange your free demo.', kind: 'success' })
        setForm({ name: '', email: '', subject: 'GCSE', message: '' })
      } else {
        setStatus({ text: data.error || 'Something went wrong. Please try again.', kind: 'error' })
      }
    } catch {
      setStatus({ text: 'Could not send your message. Please check your connection and try again.', kind: 'error' })
    } finally {
      setSending(false)
    }
  }

  const number = (config.WHATSAPP_NUMBER || '').trim()
  const waHref = number
    ? `https://wa.me/${number}?text=${encodeURIComponent(config.WHATSAPP_MESSAGE)}`
    : '#'

  return (
    <section className="section">
      <div className="container">
        <h2 className="section-title">Contact us</h2>
        <p className="section-sub">Book a free demo lesson, or ask us anything — we reply within 24 hours.</p>
        <div className="contact-wrap">
          <div className="contact-info">
            <h3>Ways to reach us</h3>
            <ul>
              <li>One-to-one live online lessons</li>
              <li>Flexible times across time zones</li>
              <li>GCSE, IGCSE, A Level, AS-Levels, 11+ and Quran</li>
              <li>Free demo lesson — no payment needed</li>
            </ul>
            <p>
              <strong>WhatsApp: </strong>
              <a
                className="btn btn-small btn-mint"
                href={waHref}
                onClick={(e) => { if (!number) e.preventDefault() }}
                title={number ? 'Chat with us on WhatsApp' : 'WhatsApp coming soon'}
              >
                {number ? 'Chat on WhatsApp' : 'WhatsApp coming soon'}
              </a>
            </p>
            <p><strong>Email: </strong><a href={`mailto:${config.email}`}>{config.email}</a></p>
            <h3>Follow us</h3>
            <ul className="social-list">
              <li><a className="btn btn-small btn-social" href={config.social.facebook}>Facebook</a></li>
              <li><a className="btn btn-small btn-social" href={config.social.instagram}>Instagram</a></li>
              <li><a className="btn btn-small btn-social" href={config.social.youtube}>YouTube</a></li>
              <li><a className="btn btn-small btn-social" href={config.social.tiktok}>TikTok</a></li>
              <li><a className="btn btn-small btn-social" href={config.social.x}>X</a></li>
            </ul>
            <p className="muted-text">Social links are placeholders until the academy&rsquo;s real profiles are added in config.js.</p>
          </div>
          <form onSubmit={onSubmit} noValidate>
            <label htmlFor="name">Your name</label>
            <input id="name" name="name" type="text" autoComplete="name" required maxLength="100" placeholder="e.g. Ayesha Khan" value={form.name} onChange={update('name')} />
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" autoComplete="email" required maxLength="200" placeholder="you@example.com" value={form.email} onChange={update('email')} />
            <label htmlFor="subject">Service you are interested in</label>
            <select id="subject" name="subject" value={form.subject} onChange={update('subject')}>
              {SERVICES.map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
            <label htmlFor="message">Your message</label>
            <textarea id="message" name="message" rows="5" required maxLength="2000" placeholder="Tell us the student's level, subjects and goals…" value={form.message} onChange={update('message')} />
            <button className="btn btn-primary" type="submit" disabled={sending}>
              {sending ? 'Sending…' : 'Book a demo'}
            </button>
            <p className={`form-status ${status.kind}`} role="status" aria-live="polite">{status.text}</p>
          </form>
        </div>
      </div>
    </section>
  )
}
