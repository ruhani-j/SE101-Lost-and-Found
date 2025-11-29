/**
 * Cuberto-Style Cursor Follower
 * Sprint 4: Issue #46 - Professional Cursor System
 * 
 * A small black dot follows the cursor smoothly
 * Expands into a circle with text on interactive elements
 */

let followerElement = null;
let textElement = null;
let mouseX = 0;
let mouseY = 0;
let followerX = 0;
let followerY = 0;
let isHovering = false;
let isScrolling = false;
let animationFrameId = null;
let isInitialized = false;
let lastUpdateTime = Date.now();
let lastScrollX = typeof window !== 'undefined' ? window.scrollX : 0;
let lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0;

// Tuning knobs - adjust responsiveness
const BASE_EASE = 0.45;   // Normal movement (higher = closer to mouse)
const SCROLL_EASE = 1.0;  // During scroll (immediate snap)
const SCROLL_RESET_DELAY = 150; // ms after scroll stops to return to smooth mode

const clampToViewport = () => {
  if (typeof window === 'undefined') return;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  mouseX = Math.max(0, Math.min(vw, mouseX));
  mouseY = Math.max(0, Math.min(vh, mouseY));
};

// Helper to update DOM position immediately
const updateFollowerDOM = () => {
  if (!followerElement || !document.body.contains(followerElement)) {
    return;
  }

  followerElement.style.left = `${followerX}px`;
  followerElement.style.top = `${followerY}px`;
  followerElement.style.transform = 'translate(-50%, -50%)';
  followerElement.style.position = 'fixed';
  followerElement.style.zIndex = '2147483647';
  followerElement.style.opacity = '1';
  followerElement.style.visibility = 'visible';
  followerElement.style.display = 'block';
  followerElement.style.pointerEvents = 'none';
};

// Initialize Cursor Follower
export const initCustomCursor = () => {
  // Prevent double initialization
  if (isInitialized) {
    console.log('Cursor already initialized');
    return;
  }

  // Check if device supports hover (skip for touch devices)
  const hasHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!hasHover) {
    console.log('Touch device detected - skipping custom cursor');
    return;
  }

  console.log('Initializing custom cursor...');

  // Clean up existing follower
  cleanupCustomCursor();

  // Create follower element
  followerElement = document.createElement('div');
  followerElement.className = 'cursor-follower';
  
  // Create text element inside follower
  textElement = document.createElement('div');
  textElement.className = 'cursor-follower-text';
  textElement.textContent = '';
  followerElement.appendChild(textElement);
  
  // Initialize position at center of screen BEFORE appending
  mouseX = window.innerWidth / 2;
  mouseY = window.innerHeight / 2;
  followerX = mouseX;
  followerY = mouseY;

  // Set initial position and style IMMEDIATELY
  followerElement.style.cssText = `
    position: fixed !important;
    left: ${followerX}px !important;
    top: ${followerY}px !important;
    transform: translate(-50%, -50%) !important;
    pointer-events: none !important;
    z-index: 2147483647 !important;
    opacity: 1 !important;
    visibility: visible !important;
    display: block !important;
  `;
  
  // Append to body AFTER setting position
  document.body.appendChild(followerElement);
  
  console.log(`Cursor initialized at position: ${followerX}, ${followerY}`);

  // Track mouse position
  document.addEventListener('mousemove', handleMouseMove, { passive: true });
  document.addEventListener('pointermove', handlePointerMove, { passive: true });
  document.addEventListener('mousedown', handleMouseDown, { passive: true });
  document.addEventListener('mouseup', handleMouseUp, { passive: true });

  // Handle hover states
  document.addEventListener('mouseover', handleMouseOver, { passive: true });
  document.addEventListener('mouseout', handleMouseOut, { passive: true });

  // Ensure cursor stays in DOM
  const observer = new MutationObserver(() => {
    if (followerElement && !document.body.contains(followerElement)) {
      console.warn('Cursor removed from DOM - re-appending');
      document.body.appendChild(followerElement);
    }
  });
  observer.observe(document.body, { childList: true, subtree: false });

  // Start animation loop
  startAnimationLoop();
  
  isInitialized = true;
  console.log('Custom cursor initialized successfully!');
};

// Mouse move - Track position (smooth following like Cuberto)
const handleMouseMove = (e) => {
  updateMousePosition(e);
};

// Pointer move (covers browsers that prefer Pointer Events)
const handlePointerMove = (e) => {
  updateMousePosition(e);
};

const updateMousePosition = (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  clampToViewport();

  // Debugging: Log first few pointer moves
  if (!updateMousePosition.logged) {
    console.log(`Pointer moved to: ${mouseX}, ${mouseY}`);
    updateMousePosition.callCount = (updateMousePosition.callCount || 0) + 1;
    if (updateMousePosition.callCount >= 3) {
      updateMousePosition.logged = true;
      console.log('Pointer tracking working correctly ✓');
    }
  }
};

// Smooth animation loop - Cuberto style with easing
const startAnimationLoop = () => {
  const animate = () => {
    // Calculate distance to target
    const dx = mouseX - followerX;
    const dy = mouseY - followerY;
    
    // Smooth easing (like Cuberto)
    // Use faster easing during scroll for instant sync
    const ease = isScrolling ? SCROLL_EASE : BASE_EASE;
    
    // Update follower position with easing
    followerX += dx * ease;
    followerY += dy * ease;

    // Update DOM element
    if (followerElement && document.body.contains(followerElement)) {
      updateFollowerDOM();
    } else if (followerElement) {
      // Reattach if removed from DOM
      try {
        console.warn('Cursor lost from DOM - reattaching');
        document.body.appendChild(followerElement);
        // Reset position after reattaching
        updateFollowerDOM();
      } catch (e) {
        console.error('Failed to reattach cursor:', e);
      }
    }

    // Continue animation loop
    animationFrameId = requestAnimationFrame(animate);
  };

  // Start the loop immediately
  console.log('Starting cursor animation loop');
  animate();
};

