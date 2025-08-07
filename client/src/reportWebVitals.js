/**
 * Web Vitals Reporting for Facebook Link Share Platform
 * 
 * This module handles the collection and reporting of Core Web Vitals
 * and other performance metrics to help monitor and optimize the
 * application's user experience.
 */

// Core Web Vitals metrics we want to track
const SUPPORTED_METRICS = [
  'CLS',  // Cumulative Layout Shift
  'FID',  // First Input Delay
  'FCP',  // First Contentful Paint
  'LCP',  // Largest Contentful Paint
  'TTFB', // Time to First Byte
  'INP'   // Interaction to Next Paint (new metric)
];

/**
 * Reports web vitals to analytics services
 * @param {Function} onPerfEntry - Callback function to handle performance entries
 */
const reportWebVitals = (onPerfEntry) => {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    // Dynamic import to reduce bundle size
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      // Cumulative Layout Shift
      getCLS((metric) => {
        enhanceMetric(metric);
        onPerfEntry(metric);
        sendToAnalytics(metric);
      });

      // First Input Delay
      getFID((metric) => {
        enhanceMetric(metric);
        onPerfEntry(metric);
        sendToAnalytics(metric);
      });

      // First Contentful Paint
      getFCP((metric) => {
        enhanceMetric(metric);
        onPerfEntry(metric);
        sendToAnalytics(metric);
      });

      // Largest Contentful Paint
      getLCP((metric) => {
        enhanceMetric(metric);
        onPerfEntry(metric);
        sendToAnalytics(metric);
      });

      // Time to First Byte
      getTTFB((metric) => {
        enhanceMetric(metric);
        onPerfEntry(metric);
        sendToAnalytics(metric);
      });

      // Try to get INP if available (newer metric)
      if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
        try {
          const observer = new PerformanceObserver((list) => {
            list.getEntries().forEach((entry) => {
              if (entry.entryType === 'event') {
                const metric = {
                  name: 'INP',
                  value: entry.processingStart - entry.startTime,
                  id: generateId(),
                  delta: entry.processingStart - entry.startTime,
                  entries: [entry]
                };
                enhanceMetric(metric);
                onPerfEntry(metric);
                sendToAnalytics(metric);
              }
            });
          });
          observer.observe({ entryTypes: ['event'] });
        } catch (error) {
          console.warn('INP measurement not supported:', error);
        }
      }
    }).catch((error) => {
      console.warn('Web Vitals library failed to load:', error);
    });
  }
};

/**
 * Enhances metric with additional context and metadata
 * @param {Object} metric - The web vital metric object
 */
const enhanceMetric = (metric) => {
  // Add timestamp
  metric.timestamp = Date.now();
  
  // Add page information
  metric.page = {
    url: window.location.href,
    pathname: window.location.pathname,
    search: window.location.search,
    referrer: document.referrer
  };
  
  // Add user agent information
  metric.userAgent = {
    browser: getBrowserInfo(),
    device: getDeviceInfo(),
    connection: getConnectionInfo()
  };
  
  // Add performance context
  metric.context = {
    isVisible: !document.hidden,
    loadTime: performance.now(),
    memoryUsage: getMemoryUsage(),
    timing: getNavigationTiming()
  };
  
  // Categorize metric performance
  metric.rating = getRating(metric.name, metric.value);
  
  // Add session information
  metric.session = {
    id: getSessionId(),
    isFirstVisit: isFirstVisit(),
    pageViews: getPageViews()
  };
};

/**
 * Sends metrics to various analytics services
 * @param {Object} metric - The enhanced metric object
 */
const sendToAnalytics = (metric) => {
  // Send to Google Analytics if available
  if (typeof window.gtag === 'function') {
    window.gtag('event', metric.name, {
      event_category: 'Web Vitals',
      event_label: metric.id,
      value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
      custom_map: {
        metric_rating: metric.rating,
        page_pathname: metric.page.pathname
      },
      non_interaction: true
    });
  }
  
  // Send to Facebook Pixel if available
  if (typeof window.fbq === 'function') {
    window.fbq('trackCustom', 'WebVital', {
      metric_name: metric.name,
      metric_value: metric.value,
      metric_rating: metric.rating,
      page_url: metric.page.url
    });
  }
  
  // Send to custom analytics endpoint
  if (process.env.NODE_ENV === 'production') {
    sendToCustomAnalytics(metric);
  }
  
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.group(`🔍 Web Vital: ${metric.name}`);
    console.log('Value:', metric.value);
    console.log('Rating:', metric.rating);
    console.log('Page:', metric.page.pathname);
    console.log('Full metric:', metric);
    console.groupEnd();
  }
};

/**
 * Sends metrics to custom analytics endpoint
 * @param {Object} metric - The metric to send
 */
