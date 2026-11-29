export const FOCUSABLE =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

/** Disables body scroll; returns an unlock function. */
export function lockScroll() {
  const prev = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  return () => {
    document.body.style.overflow = prev
  }
}

/**
 * Traps focus inside `container`. Moves focus to the first focusable element,
 * routes Escape to `onEscape`, and cycles Tab within the container.
 * Returns a restore function (removes listener, returns focus to previous element).
 */
export function trapFocus(container: HTMLElement | null, onEscape?: () => void) {
  if (!container) {
    return () => {}
  }
  const prevActive = document.activeElement as HTMLElement | null
  const first = container.querySelector<HTMLElement>(FOCUSABLE)
  first?.focus()

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onEscape?.()
    }
    if (e.key === 'Tab') {
      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE),
      )
      if (!focusables.length) return
      e.preventDefault()
      const idx = focusables.indexOf(document.activeElement as HTMLElement)
      const next = e.shiftKey
        ? focusables[(idx - 1 + focusables.length) % focusables.length]
        : focusables[(idx + 1) % focusables.length]
      next?.focus()
    }
  }

  document.addEventListener('keydown', onKey)
  return () => {
    document.removeEventListener('keydown', onKey)
    prevActive?.focus()
  }
}
