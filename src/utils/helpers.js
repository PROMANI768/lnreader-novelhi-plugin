/**
 * Helper utility functions for the NovelHi plugin
 */

/**
 * Sleep for specified milliseconds
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise} Promise that resolves after delay
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Sanitize filename for safe file operations
 * @param {string} filename - Original filename
 * @returns {string} Sanitized filename
 */
function sanitizeFilename(filename) {
  if (!filename) return 'untitled';
  
  return filename
    .replace(/[<>:"/\\|?*]/g, '') // Remove invalid characters
    .replace(/\s+/g, '_') // Replace spaces with underscores
    .replace(/[^\w\-_.]/g, '') // Keep only alphanumeric, hyphens, underscores, and dots
    .substring(0, 100) // Limit length
    .trim();
}

/**
 * Format chapter title for display
 * @param {string} title - Raw chapter title
 * @param {number} index - Chapter index
 * @returns {string} Formatted title
 */
function formatChapterTitle(title, index) {
  if (!title) return `Chapter ${index + 1}`;
  
  // Clean up common patterns
  const cleaned = title
    .replace(/^Chapter\s*\d+\s*:?\s*/i, '') // Remove "Chapter X:" prefix
    .replace(/^\d+\.\s*/, '') // Remove "1. " prefix
    .replace(/^\d+\s*-\s*/, '') // Remove "1 - " prefix
    .trim();
  
  return cleaned || `Chapter ${index + 1}`;
}

/**
 * Extract chapter number from title
 * @param {string} title - Chapter title
 * @returns {number|null} Chapter number or null
 */
function extractChapterNumber(title) {
  if (!title) return null;
  
  const patterns = [
    /chapter\s*(\d+)/i,
    /ch\s*(\d+)/i,
    /^\s*(\d+)[.\-\s]/,
    /^\s*(\d+)$/
  ];
  
  for (const pattern of patterns) {
    const match = title.match(pattern);
    if (match) {
      return parseInt(match[1], 10);
    }
  }
  
  return null;
}

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {boolean} True if valid URL
 */
function isValidUrl(url) {
  if (!url || typeof url !== 'string') return false;
  
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Clean and format text content
 * @param {string} text - Raw text
 * @returns {string} Cleaned text
 */
function cleanText(text) {
  if (!text || typeof text !== 'string') return '';
  
  return text
    .replace(/\r\n/g, '\n') // Normalize line endings
    .replace(/\r/g, '\n') // Handle old Mac line endings
    .replace(/\n{3,}/g, '\n\n') // Limit consecutive line breaks
    .replace(/\t/g, '    ') // Replace tabs with spaces
    .replace(/\u00A0/g, ' ') // Replace non-breaking spaces
    .replace(/\s+$/gm, '') // Remove trailing whitespace from lines
    .trim();
}

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} length - Maximum length
 * @param {string} suffix - Suffix to add if truncated
 * @returns {string} Truncated text
 */
function truncateText(text, length = 100, suffix = '...') {
  if (!text || text.length <= length) return text;
  
  const truncated = text.substring(0, length - suffix.length);
  const lastSpace = truncated.lastIndexOf(' ');
  
  // Try to cut at word boundary
  if (lastSpace > length * 0.8) {
    return truncated.substring(0, lastSpace) + suffix;
  }
  
  return truncated + suffix;
}

/**
 * Generate unique identifier
 * @returns {string} Unique identifier
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Parse query parameters from URL
 * @param {string} url - URL to parse
 * @returns {Object} Query parameters object
 */
function parseQueryParams(url) {
  const params = {};
  
  try {
    const urlObj = new URL(url);
    urlObj.searchParams.forEach((value, key) => {
      params[key] = value;
    });
  } catch (error) {
    // console.error('Invalid URL for parsing query params:', url);
  }
  
  return params;
}

/**
 * Build URL with query parameters
 * @param {string} baseUrl - Base URL
 * @param {Object} params - Parameters object
 * @returns {string} Complete URL
 */
function buildUrlWithParams(baseUrl, params = {}) {
  if (!params || Object.keys(params).length === 0) {
    return baseUrl;
  }
  
  try {
    const url = new URL(baseUrl);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        url.searchParams.set(key, value.toString());
      }
    });
    return url.toString();
  } catch (error) {
    // console.error('Error building URL with params:', error);
    return baseUrl;
  }
}

/**
 * Debounce function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait = 300) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Retry function with exponential backoff
 * @param {Function} fn - Function to retry
 * @param {number} maxRetries - Maximum number of retries
 * @param {number} baseDelay - Base delay in milliseconds
 * @returns {Promise} Promise that resolves with function result
 */
async function retryWithBackoff(fn, maxRetries = 3, baseDelay = 1000) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries - 1) {
        throw error;
      }
      
      const delay = baseDelay * Math.pow(2, attempt);
      // console.log(`Attempt ${attempt + 1} failed, retrying in ${delay}ms...`);
      await sleep(delay);
    }
  }
}

/**
 * Format file size for display
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size string
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Format date for display
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted date string
 */
function formatDate(date) {
  if (!date) return 'Unknown';
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (error) {
    return 'Invalid Date';
  }
}

/**
 * Extract numbers from string
 * @param {string} str - String to extract from
 * @returns {Array} Array of numbers
 */
function extractNumbers(str) {
  if (!str) return [];
  
  const matches = str.match(/\d+/g);
  return matches ? matches.map(num => parseInt(num, 10)) : [];
}

/**
 * Calculate reading time estimate
 * @param {string} content - Text content
 * @param {number} wordsPerMinute - Reading speed (default: 200 WPM)
 * @returns {number} Estimated reading time in minutes
 */
function calculateReadingTime(content, wordsPerMinute = 200) {
  if (!content) return 0;
  
  const wordCount = content.trim().split(/\s+/).length;
  const minutes = Math.ceil(wordCount / wordsPerMinute);
  
  return Math.max(1, minutes); // Minimum 1 minute
}

/**
 * Compare version strings
 * @param {string} version1 - First version
 * @param {string} version2 - Second version
 * @returns {number} -1 if version1 < version2, 0 if equal, 1 if version1 > version2
 */
function compareVersions(version1, version2) {
  const v1parts = version1.split('.').map(Number);
  const v2parts = version2.split('.').map(Number);
  
  for (let i = 0; i < Math.max(v1parts.length, v2parts.length); i++) {
    const v1part = v1parts[i] || 0;
    const v2part = v2parts[i] || 0;
    
    if (v1part < v2part) return -1;
    if (v1part > v2part) return 1;
  }
  
  return 0;
}

module.exports = {
  sleep,
  sanitizeFilename,
  formatChapterTitle,
  extractChapterNumber,
  isValidUrl,
  cleanText,
  truncateText,
  generateId,
  parseQueryParams,
  buildUrlWithParams,
  debounce,
  retryWithBackoff,
  formatFileSize,
  formatDate,
  extractNumbers,
  calculateReadingTime,
  compareVersions
};