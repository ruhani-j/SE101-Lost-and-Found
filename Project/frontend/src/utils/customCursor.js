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

// Mouse move - Track position
const handleMouseMove = (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
};

// Smooth follow animation with easing - Enhanced for consistency
const startAnimationLoop = () => {
  const animate = () => {
    // Calculate time delta for frame-rate independent animation
    const currentTime = Date.now();
    const deltaTime = (currentTime - lastUpdateTime) / 16.67; // Normalize to 60fps
    lastUpdateTime = currentTime;

    // Smooth easing - follower catches up gradually
    const dx = mouseX - followerX;
    const dy = mouseY - followerY;
    
    // Easing factor - adjusted for frame-rate independence
    const ease = Math.min(0.15 * deltaTime, 1); // Cap at 1 to prevent overshooting
    
    followerX += dx * ease;
    followerY += dy * ease;

    // Update position if element exists
    if (followerElement && document.body.contains(followerElement)) {
      // Use CSS transform for best performance
      followerElement.style.transform = `translate(${followerX}px, ${followerY}px)`;
      
      // Ensure visibility
      if (followerElement.style.opacity !== '1') {
        followerElement.style.opacity = '1';
        followerElement.style.visibility = 'visible';
      }
    } else if (followerElement) {
      // Reattach if removed from DOM
      document.body.appendChild(followerElement);
    }

    // Continue animation loop
    animationFrameId = requestAnimationFrame(animate);
  };

  // Start the loop
  lastUpdateTime = Date.now();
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

// Mouse over - Detect interactive elements
const handleMouseOver = (e) => {
  if (!followerElement || !textElement) return;

  const target = e.target;
  
  // Check if element is interactive
  const tagName = target.tagName.toLowerCase();
  const isLink = tagName === 'a' || target.closest('a');
  const isButton = tagName === 'button' || target.closest('button');
  const isInput = tagName === 'input' || tagName === 'textarea' || tagName === 'select';
  const hasClickHandler = target.onclick || target.getAttribute('onclick');
  const isClickable = target.classList.contains('clickable') || 
                      target.closest('.clickable') ||
                      window.getComputedStyle(target).cursor === 'pointer';

  if (isLink) {
    followerElement.classList.add('hover', 'hover-link');
    textElement.textContent = 'View';
    isHovering = true;
  } else if (isButton) {
    followerElement.classList.add('hover', 'hover-button');
    const buttonText = target.textContent || target.getAttribute('aria-label');
    if (buttonText && buttonText.toLowerCase().includes('submit')) {
      textElement.textContent = 'Submit';
    } else if (buttonText && buttonText.toLowerCase().includes('login')) {
      textElement.textContent = 'Login';
    } else if (buttonText && buttonText.toLowerCase().includes('sign')) {
      textElement.textContent = 'Sign Up';
    } else {
      textElement.textContent = 'Click';
    }
    isHovering = true;
  } else if (isInput) {
    followerElement.classList.add('hover', 'hover-input');
    textElement.textContent = 'Type';
    isHovering = true;
  } else if (hasClickHandler || isClickable) {
    followerElement.classList.add('hover');
    textElement.textContent = 'Click';
    isHovering = true;
  }
};

// Mouse out - Reset to dot
const handleMouseOut = (e) => {
  if (!followerElement || !textElement) return;

  const target = e.target;
  const relatedTarget = e.relatedTarget;

  // Check if we're actually leaving the interactive element
  const tagName = target.tagName.toLowerCase();
  const isInteractive = tagName === 'a' || tagName === 'button' || tagName === 'input' || 
                        tagName === 'textarea' || tagName === 'select' ||
                        target.classList.contains('clickable');

  if (isInteractive) {
    // Check if we're not entering a child element
    if (!relatedTarget || !target.contains(relatedTarget)) {
      followerElement.classList.remove('hover', 'hover-link', 'hover-button', 'hover-input');
      textElement.textContent = '';
      isHovering = false;
    }
  }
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

  // Check on scroll - cursor might get lost during page transitions
  let scrollTimeout;
  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      if (followerElement && document.body.contains(followerElement)) {
        followerElement.style.opacity = '1';
        followerElement.style.visibility = 'visible';
      }
    }, 100);
  }, { passive: true });
}