// Mouse down - Click animation
const handleMouseDown = () => {
  if (followerElement) {
    followerElement.classList.add('clicking');
  }
};

// Mouse up - Remove click animation
const handleMouseUp = () => {
  if (followerElement) {
    setTimeout(() => {
      followerElement.classList.remove('clicking');
    }, 300);
  }
};

// Mouse over - Detect interactive elements (SIMPLIFIED & RELIABLE)
const handleMouseOver = (e) => {
  if (!followerElement || !textElement) return;

  const target = e.target;
  const tagName = target.tagName.toLowerCase();
  
  // Clear all hover states first (prevent glitches)
  followerElement.classList.remove('hover', 'hover-link', 'hover-button', 'hover-input');
  textElement.textContent = '';
  isHovering = false;

  // Check if element is interactive (simplified logic)
  if (tagName === 'a') {
    followerElement.classList.add('hover', 'hover-link');
    textElement.textContent = 'View';
    isHovering = true;
  } else if (tagName === 'button') {
    followerElement.classList.add('hover', 'hover-button');
    textElement.textContent = 'Click';
    isHovering = true;
  } else if (tagName === 'input' || tagName === 'textarea') {
    followerElement.classList.add('hover', 'hover-input');
    textElement.textContent = 'Type';
    isHovering = true;
  }
};

// Mouse out - Reset to dot (SIMPLIFIED)
const handleMouseOut = (e) => {
  if (!followerElement || !textElement) return;

  // Always reset when leaving an element
  followerElement.classList.remove('hover', 'hover-link', 'hover-button', 'hover-input');
  textElement.textContent = '';
  isHovering = false;
};

// Public API - Set loading state (optional)
export const setCursorLoading = (loading) => {
  if (!followerElement || !textElement) return;

  if (loading) {
    followerElement.classList.add('hover');
    textElement.textContent = 'Loading...';
  } else {
    if (!isHovering) {
      followerElement.classList.remove('hover');
      textElement.textContent = '';
    }
  }
};

// Public API - Set custom text
export const setCursorText = (text) => {
  if (!textElement) return;
  textElement.textContent = text;
};

// Public API - Hide cursor
export const hideCursor = () => {
  if (followerElement) {
    followerElement.style.opacity = '0';
  }
};

// Public API - Show cursor
export const showCursor = () => {
  if (followerElement) {
    followerElement.style.opacity = '1';
  }
};

// Cleanup
export const cleanupCustomCursor = () => {
  // Cancel animation loop
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  // Remove event listeners
  document.removeEventListener('mousemove', handleMouseMove);
  document.removeEventListener('pointermove', handlePointerMove);
  document.removeEventListener('mousedown', handleMouseDown);
  document.removeEventListener('mouseup', handleMouseUp);
  document.removeEventListener('mouseover', handleMouseOver);
  document.removeEventListener('mouseout', handleMouseOut);

  // Remove element from DOM
  if (followerElement && followerElement.parentNode) {
    followerElement.remove();
  }

  // Reset all variables
  followerElement = null;
  textElement = null;
  isInitialized = false;
  isHovering = false;
};

// Auto-initialize
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCustomCursor);
  } else {
    initCustomCursor();
  }

  // Handle visibility changes
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !followerElement) {
      initCustomCursor();
    }
  });

  // Handle page focus
  window.addEventListener('focus', () => {
    if (!followerElement) {
      initCustomCursor();
    }
  });

  // Persistent visibility checker - Run every 2 seconds
  setInterval(() => {
    // Check if follower exists but is not in DOM
    if (isInitialized && (!followerElement || !document.body.contains(followerElement))) {
      console.warn('Cursor follower lost - reinitializing...');
      isInitialized = false;
      initCustomCursor();
    }
    
    // Ensure cursor is always visible
    if (followerElement) {
      if (followerElement.style.opacity !== '1') {
        followerElement.style.opacity = '1';
      }
      if (followerElement.style.visibility !== 'visible') {
        followerElement.style.visibility = 'visible';
      }
      if (followerElement.style.display === 'none') {
        followerElement.style.display = 'block';
      }
    }
  }, 2000);

  // Prevent drift during scroll - force immediate DOM update
  let scrollTimeout;
  const handleScroll = () => {
    isScrolling = true;
    
    const deltaX = window.scrollX - lastScrollX;
    const deltaY = window.scrollY - lastScrollY;
    lastScrollX = window.scrollX;
    lastScrollY = window.scrollY;
    
    // Shift virtual mouse position so cursor appears to move with scroll
    if (deltaX !== 0 || deltaY !== 0) {
      mouseX += deltaX;
      mouseY += deltaY;
      followerX += deltaX;
      followerY += deltaY;
      clampToViewport();
    }
    
    // Force follower to current mouse position instantly
    followerX = mouseX;
    followerY = mouseY;
    
    // Immediately update DOM (don't wait for animation frame)
    updateFollowerDOM();
    
    // Reset scrolling flag after scroll stops
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      isScrolling = false;
    }, SCROLL_RESET_DELAY);
  };
  
  // Listen to scroll events at multiple levels to catch nested scroll areas
  window.addEventListener('scroll', handleScroll, { passive: true });
  document.addEventListener('scroll', handleScroll, { passive: true, capture: true });
  window.addEventListener('wheel', handleScroll, { passive: true });
}
