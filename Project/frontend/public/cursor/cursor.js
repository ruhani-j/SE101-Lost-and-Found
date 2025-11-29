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
  const dot = document.createElement('div')
  dot.id = 'cursor-dot'

  const bubble = document.createElement('div')
  bubble.id = 'cursor-bubble'

  const bubbleText = document.createElement('span')
  bubbleText.id = 'cursor-bubble-text'
  bubble.appendChild(bubbleText)

  document.body.appendChild(dot)
  document.body.appendChild(bubble)

  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
  const state = { x: pointer.x, y: pointer.y, easing: 0.22 }

  const lerp = (start, end, amt) => start + (end - start) * amt

  gsapInstance.ticker.add(() => {
    state.x = lerp(state.x, pointer.x, state.easing)
    state.y = lerp(state.y, pointer.y, state.easing)
    dot.style.transform = `translate(${state.x}px, ${state.y}px)`
    bubble.style.transform = `translate(${state.x}px, ${state.y}px)`
  })

  const syncToPointer = () => {
    state.x = pointer.x
    state.y = pointer.y
    dot.style.transform = `translate(${state.x}px, ${state.y}px)`
    bubble.style.transform = `translate(${state.x}px, ${state.y}px)`
  }

  window.addEventListener('scroll', () => {
    syncToPointer()
  }, { passive: true })

  window.addEventListener('resize', () => {
    pointer.x = Math.min(Math.max(pointer.x, 0), window.innerWidth)
    pointer.y = Math.min(Math.max(pointer.y, 0), window.innerHeight)
    syncToPointer()
  })

  const showBubble = (text) => {
    bubble.dataset.hover = 'true'
    bubble.dataset.hint = text || 'explore'
    bubbleText.textContent = text || 'Explore'
    gsapInstance.to(bubble, { scale: 1.4, duration: 0.35, ease: 'power3.out', opacity: 1 })
  }

  const hideBubble = () => {
    bubble.dataset.hover = 'false'
    bubbleText.textContent = ''
    gsapInstance.to(bubble, { scale: 1, duration: 0.35, ease: 'power3.out', opacity: 0.25 })
  }

  const setActive = (isDown) => {
    gsapInstance.to([dot, bubble], {
      scale: isDown ? 0.82 : 1,
      duration: 0.2,
      ease: isDown ? 'power2.out' : 'power3.out'
    })
    dot.dataset.active = String(isDown)
    bubble.dataset.active = String(isDown)
  }

  const getHintText = (el) => {
    if (!el) return ''
    return (
      el.dataset.cursorText ||
      el.dataset.cursor ||
      el.getAttribute('aria-label') ||
      el.innerText?.trim().split('\n')[0] ||
      'Explore'
    )
  }

  bindPointerEvents({
    onMove: (pointerState) => {
      pointer.x = pointerState.x
      pointer.y = pointerState.y
    },
    onDown: () => setActive(true),
    onUp: () => setActive(false),
    onEnterInteractive: (pointerState) => {
      const el = pointerState.interactiveEl
      showBubble(getHintText(el))
      if (el && el.dataset.magnetic !== 'false') {
        el.setAttribute('data-magnetic-active', 'true')
        applyMagnetic(el, pointerState)
      }
    },
    onLeaveInteractive: (_, previousEl) => {
      hideBubble()
      if (previousEl && previousEl.dataset.magnetic !== 'false') {
        previousEl.removeAttribute('data-magnetic-active')
        releaseMagnetic(previousEl)
      }
    }
  })
}

