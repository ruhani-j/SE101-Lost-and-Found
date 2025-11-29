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
  mouseX = e.clientX;
  mouseY = e.clientY;
  
  // Debugging: Log first few mouse moves
  if (!handleMouseMove.logged) {
    console.log(`Mouse moved to: ${mouseX}, ${mouseY}`);
    handleMouseMove.callCount = (handleMouseMove.callCount || 0) + 1;
    if (handleMouseMove.callCount >= 3) {
      handleMouseMove.logged = true;
      console.log('Mouse tracking working correctly ✓');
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
    const ease = isScrolling ? 1.0 : 0.15;
    
    // Update follower position with easing
    followerX += dx * ease;
    followerY += dy * ease;

    // Update DOM element
    if (followerElement && document.body.contains(followerElement)) {
      // Update position with smooth following
      followerElement.style.left = `${followerX}px`;
      followerElement.style.top = `${followerY}px`;
      followerElement.style.transform = 'translate(-50%, -50%)';
      
      // Ensure visibility and proper styling every frame
      followerElement.style.position = 'fixed';
      followerElement.style.zIndex = '2147483647';
      followerElement.style.opacity = '1';
      followerElement.style.visibility = 'visible';
      followerElement.style.display = 'block';
      followerElement.style.pointerEvents = 'none';
    } else if (followerElement) {
      // Reattach if removed from DOM
      try {
        console.warn('Cursor lost from DOM - reattaching');
        document.body.appendChild(followerElement);
        // Reset position after reattaching
        followerElement.style.left = `${followerX}px`;
        followerElement.style.top = `${followerY}px`;
        followerElement.style.transform = 'translate(-50%, -50%)';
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
  
  window.addEventListener('scroll', () => {
    isScrolling = true;
    
    // Force follower to current mouse position instantly
    followerX = mouseX;
    followerY = mouseY;
    
    // Immediately update DOM (don't wait for animation frame)
    if (followerElement && document.body.contains(followerElement)) {
      followerElement.style.left = `${followerX}px`;
      followerElement.style.top = `${followerY}px`;
      followerElement.style.transform = 'translate(-50%, -50%)';
      followerElement.style.visibility = 'visible';
      followerElement.style.opacity = '1';
    }
    
    // Reset scrolling flag after scroll stops
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      isScrolling = false;
    }, 150);
  }, { passive: true });

  // Same for wheel events (smooth scrolling)
  window.addEventListener('wheel', () => {
    isScrolling = true;
    
    followerX = mouseX;
    followerY = mouseY;
    
    // Immediate DOM update during wheel scroll
    if (followerElement && document.body.contains(followerElement)) {
      followerElement.style.left = `${followerX}px`;
      followerElement.style.top = `${followerY}px`;
      followerElement.style.transform = 'translate(-50%, -50%)';
      followerElement.style.visibility = 'visible';
      followerElement.style.opacity = '1';
    }
    
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      isScrolling = false;
    }, 150);
  }, { passive: true });
}
