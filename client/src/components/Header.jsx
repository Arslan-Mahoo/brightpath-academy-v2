// Header — the top navbar. Exactly 4 view buttons: Home, Services,
// Reviews, Contact us. Clicking one switches the whole page view
// (App.jsx holds the view in state — no router library).
// Active button is highlighted with .btn-nav.active. All 4 buttons use
// the shared .btn class, so they share the one hover transition in
// index.css. On mobile the buttons wrap into a second row.
import { config } from '../config.js'

const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Contact us' },
]

export default function Header({ view, onNavigate }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <button className="brand" type="button" onClick={() => onNavigate('home')} aria-label={`${config.name} — go to Home`}>
          {/* Logo placeholder: replace client/public/logo.svg with your real
              logo (same filename) — see README "Changing the brand / logo". */}
          <img src={config.logo} alt={`${config.name} logo`} width="40" height="40" />
          <span>{config.name}</span>
        </button>
        <nav aria-label="Main navigation">
          <ul className="nav-links">
            {NAV.map((item) => (
              <li key={item.id}>
                <button
                  className={`btn btn-nav${view === item.id ? ' active' : ''}`}
                  type="button"
                  aria-current={view === item.id ? 'page' : undefined}
                  onClick={() => onNavigate(item.id)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
