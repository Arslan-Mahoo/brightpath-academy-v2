// BrightPath Academy — site configuration.
// This is the ONE place to change brand details, WhatsApp and social links.
// No other file needs editing for these changes.
//
// BRAND NAME: change `name` below and the headings / footer / page <title>
// update automatically (App.jsx reads this config).
// LOGO: replace client/public/logo.svg with your logo file, keeping the
// same filename (logo.svg). Or set `logo` below to a different path.
// The site will not break if the logo file is missing — the <img> has
// alt text and the brand name is shown next to it.
//
// WHATSAPP: set WHATSAPP_NUMBER to your number in international format
// WITHOUT "+" or spaces, e.g. "447911123456" (UK) or "923001234567" (PK).
// Leave it as "" (empty) until you are ready — the floating button will
// show "WhatsApp coming soon" and link nowhere, so nothing breaks.
//
// SOCIAL LINKS: replace "#" with your real profile URLs when ready.
// "#" is a deliberate placeholder — it links nowhere.

export const config = {
  name: 'BrightPath Academy',
  tagline: 'Learn anywhere. Achieve everywhere.',
  logo: '/logo.svg',
  WHATSAPP_NUMBER: '923071459420',
  WHATSAPP_MESSAGE:
    'Hello BrightPath Academy, I would like to book a free demo lesson.',
  email: 'hello@brightpath-academy.example',
  social: {
    facebook: '#',
    instagram: '#',
    youtube: '#',
    tiktok: '#',
    x: '#',
  },
}
