// SmartImage — an <img> with a graceful fallback.
// If the remote image fails to load (dead URL, no network), the <img> is
// hidden and a pastel placeholder block with the alt text is shown instead,
// so a broken image never breaks the layout or leaves an empty hole.
// Usage: <SmartImage src alt loading="lazy" className="..." />
import { useState } from 'react'

export default function SmartImage({ src, alt, loading, className }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div className={`img-fallback ${className || ''}`} role="img" aria-label={alt}>
        <span>{alt}</span>
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={loading || 'lazy'}
      className={className}
      onError={() => setFailed(true)}
    />
  )
}
