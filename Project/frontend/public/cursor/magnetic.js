/**
 * /cursor/magnetic.js
 * Provides utilities to create a subtle magnetic attraction effect
 * for interactive elements (links, buttons, or any node with [data-magnetic]).
 * Relies on GSAP being available globally (loaded via CDN in index.html).
 */

const gsapInstance = window.gsap

const warnMissingGSAP = () => {
  if (!gsapInstance) {
    console.warn('[cursor] GSAP is required for magnetic effects. Include via CDN.')
    return true
  }
  return false
}

const MAGNETIC_STRENGTH = 0.23
const MAGNETIC_EASE = 0.25

export const applyMagnetic = (element, pointerState) => {
  if (warnMissingGSAP()) return
  if (!element) return

  const rect = element.getBoundingClientRect()
  const center = {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2
  }

  const distanceX = pointerState.x - center.x
  const distanceY = pointerState.y - center.y

  gsapInstance.to(element, {
    x: distanceX * MAGNETIC_STRENGTH,
    y: distanceY * MAGNETIC_STRENGTH,
    duration: MAGNETIC_EASE,
    ease: 'power3.out'
  })
}

export const releaseMagnetic = (element) => {
  if (warnMissingGSAP()) return
  if (!element) return

  gsapInstance.to(element, {
    x: 0,
    y: 0,
    duration: 0.45,
    ease: 'power2.out'
  })
}

