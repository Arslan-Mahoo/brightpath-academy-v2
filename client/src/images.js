// Image catalogue — every photo on this site.
// All photos are royalty-free images from Unsplash (https://unsplash.com,
// free to use, no attribution required — see README "Image credits").
// They are hot-linked from images.unsplash.com. If any URL stops working,
// SmartImage (components/SmartImage.jsx) hides the <img> gracefully and
// shows a pastel placeholder instead, so a dead image never breaks the
// layout. To swap a photo, change only its URL here.
export const IMAGES = {
  hero: {
    src: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&q=80&auto=format&fit=crop',
    alt: 'Students in graduation gowns celebrating on campus',
    credit: 'Unsplash — photo-1523050854058-8df90110c9f1',
  },
  services: {
    gcse: {
      src: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80&auto=format&fit=crop',
      alt: 'Students working together in a classroom',
      credit: 'Unsplash — photo-1509062522246-3755977927d7',
    },
    igcse: {
      src: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80&auto=format&fit=crop',
      alt: 'Students studying together on laptops',
      credit: 'Unsplash — photo-1522202176988-66273c2fd55f',
    },
    alevels: {
      src: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80&auto=format&fit=crop',
      alt: 'Books and study materials on a desk',
      credit: 'Unsplash — photo-1503676260728-1c00da094a0b',
    },
    aslevels: {
      src: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&q=80&auto=format&fit=crop',
      alt: 'School students raising hands in class',
      credit: 'Unsplash — photo-1577896851231-70ef18881754',
    },
    elevenplus: {
      src: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80&auto=format&fit=crop',
      alt: 'Students walking on a university campus',
      credit: 'Unsplash — photo-1541339907198-e08756dedf3f',
    },
    quran: {
      src: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&q=80&auto=format&fit=crop',
      alt: 'A stack of books on a wooden table',
      credit: 'Unsplash — photo-1524995997946-a1c2e315a42f',
    },
  },
}

// Dummy review portraits — royalty-free Unsplash portraits.
// Names/countries in Reviews.jsx are dummy data, not the people pictured.
export const REVIEW_AVATARS = [
  { src: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80&auto=format&fit=crop', alt: 'Portrait of a woman smiling' },
  { src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80&auto=format&fit=crop', alt: 'Portrait of a man smiling' },
  { src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80&auto=format&fit=crop', alt: 'Portrait of a woman' },
  { src: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80&auto=format&fit=crop', alt: 'Portrait of a man' },
  { src: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80&auto=format&fit=crop', alt: 'Portrait of a woman smiling' },
  { src: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80&auto=format&fit=crop', alt: 'Portrait of a man smiling' },
]
