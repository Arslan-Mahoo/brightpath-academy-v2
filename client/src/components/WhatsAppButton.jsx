// WhatsApp button — floating button, bottom-right.
// WHATSAPP_NUMBER lives in config.js. Empty ("") = "WhatsApp coming soon":
// the button shows that title and links nowhere, so nothing breaks.
// A number turns it into a wa.me link with a pre-filled message.
import { config } from '../config.js'

export default function WhatsAppButton() {
  const number = (config.WHATSAPP_NUMBER || '').trim()
  const href = number
    ? `https://wa.me/${number}?text=${encodeURIComponent(config.WHATSAPP_MESSAGE)}`
    : '#'
  const title = number ? 'Chat with us on WhatsApp' : 'WhatsApp coming soon'
  return (
    <a
      className="btn whatsapp-btn"
      href={href}
      title={title}
      aria-label={title}
      onClick={(e) => {
        if (!number) e.preventDefault()
      }}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
        <path d="M16 3C9.4 3 4 8.4 4 15c0 2.4.7 4.6 2 6.5L4 29l7.7-2c1.8 1 3.9 1.5 6.1 1.5h.2c6.6 0 12-5.4 12-12S22.6 3 16 3zm0 22.3c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.6 1.2 1.2-4.4-.3-.4C5.4 18.4 5 16.7 5 15c0-6.1 4.9-11 11-11s11 4.9 11 11-4.9 11-11 11zm6.1-8.2c-.3-.2-2-1-2.3-1.1-.3-.1-.5-.2-.8.2-.2.3-.9 1.1-1.1 1.3-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.7-1.7-1-.9-1.7-2-1.9-2.3-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.5 0-.6-.1-.2-.8-1.9-1.1-2.6-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.2.8.4 1.5.6 2 .7.8.3 1.6.2 2.2.1.7-.1 2-.8 2.3-1.6.3-.8.3-1.5.2-1.6-.1-.1-.3-.2-.7-.4z" />
      </svg>
    </a>
  )
}
