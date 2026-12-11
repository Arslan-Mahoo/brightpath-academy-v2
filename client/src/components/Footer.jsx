// Footer — simple footer: brand, the 4 view links, admin link, copyright.
// View links call onNavigate (same state-based view switching as Header).
import { config } from '../config.js'

export default function Footer({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <strong>{config.name}</strong>
          <p>{config.tagline}</p>
          <p>Online one-to-one tutoring for GCSE, IGCSE, A Level, AS-Levels, 11+ and Quran students, worldwide.</p>
        </div>
        <div>
          <strong>Explore</strong>
          <ul>
            <li><button className="footer-link" type="button" onClick={() => onNavigate('home')}>Home</button></li>
            <li><button className="footer-link" type="button" onClick={() => onNavigate('services')}>Services</button></li>
            <li><button className="footer-link" type="button" onClick={() => onNavigate('reviews')}>Reviews</button></li>
            <li><button className="footer-link" type="button" onClick={() => onNavigate('contact')}>Contact us</button></li>
          </ul>
        </div>
        <div>
          <strong>For the academy</strong>
          <ul>
            <li><a href="/admin">Admin panel</a></li>
            <li><a href={`mailto:${config.email}`}>{config.email}</a></li>
          </ul>
        </div>
      </div>
      <p className="footer-note">© {new Date().getFullYear()} {config.name} (dummy brand name). All rights reserved.</p>
    </footer>
  )
}
