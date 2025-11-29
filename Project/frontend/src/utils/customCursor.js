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
let animationFrameId = null;
let isInitialized = false;
let lastUpdateTime = Date.now();

// Initialize Cursor Follower
export const initCustomCursor = () => {
  // Prevent double initialization
  if (isInitialized) {
    return;
  }

  // Check if device supports hover (skip for touch devices)
  const hasHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!hasHover) {
    return;
  }

  // Clean up existing follower
  cleanupCustomCursor();

  // Create follower element
  followerElement = document.createElement('div');
  followerElement.className = 'cursor-follower';
  followerElement.style.cssText = `
    position: fixed;
    pointer-events: none;
    z-index: 999999;
    opacity: 1;
    visibility: visible;
  `;
  
  // Create text element inside follower
  textElement = document.createElement('div');
  textElement.className = 'cursor-follower-text';
  textElement.textContent = '';
  followerElement.appendChild(textElement);
  
  // Append to body and ensure it stays
  document.body.appendChild(followerElement);
  
  // Initialize position at center of screen
  mouseX = window.innerWidth / 2;
  mouseY = window.innerHeight / 2;
  followerX = mouseX;
  followerY = mouseY;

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
      document.body.appendChild(followerElement);
    }
  });
  observer.observe(document.body, { childList: true, subtree: false });

  // Start animation loop
  startAnimationLoop();
  
  isInitialized = true;
};

// Mouse move - Track position and update IMMEDIATELY (no lag)
const handleMouseMove = (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  
  // Update follower position instantly for perfect tracking
  followerX = mouseX;
  followerY = mouseY;
  
  // Immediately apply position (no waiting for animation frame)
  if (followerElement && document.body.contains(followerElement)) {
    followerElement.style.left = `${mouseX}px`;
    followerElement.style.top = `${mouseY}px`;
    followerElement.style.transform = 'translate(-50%, -50%)';
  }
};

// Animation loop - Keep cursor visible and synced
const startAnimationLoop = () => {
  const animate = () => {
    // Position is now updated instantly in handleMouseMove
    // This loop just ensures visibility and DOM presence
    
    if (followerElement && document.body.contains(followerElement)) {
      // Force visibility on every frame (safety check)
      followerElement.style.position = 'fixed';
      followerElement.style.zIndex = '2147483647';
      followerElement.style.opacity = '1';
      followerElement.style.visibility = 'visible';
      followerElement.style.display = 'block';
      followerElement.style.pointerEvents = 'none';
      
      // Ensure position is set (backup in case mousemove didn't fire)
      if (!followerElement.style.left || !followerElement.style.top) {
        followerElement.style.left = `${followerX}px`;
        followerElement.style.top = `${followerY}px`;
        followerElement.style.transform = 'translate(-50%, -50%)';
      }
    } else if (followerElement) {
      // Reattach if removed from DOM
      try {
        document.body.appendChild(followerElement);
      } catch (e) {
        console.warn('Failed to reattach cursor:', e);
      }
    }

    // Continue animation loop
    animationFrameId = requestAnimationFrame(animate);
  };

  // Start the loop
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

  // Force cursor update on scroll - Keep dot with cursor during page scroll
  window.addEventListener('scroll', () => {
    if (followerElement && document.body.contains(followerElement)) {
      // Immediately update position during scroll
      followerElement.style.left = `${mouseX}px`;
      followerElement.style.top = `${mouseY}px`;
      followerElement.style.transform = 'translate(-50%, -50%)';
      followerElement.style.opacity = '1';
      followerElement.style.visibility = 'visible';
    }
  }, { passive: true });

  // Also force update on mouse wheel (for smooth scrolling)
  window.addEventListener('wheel', () => {
    if (followerElement && document.body.contains(followerElement)) {
      followerElement.style.left = `${mouseX}px`;
      followerElement.style.top = `${mouseY}px`;
      followerElement.style.transform = 'translate(-50%, -50%)';
    }
  }, { passive: true });
}