const sendToCustomAnalytics = async (metric) => {
  try {
    const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
    
    await fetch(`${apiUrl}/analytics/web-vitals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        metric: metric.name,
        value: metric.value,
        rating: metric.rating,
        page: metric.page.pathname,
        userAgent: metric.userAgent,
        context: metric.context,
        session: metric.session,
        timestamp: metric.timestamp
      })
    });
  } catch (error) {
    console.warn('Failed to send web vital to custom analytics:', error);
  }
};

/**
 * Gets browser information
 * @returns {Object} Browser info object
 */
const getBrowserInfo = () => {
  const ua = navigator.userAgent;
  const browser = {
    name: 'Unknown',
    version: 'Unknown'
  };
  
  if (ua.includes('Chrome')) {
    browser.name = 'Chrome';
    const match = ua.match(/Chrome\/(\d+)/);
    browser.version = match ? match[1] : 'Unknown';
  } else if (ua.includes('Firefox')) {
    browser.name = 'Firefox';
    const match = ua.match(/Firefox\/(\d+)/);
    browser.version = match ? match[1] : 'Unknown';
  } else if (ua.includes('Safari') && !ua.includes('Chrome')) {
    browser.name = 'Safari';
    const match = ua.match(/Version\/(\d+)/);
    browser.version = match ? match[1] : 'Unknown';
  } else if (ua.includes('Edge')) {
    browser.name = 'Edge';
    const match = ua.match(/Edge\/(\d+)/);
    browser.version = match ? match[1] : 'Unknown';
  }
  
  return browser;
};

/**
 * Gets device information
 * @returns {Object} Device info object
 */
const getDeviceInfo = () => {
  return {
    type: /Mobi|Android/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
    screen: {
      width: window.screen.width,
      height: window.screen.height,
      pixelRatio: window.devicePixelRatio || 1
    },
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight
    }
  };
};

/**
 * Gets connection information
 * @returns {Object} Connection info object
 */
const getConnectionInfo = () => {
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  
  if (connection) {
    return {
      effectiveType: connection.effectiveType,
      downlink: connection.downlink,
      rtt: connection.rtt,
      saveData: connection.saveData
    };
  }
  
  return {
    effectiveType: 'unknown',
    downlink: null,
    rtt: null,
    saveData: false
  };
};

/**
 * Gets memory usage information
 * @returns {Object} Memory usage object
 */
const getMemoryUsage = () => {
  if (performance.memory) {
    return {
      usedJSHeapSize: performance.memory.usedJSHeapSize,
      totalJSHeapSize: performance.memory.totalJSHeapSize,
      jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
    };
  }
  
  return null;
};

/**
 * Gets navigation timing information
 * @returns {Object} Navigation timing object
 */
const getNavigationTiming = () => {
  const timing = performance.timing;
  
  return {
    domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
    loadComplete: timing.loadEventEnd - timing.navigationStart,
    domInteractive: timing.domInteractive - timing.navigationStart,
    firstByte: timing.responseStart - timing.navigationStart
  };
};

/**
 * Rates the metric performance
 * @param {string} name - Metric name
 * @param {number} value - Metric value
 * @returns {string} Rating (good, needs-improvement, poor)
 */
const getRating = (name, value) => {
  const thresholds = {
    CLS: [0.1, 0.25],
    FID: [100, 300],
    FCP: [1800, 3000],
    LCP: [2500, 4000],
    TTFB: [800, 1800],
    INP: [200, 500]
  };
  
  const threshold = thresholds[name];
  if (!threshold) return 'unknown';
  
  if (value <= threshold[0]) return 'good';
  if (value <= threshold[1]) return 'needs-improvement';
  return 'poor';
};

/**
 * Generates a unique ID for the metric
 * @returns {string} Unique ID
 */
const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Gets or creates a session ID
 * @returns {string} Session ID
 */
const getSessionId = () => {
  let sessionId = sessionStorage.getItem('webvitals_session_id');
  if (!sessionId) {
    sessionId = generateId();
    sessionStorage.setItem('webvitals_session_id', sessionId);
  }
  return sessionId;
};

/**
 * Checks if this is the user's first visit
 * @returns {boolean} True if first visit
 */
const isFirstVisit = () => {
  const hasVisited = localStorage.getItem('webvitals_has_visited');
  if (!hasVisited) {
    localStorage.setItem('webvitals_has_visited', 'true');
    return true;
  }
  return false;
};

/**
 * Gets the number of page views in this session
 * @returns {number} Page view count
 */
const getPageViews = () => {
  let pageViews = parseInt(sessionStorage.getItem('webvitals_page_views') || '0', 10);
  pageViews += 1;
  sessionStorage.setItem('webvitals_page_views', pageViews.toString());
  return pageViews;
};

/**
 * Custom performance observer for additional metrics
 */
const observeCustomMetrics = () => {
  if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
    try {
      // Observe long tasks
      const longTaskObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.duration > 50) {
            console.warn('Long task detected:', entry.duration + 'ms');
            
            // Send long task data to analytics
            if (process.env.NODE_ENV === 'production') {
              sendToCustomAnalytics({
                name: 'LongTask',
                value: entry.duration,
                timestamp: Date.now(),
                page: { pathname: window.location.pathname }
              });
            }
          }
        });
      });
      
      longTaskObserver.observe({ entryTypes: ['longtask'] });
      
      // Observe resource timing
      const resourceObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          // Track slow resources
          if (entry.duration > 1000) {
            console.warn('Slow resource:', entry.name, entry.duration + 'ms');
          }
        });
      });
      
      resourceObserver.observe({ entryTypes: ['resource'] });
      
    } catch (error) {
      console.warn('Custom performance observers failed:', error);
    }
  }
};

// Initialize custom metrics observation
if (typeof window !== 'undefined') {
  // Wait for page load to start observing
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', observeCustomMetrics);
  } else {
    observeCustomMetrics();
  }
}

export default reportWebVitals;
export {
  SUPPORTED_METRICS,
  enhanceMetric,
  sendToAnalytics,
  getBrowserInfo,
  getDeviceInfo,
  getConnectionInfo,
  getRating
};