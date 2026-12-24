import { useState } from 'react'
import { Icon } from './Icons'

/** Reserves its box, fades in when decoded, and degrades to a quiet placeholder. */
export function Photo({ src, alt = '', eager = false }: { src: string | null | undefined; alt?: string; eager?: boolean }) {
  const [state, setState] = useState<{ src: string; ok: boolean } | null>(null)
  const known = state?.src === src ? state : null

  if (!src || known?.ok === false) {
    return <span className="photo-empty" role={alt ? 'img' : undefined} aria-label={alt || undefined}><Icon name="bag" size={28} /></span>
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className={known ? 'loaded' : ''}
      ref={(image) => {
        if (image?.complete && image.naturalWidth > 0 && !known) setState({ src, ok: true })
      }}
      onLoad={() => setState({ src, ok: true })}
      onError={() => setState({ src, ok: false })}
    />
  )
}
