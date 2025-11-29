/**
 * /cursor/cursor.js
 * Cuberto-style cursor system built with vanilla JS + GSAP.
 *
 * IMPORTANT: Load GSAP before this module, e.g.
 * <script defer src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"></script>
 */

import { bindPointerEvents } from './events.js'
import { applyMagnetic, releaseMagnetic } from './magnetic.js'

const gsapInstance = window.gsap
const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const disableCursor = (reason) => {
  console.warn(`[cursor] ${reason}`)
  document.documentElement.classList.add('cursor-disabled')
}

if (!gsapInstance) {
  disableCursor('GSAP missing. Include via CDN before /cursor/cursor.js.')
} else if (!supportsFinePointer || prefersReducedMotion) {
  disableCursor('Environment does not support custom cursor (touch or reduced motion).')
} else {
  initCursor()
}

function initCursor() {
  const cursor = document.createElement('div')
  cursor.id = 'cursor'

  const ring = document.createElement('div')
  ring.id = 'cursor-ring'

  document.body.appendChild(cursor)
  document.body.appendChild(ring)

  const target = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2
  }

  const state = {
    x: target.x,
    y: target.y,
    easing: 0.2
  }

  let scrollX = window.scrollX
  let scrollY = window.scrollY

  const render = () => {
    cursor.style.left = `${state.x}px`
    cursor.style.top = `${state.y}px`
    ring.style.left = `${state.x}px`
    ring.style.top = `${state.y}px`
  }

  gsapInstance.ticker.add(() => {
    state.x += (target.x - state.x) * state.easing
    state.y += (target.y - state.y) * state.easing
    render()
  })

  const handleScroll = () => {
    const deltaX = window.scrollX - scrollX
    const deltaY = window.scrollY - scrollY
    if (deltaX === 0 && deltaY === 0) return
    scrollX = window.scrollX
    scrollY = window.scrollY
    target.x += deltaX
    target.y += deltaY
    state.x += deltaX
    state.y += deltaY
  }

  window.addEventListener('scroll', handleScroll, { passive: true })
  document.addEventListener('scroll', handleScroll, { passive: true, capture: true })

  const setHoverState = (active) => {
    cursor.dataset.hover = String(active)
    ring.dataset.hover = String(active)
  }

  const setActiveState = (active) => {
    cursor.dataset.active = String(active)
    ring.dataset.active = String(active)
    gsapInstance.to([cursor, ring], {
      scale: active ? 0.85 : 1,
      duration: active ? 0.18 : 0.28,
      ease: active ? 'power2.out' : 'power3.out'
    })
  }

  bindPointerEvents({
    onMove: (pointer) => {
      target.x = pointer.x
      target.y = pointer.y
    },
    onDown: () => setActiveState(true),
    onUp: () => setActiveState(false),
    onEnterInteractive: (pointer) => {
      setHoverState(true)
      const el = pointer.interactiveEl
      if (el && el.dataset.magnetic !== 'false') {
        el.setAttribute('data-magnetic-active', 'true')
        applyMagnetic(el, pointer)
      }
    },
    onLeaveInteractive: (pointer) => {
      setHoverState(false)
      const el = pointer.interactiveEl
      if (el && el.dataset.magnetic !== 'false') {
        el.removeAttribute('data-magnetic-active')
        releaseMagnetic(el)
      }
    }
  })

  window.addEventListener('resize', () => {
    target.x = Math.min(Math.max(target.x, 0), window.innerWidth)
    target.y = Math.min(Math.max(target.y, 0), window.innerHeight)
  })
}

