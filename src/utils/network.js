const axios = require('axios');

/**
 * Network utilities for making HTTP requests to novelhi.com
 */
class NetworkManager {
  constructor(baseUrl = 'https://novelhi.com') {
    this.baseUrl = baseUrl;
    this.timeout = 30000; // 30 seconds
    this.maxRetries = 3;
    this.retryDelay = 1000; // 1 second

    // Default headers to avoid blocking
    this.defaultHeaders = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1',
      'Cache-Control': 'max-age=0',
      'sec-ch-ua': '"Google Chrome";v="91", "Chromium";v="91", ";Not A Brand";v="99"',
      'sec-ch-ua-mobile': '?0',
      'sec-fetch-dest': 'document',
      'sec-fetch-mode': 'navigate',
      'sec-fetch-site': 'none',
      'sec-fetch-user': '?1'
    };

    // Create axios instance with default config
    this.client = axios.create({
      timeout: this.timeout,
      headers: this.defaultHeaders,
      validateStatus: (status) => status < 500 // Don't throw on 4xx errors
    });

    // Add request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        // console.log(`Making request to: ${config.url}`);
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        // console.error(`Network error: ${error.message}`);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Make a GET request with retry logic
   * @param {string} url - URL to fetch
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response object
   */
  async get(url, options = {}) {
    const fullUrl = this.resolveUrl(url);
    const config = {
      ...options,
      headers: {
        ...this.defaultHeaders,
        ...options.headers
      }
    };

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        const response = await this.client.get(fullUrl, config);
        
        // Check if response is successful
        if (response.status >= 200 && response.status < 300) {
          return response;
        }
        
        // Handle specific status codes
        if (response.status === 404) {
          throw new Error('Page not found');
        }
        
        if (response.status === 403) {
          throw new Error('Access forbidden - possible IP blocking');
        }
        
        if (response.status === 429) {
          throw new Error('Rate limited - too many requests');
        }
        
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        
      } catch (error) {
        // console.log(`Attempt ${attempt + 1} failed: ${error.message}`);
        
        // Don't retry on certain errors
        if (error.response?.status === 404 || error.response?.status === 403) {
          throw error;
        }
        
        // Last attempt - throw error
        if (attempt === this.maxRetries - 1) {
          throw new Error(`Failed to fetch ${fullUrl} after ${this.maxRetries} attempts: ${error.message}`);
        }
        
        // Wait before retry
        await this.delay(this.retryDelay * (attempt + 1));
      }
    }
  }

  /**
   * Make a POST request
   * @param {string} url - URL to post to
   * @param {Object} data - Post data
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response object
   */
  async post(url, data = {}, options = {}) {
    const fullUrl = this.resolveUrl(url);
    const config = {
      ...options,
      headers: {
        ...this.defaultHeaders,
        'Content-Type': 'application/x-www-form-urlencoded',
        ...options.headers
      }
    };

    const response = await this.client.post(fullUrl, data, config);
    return response;
  }

  /**
   * Resolve relative URL to absolute URL
   * @param {string} url - URL to resolve
   * @returns {string} Absolute URL
   */
  resolveUrl(url) {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    if (url.startsWith('//')) {
      return 'https:' + url;
    }
    if (url.startsWith('/')) {
      return this.baseUrl + url;
    }
    return this.baseUrl + '/' + url;
  }

  /**
   * Check if a URL is valid and accessible
   * @param {string} url - URL to check
   * @returns {Promise<boolean>} True if accessible
   */
  async isAccessible(url) {
    try {
      const response = await this.get(url, { timeout: 5000 });
      return response.status >= 200 && response.status < 400;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get response with custom user agent
   * @param {string} url - URL to fetch
   * @param {string} userAgent - Custom user agent
   * @returns {Promise<Object>} Response object
   */
  async getWithUserAgent(url, userAgent) {
    return this.get(url, {
      headers: {
        'User-Agent': userAgent
      }
    });
  }

  /**
   * Handle rate limiting by adding delays
   * @param {number} minDelay - Minimum delay in ms
   * @param {number} maxDelay - Maximum delay in ms
   */
  async addRateLimit(minDelay = 1000, maxDelay = 3000) {
    const delay = Math.random() * (maxDelay - minDelay) + minDelay;
    await this.delay(delay);
  }

  /**
   * Delay execution
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise} Promise that resolves after delay
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Set custom headers for all requests
   * @param {Object} headers - Headers object
   */
  setHeaders(headers) {
    this.defaultHeaders = {
      ...this.defaultHeaders,
      ...headers
    };
    
    // Update axios instance headers
    this.client.defaults.headers = {
      ...this.client.defaults.headers,
      ...headers
    };
  }

  /**
   * Set request timeout
   * @param {number} timeout - Timeout in milliseconds
   */
  setTimeout(timeout) {
    this.timeout = timeout;
    this.client.defaults.timeout = timeout;
  }

  /**
   * Get current configuration
   * @returns {Object} Current configuration
   */
  getConfig() {
    return {
      baseUrl: this.baseUrl,
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      retryDelay: this.retryDelay,
      headers: this.defaultHeaders
    };
  }

  /**
   * Test connection to base URL
   * @returns {Promise<boolean>} True if connection successful
   */
  async testConnection() {
    try {
      // console.log(`Testing connection to ${this.baseUrl}`);
      await this.get('/', { timeout: 10000 });
      // console.log(`Connection test successful: ${response.status}`);
      return true;
    } catch (error) {
      // console.error(`Connection test failed: ${error.message}`);
      return false;
    }
  }
}

module.exports = NetworkManager;