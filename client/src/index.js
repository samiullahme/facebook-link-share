import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { setupTokenRefresh } from './services/authAPI';

// Import global styles
import './index.css';

// Performance monitoring
if (process.env.NODE_ENV === 'production') {
  // Initialize performance monitoring
  if ('performance' in window && 'PerformanceObserver' in window) {
    try {
      // Monitor Core Web Vitals
      const observer = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.entryType === 'largest-contentful-paint') {
            console.log('LCP:', entry.startTime);
          }
          if (entry.entryType === 'first-input') {
            console.log('FID:', entry.processingStart - entry.startTime);
          }
          if (entry.entryType === 'layout-shift') {
            if (!entry.hadRecentInput) {
              console.log('CLS:', entry.value);
            }
          }
        });
      });
      
      observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] });
    } catch (error) {
      console.warn('Performance monitoring setup failed:', error);
    }
  }
}

// Error boundary for unhandled errors
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
  
  // Send error to monitoring service in production
  if (process.env.NODE_ENV === 'production') {
    // Example: Send to error tracking service
    // errorTrackingService.captureException(event.error);
  }
});

// Unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  
  // Send error to monitoring service in production
  if (process.env.NODE_ENV === 'production') {
    // Example: Send to error tracking service
    // errorTrackingService.captureException(event.reason);
  }
});

// Setup token refresh mechanism
setupTokenRefresh();

// Service Worker registration
if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
        
        // Check for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New content is available, show update notification
                if (window.confirm('New version available! Reload to update?')) {
                  window.location.reload();
                }
              }
            });
          }
        });
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

// Initialize app
const container = document.getElementById('root');
const root = createRoot(container);

// Render app with error boundary
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Web Vitals reporting
reportWebVitals((metric) => {
  // Log metrics in development
  if (process.env.NODE_ENV === 'development') {
    console.log('Web Vital:', metric);
  }
  
  // Send to analytics in production
  if (process.env.NODE_ENV === 'production') {
    // Example: Send to Google Analytics
    if (window.gtag) {
      window.gtag('event', metric.name, {
        event_category: 'Web Vitals',
        event_label: metric.id,
        value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
        non_interaction: true,
      });
    }
  }
});

// Development helpers
if (process.env.NODE_ENV === 'development') {
  // Add development tools to window for debugging
  window.__DEV_TOOLS__ = {
    // Add any development utilities here
    clearStorage: () => {
      localStorage.clear();
      sessionStorage.clear();
      console.log('Storage cleared');
    },
    getStorageSize: () => {
      let total = 0;
      for (const key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          total += localStorage[key].length + key.length;
        }
      }
      console.log(`LocalStorage size: ${(total / 1024).toFixed(2)} KB`);
      return total;
    },
  };
  
  // Log app initialization
  console.log('🚀 Facebook Link Share Platform initialized');
  console.log('Environment:', process.env.NODE_ENV);
  console.log('API URL:', process.env.REACT_APP_API_URL || 'http://localhost:5000/api');
}

// Accessibility testing in development
// Note: @axe-core/react can be added later for accessibility testing
if (process.env.NODE_ENV === 'development') {
  console.log('🔍 Accessibility testing tools can be added with @axe-core/react');
}

// Keyboard navigation improvements
document.addEventListener('keydown', (event) => {
  // Add custom keyboard shortcuts
  if (event.ctrlKey || event.metaKey) {
    switch (event.key) {
      case 'k':
        // Ctrl/Cmd + K for search (if implemented)
        event.preventDefault();
        // Trigger search modal
        break;
      case '/':
        // Ctrl/Cmd + / for help
        event.preventDefault();
        // Show help modal or navigate to help page
        break;
      default:
        break;
    }
  }
  
  // Escape key to close modals
  if (event.key === 'Escape') {
    // Dispatch custom event for components to listen to
    window.dispatchEvent(new CustomEvent('escape-pressed'));
  }
});

// Focus management for better accessibility
document.addEventListener('mousedown', () => {
  document.body.classList.add('using-mouse');
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    document.body.classList.remove('using-mouse');
  }
});

// Online/offline status handling
window.addEventListener('online', () => {
  console.log('Connection restored');
  // Dispatch custom event for components to handle
  window.dispatchEvent(new CustomEvent('connection-restored'));
});

window.addEventListener('offline', () => {
  console.log('Connection lost');
  // Dispatch custom event for components to handle
  window.dispatchEvent(new CustomEvent('connection-lost'));
});

// Prevent zoom on double tap (mobile)
let lastTouchEnd = 0;
document.addEventListener('touchend', (event) => {
  const now = new Date().getTime();
  if (now - lastTouchEnd <= 300) {
    event.preventDefault();
  }
  lastTouchEnd = now;
}, false);

// Handle app visibility changes
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    console.log('App hidden');
    // Pause non-essential operations
  } else {
    console.log('App visible');
    // Resume operations, check for updates
  }
});

export default App;