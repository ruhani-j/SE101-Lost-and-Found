/**
 * Custom Techy Cursor System - JavaScript Controller
 * Sprint 4: Issue #46 - Enhanced UI
 * 
 * Handles cursor state changes and trail effects
 */

let cursorElement = null;
let cursorX = 0;
let cursorY = 0;
let currentState = 'default';
let isLoading = false;
let trailTimeout = null;

// Initialize Custom Cursor
export const initCustomCursor = () => {
  // Check if device supports hover (skip for touch devices)
  const hasHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!hasHover) {
    return; // Exit early for touch devices
  }

  // Remove existing cursor if any
  if (cursorElement) {
    cursorElement.remove();
  }

  // Create cursor element
  cursorElement = document.createElement('div');
  cursorElement.className = 'custom-cursor';
  cursorElement.style.opacity = '1';
  cursorElement.style.visibility = 'visible';
  document.body.appendChild(cursorElement);

  // Track mouse movement with high priority
  document.addEventListener('mousemove', handleMouseMove, { passive: true });
  document.addEventListener('mousedown', handleMouseDown, { passive: true });
  document.addEventListener('mouseup', handleMouseUp, { passive: true });

  // Handle hover states
  document.addEventListener('mouseover', handleMouseOver, { passive: true });
  document.addEventListener('mouseout', handleMouseOut, { passive: true });

  // Handle text selection
  document.addEventListener('selectstart', handleTextSelect, { passive: true });

  // Ensure cursor is always visible
  document.addEventListener('mouseenter', () => {
    if (cursorElement) {
      cursorElement.style.opacity = '1';
      cursorElement.style.visibility = 'visible';
    }
  }, { passive: true });

  // Initial position at center
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;
  updateCursorPosition(centerX, centerY);
};

// Update cursor position INSTANTLY (no delay)
const updateCursorPosition = (x, y) => {
  if (!cursorElement) return;

  cursorX = x;
  cursorY = y;

  // Direct update for instant tracking (no RAF delay)
  cursorElement.style.transform = `translate(${x}px, ${y}px)`;
};

// Mouse move handler with reduced trail effect
const handleMouseMove = (e) => {
  updateCursorPosition(e.clientX, e.clientY);

  // Create trail effect (heavily throttled for performance)
  if (!trailTimeout) {
    createTrailDot(e.clientX, e.clientY);
    trailTimeout = setTimeout(() => {
      trailTimeout = null;
    }, 100); // Increased to 100ms for less trail spam
  }
};

// Create cursor trail dots
const createTrailDot = (x, y) => {
  const trail = document.createElement('div');
  trail.className = 'custom-cursor-trail';
  trail.style.left = `${x}px`;
  trail.style.top = `${y}px`;
  document.body.appendChild(trail);

  // Remove after animation
  setTimeout(() => {
    trail.remove();
  }, 800);
};

// Mouse down - Click state
const handleMouseDown = () => {
  if (cursorElement) {
    cursorElement.classList.add('click');
    setTimeout(() => {
      if (cursorElement) {
        cursorElement.classList.remove('click');
      }
    }, 300);
  }
};

// Mouse up - Reset state
const handleMouseUp = () => {
  if (cursorElement) {
    cursorElement.classList.remove('click');
  }
};

// Mouse over - Hover state for interactive elements
const handleMouseOver = (e) => {
  if (!cursorElement) return;

  const target = e.target;
  const isInteractive = (
    target.tagName === 'A' ||
    target.tagName === 'BUTTON' ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.classList.contains('clickable') ||
    target.closest('a') ||
    target.closest('button') ||
    target.style.cursor === 'pointer' ||
    window.getComputedStyle(target).cursor === 'pointer'
  );

  if (isInteractive) {
    cursorElement.classList.add('hover');
    currentState = 'hover';
  }
};

// Mouse out - Reset hover state
const handleMouseOut = (e) => {
  if (!cursorElement) return;

  const target = e.target;
  const isInteractive = (
    target.tagName === 'A' ||
    target.tagName === 'BUTTON' ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.classList.contains('clickable') ||
    target.closest('a') ||
    target.closest('button')
  );

  if (isInteractive && currentState === 'hover') {
    cursorElement.classList.remove('hover');
    currentState = 'default';
  }
};

// Text selection state
const handleTextSelect = () => {
  if (!cursorElement) return;

  cursorElement.classList.add('text');
  setTimeout(() => {
    if (cursorElement) {
      cursorElement.classList.remove('text');
    }
  }, 1000);
};

// Public API - Set loading state
export const setCursorLoading = (loading) => {
  if (!cursorElement) return;

  isLoading = loading;
  if (loading) {
    cursorElement.classList.add('loading');
  } else {
    cursorElement.classList.remove('loading');
  }
};

// Public API - Temporarily disable cursor
export const hideCursor = () => {
  if (cursorElement) {
    cursorElement.style.opacity = '0';
  }
};

// Public API - Re-enable cursor
export const showCursor = () => {
  if (cursorElement) {
    cursorElement.style.opacity = '1';
  }
};

// Cleanup
export const cleanupCustomCursor = () => {
  document.removeEventListener('mousemove', handleMouseMove);
  document.removeEventListener('mousedown', handleMouseDown);
  document.removeEventListener('mouseup', handleMouseUp);
  document.removeEventListener('mouseover', handleMouseOver);
  document.removeEventListener('mouseout', handleMouseOut);
  document.removeEventListener('selectstart', handleTextSelect);

  if (cursorElement) {
    cursorElement.remove();
    cursorElement = null;
  }
};

// Auto-initialize on import (can be disabled if needed)
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCustomCursor);
  } else {
    // DOM already loaded
    initCustomCursor();
  }

  // Re-initialize on route changes (React Router)
  let lastPath = window.location.pathname;
  setInterval(() => {
    if (window.location.pathname !== lastPath) {
      lastPath = window.location.pathname;
      // Ensure cursor still exists after navigation
      if (!document.body.contains(cursorElement)) {
        initCustomCursor();
      }
    }
  }, 500);

  // Visibility change handling
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && cursorElement) {
      cursorElement.style.opacity = '1';
      cursorElement.style.visibility = 'visible';
    }
  });

  // Window focus handling
  window.addEventListener('focus', () => {
    if (cursorElement) {
      cursorElement.style.opacity = '1';
      cursorElement.style.visibility = 'visible';
    }
  });
}

