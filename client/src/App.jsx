// App — single-page app with STATE-BASED view switching (no router library).
// The navbar has exactly 4 buttons — Home, Services, Reviews, Contact us —
// and clicking one sets `view` here, which swaps the whole page below the
// header. The active button is highlighted in Header.jsx (.btn-nav.active).
// /admin still renders the admin panel (see components/Admin.jsx);
// every other path renders this SPA. Light mode ONLY — no dark mode,
// no theme toggle anywhere in the project.
import { useEffect, useState } from 'react'
import { config } from './config.js'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import WhatsAppButton from './components/WhatsAppButton.jsx'
import Admin from './components/Admin.jsx'
import HomeView from './views/Home.jsx'
import ServicesView from './views/Services.jsx'
import ReviewsView from './views/Reviews.jsx'
import ContactView from './views/Contact.jsx'

const TITLES = {
  home: `${config.name} — Online Tutoring for GCSE, IGCSE, A Level, AS-Levels, 11+ & Quran`,
  services: `Services — ${config.name}`,
  reviews: `Reviews — ${config.name}`,
  contact: `Contact us — ${config.name}`,
}

export default function App() {
  const isAdmin = window.location.pathname === '/admin'
  const [view, setView] = useState('home')

  // Switch view + scroll to top + update the page title, so each view
  // feels like a fresh page (it is one page, swapping content in place).
  const goTo = (next) => {
    setView(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    document.title = isAdmin ? `Admin — ${config.name}` : TITLES[view]
  }, [isAdmin, view])

  if (isAdmin) {
    return <Admin />
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <Header view={view} onNavigate={goTo} />
      <main id="main">
        {view === 'home' && <HomeView onNavigate={goTo} />}
        {view === 'services' && <ServicesView onNavigate={goTo} />}
        {view === 'reviews' && <ReviewsView onNavigate={goTo} />}
        {view === 'contact' && <ContactView />}
      </main>
      <Footer onNavigate={goTo} />
      <WhatsAppButton />
    </>
  )
}
