const NetworkManager = require('../src/utils/network');

describe('NetworkManager', () => {
  let networkManager;

  beforeEach(() => {
    networkManager = new NetworkManager('https://example.com');
  });

  describe('resolveUrl', () => {
    test('should resolve absolute URLs', () => {
      const url = networkManager.resolveUrl('https://other-site.com/path');
      expect(url).toBe('https://other-site.com/path');
    });

    test('should resolve relative URLs', () => {
      const url = networkManager.resolveUrl('/path/to/resource');
      expect(url).toBe('https://example.com/path/to/resource');
    });

    test('should resolve protocol-relative URLs', () => {
      const url = networkManager.resolveUrl('//cdn.example.com/file.js');
      expect(url).toBe('https://cdn.example.com/file.js');
    });

    test('should handle empty URLs', () => {
      const url = networkManager.resolveUrl('');
      expect(url).toBe('');
    });
  });

  describe('getConfig', () => {
    test('should return current configuration', () => {
      const config = networkManager.getConfig();
      
      expect(config).toHaveProperty('baseUrl', 'https://example.com');
      expect(config).toHaveProperty('timeout', 30000);
      expect(config).toHaveProperty('maxRetries', 3);
      expect(config).toHaveProperty('headers');
    });
  });

  describe('setHeaders', () => {
    test('should update default headers', () => {
      const customHeaders = {
        'Custom-Header': 'test-value'
      };
      
      networkManager.setHeaders(customHeaders);
      const config = networkManager.getConfig();
      
      expect(config.headers).toHaveProperty('Custom-Header', 'test-value');
    });
  });
});