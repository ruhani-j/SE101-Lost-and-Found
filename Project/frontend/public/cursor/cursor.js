/**
 * Professional Custom Cursor System
 * Smooth, performant, and visually appealing
 */

class CustomCursor {
  constructor() {
    this.cursor = null
    this.ring = null
    this.mouseX = window.innerWidth / 2
    this.mouseY = window.innerHeight / 2
    this.cursorX = this.mouseX
    this.cursorY = this.mouseY
    this.ringX = this.mouseX
    this.ringY = this.mouseY
    this.isHovering = false
    this.isActive = false
    this.trails = []
    this.maxTrails = 8
    this.trailInterval = null
    
    this.init()
  }

  init() {
    // Check if custom cursor should be disabled
    if (this.shouldDisable()) {
      document.documentElement.classList.add('cursor-disabled')
      return
    }

    // Create cursor elements
    this.createCursor()
    
    // Bind events
    this.bindEvents()
    
    // Start animation loop
    this.animate()
    
    // Start trail effect
    this.startTrailEffect()
    
    console.log('[Cursor] Custom cursor initialized')
  }

  shouldDisable() {
    // Disable on touch devices
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0)
    
    // Disable if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    
    return isTouchDevice || prefersReducedMotion
  }

  createCursor() {
    // Main cursor dot
    this.cursor = document.createElement('div')
    this.cursor.className = 'custom-cursor'
    document.body.appendChild(this.cursor)

    // Outer ring
    this.ring = document.createElement('div')
    this.ring.className = 'cursor-ring'
    document.body.appendChild(this.ring)

    // Set initial positions
    this.cursor.style.left = `${this.mouseX}px`
    this.cursor.style.top = `${this.mouseY}px`
    this.ring.style.left = `${this.mouseX}px`
    this.ring.style.top = `${this.mouseY}px`
  }

  bindEvents() {
    // Mouse move
    document.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX
      this.mouseY = e.clientY
    }, { passive: true })

    // Mouse down
    document.addEventListener('mousedown', () => {
      this.isActive = true
      this.cursor.classList.add('active')
      this.ring.classList.add('active')
    })

    // Mouse up
    document.addEventListener('mouseup', () => {
      this.isActive = false
      this.cursor.classList.remove('active')
      this.ring.classList.remove('active')
    })

    // Detect hoverable elements
    document.addEventListener('mouseover', (e) => {
      if (this.isInteractive(e.target)) {
        this.isHovering = true
        this.cursor.classList.add('hover')
        this.ring.classList.add('hover')
      }
    }, { passive: true })

    document.addEventListener('mouseout', (e) => {
      if (this.isInteractive(e.target)) {
        this.isHovering = false
        this.cursor.classList.remove('hover')
        this.ring.classList.remove('hover')
      }
    }, { passive: true })

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => {
      this.cursor.style.opacity = '0'
      this.ring.style.opacity = '0'
    })

    document.addEventListener('mouseenter', () => {
      this.cursor.style.opacity = '1'
      this.ring.style.opacity = '0.6'
    })

    // Handle text selection
    document.addEventListener('selectstart', () => {
      this.cursor.classList.add('text-select')
      this.ring.classList.add('text-select')
    })

    document.addEventListener('selectionchange', () => {
      const selection = window.getSelection()
      if (!selection || selection.toString().length === 0) {
        this.cursor.classList.remove('text-select')
        this.ring.classList.remove('text-select')
      }
    })
  }

  isInteractive(element) {
    if (!element) return false
    
    const interactiveElements = [
      'A', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 
      'LABEL', 'SUMMARY', 'VIDEO', 'AUDIO'
    ]
    
    return (
      interactiveElements.includes(element.tagName) ||
      element.onclick !== null ||
      element.classList.contains('clickable') ||
      element.getAttribute('role') === 'button' ||
      element.hasAttribute('data-cursor-hover') ||
      window.getComputedStyle(element).cursor === 'pointer'
    )
  }

  animate() {
    // Smooth easing for cursor (fast follow)
    const cursorEase = 0.2
    this.cursorX += (this.mouseX - this.cursorX) * cursorEase
    this.cursorY += (this.mouseY - this.cursorY) * cursorEase

    // Smooth easing for ring (slower follow for trailing effect)
    const ringEase = 0.1
    this.ringX += (this.mouseX - this.ringX) * ringEase
    this.ringY += (this.mouseY - this.ringY) * ringEase

    // Update positions
    if (this.cursor) {
      this.cursor.style.left = `${this.cursorX}px`
      this.cursor.style.top = `${this.cursorY}px`
    }

    if (this.ring) {
      this.ring.style.left = `${this.ringX}px`
      this.ring.style.top = `${this.ringY}px`
    }

    // Continue animation loop
    requestAnimationFrame(() => this.animate())
  }

  startTrailEffect() {
    let trailCounter = 0
    
    this.trailInterval = setInterval(() => {
      // Only create trails when moving and not hovering
      const distance = Math.hypot(
        this.mouseX - this.cursorX, 
        this.mouseY - this.cursorY
      )
      
      if (distance > 2 && !this.isHovering) {
        this.createTrail()
      }
      
      trailCounter++
    }, 50) // Create trail every 50ms
  }

  createTrail() {
    const trail = document.createElement('div')
    trail.className = 'cursor-trail'
    trail.style.left = `${this.cursorX}px`
    trail.style.top = `${this.cursorY}px`
    document.body.appendChild(trail)

    // Fade in
    setTimeout(() => {
      trail.style.opacity = '0.6'
      trail.style.transition = 'opacity 0.1s ease, transform 0.5s ease'
    }, 10)

    // Fade out and remove
    setTimeout(() => {
      trail.style.opacity = '0'
      trail.style.transform = 'translate(-50%, -50%) scale(0.5)'
    }, 100)

    setTimeout(() => {
      trail.remove()
    }, 600)

    // Limit number of trails
    this.trails.push(trail)
    if (this.trails.length > this.maxTrails) {
      const oldTrail = this.trails.shift()
      if (oldTrail && oldTrail.parentNode) {
        oldTrail.remove()
      }
    }
  }

  destroy() {
    if (this.cursor) this.cursor.remove()
    if (this.ring) this.ring.remove()
    if (this.trailInterval) clearInterval(this.trailInterval)
    this.trails.forEach(trail => trail.remove())
  }
}

// Initialize cursor when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.customCursor = new CustomCursor()
  })
} else {
  window.customCursor = new CustomCursor()
}

// Reinitialize on route changes (for SPAs)
let lastUrl = location.href
new MutationObserver(() => {
  const url = location.href
  if (url !== lastUrl) {
    lastUrl = url
    // Small delay to ensure new elements are rendered
    setTimeout(() => {
      if (window.customCursor && window.customCursor.cursor) {
        // Cursor still exists, just verify it's attached
        if (!document.body.contains(window.customCursor.cursor)) {
          window.customCursor.destroy()
          window.customCursor = new CustomCursor()
        }
      }
    }, 100)
  }
}).observe(document, { subtree: true, childList: true })

export default CustomCursor
