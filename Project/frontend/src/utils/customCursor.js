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

  // Create cursor element
  cursorElement = document.createElement('div');
  cursorElement.className = 'custom-cursor';
  document.body.appendChild(cursorElement);

  // Track mouse movement
  document.addEventListener('mousemove', handleMouseMove);
  document.addEventListener('mousedown', handleMouseDown);
  document.addEventListener('mouseup', handleMouseUp);

  // Handle hover states
  document.addEventListener('mouseover', handleMouseOver);
  document.addEventListener('mouseout', handleMouseOut);

  // Handle text selection
  document.addEventListener('selectstart', handleTextSelect);

  // Initial position
  updateCursorPosition(0, 0);
};

// Update cursor position with smooth animation
const updateCursorPosition = (x, y) => {
  if (!cursorElement) return;

  cursorX = x;
  cursorY = y;

  // Use transform for better performance
  requestAnimationFrame(() => {
    if (cursorElement) {
      cursorElement.style.transform = `translate(${x}px, ${y}px)`;
    }
  });
};

// Mouse move handler with trail effect
const handleMouseMove = (e) => {
  updateCursorPosition(e.clientX, e.clientY);

  // Create trail effect (throttled)
  if (!trailTimeout) {
    createTrailDot(e.clientX, e.clientY);
    trailTimeout = setTimeout(() => {
      trailTimeout = null;
    }, 50);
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
}

