const {
  sanitizeFilename,
  formatChapterTitle,
  extractChapterNumber,
  isValidUrl,
  cleanText,
  truncateText,
  buildUrlWithParams,
  calculateReadingTime
} = require('../src/utils/helpers');

describe('Helper Functions', () => {
  describe('sanitizeFilename', () => {
    test('should remove invalid characters', () => {
      const filename = 'Chapter 1: The <Beginning> "Test"';
      const sanitized = sanitizeFilename(filename);
      expect(sanitized).toBe('Chapter_1_The_Beginning_Test');
    });

    test('should handle empty input', () => {
      const sanitized = sanitizeFilename('');
      expect(sanitized).toBe('untitled');
    });
  });

  describe('formatChapterTitle', () => {
    test('should format chapter titles', () => {
      const title = formatChapterTitle('Chapter 1: The Beginning', 0);
      expect(title).toBe('The Beginning');
    });

    test('should handle empty titles', () => {
      const title = formatChapterTitle('', 2);
      expect(title).toBe('Chapter 3');
    });
  });

  describe('extractChapterNumber', () => {
    test('should extract chapter numbers', () => {
      expect(extractChapterNumber('Chapter 5')).toBe(5);
      expect(extractChapterNumber('Ch 10')).toBe(10);
      expect(extractChapterNumber('15. Title')).toBe(15);
    });

    test('should return null for no numbers', () => {
      expect(extractChapterNumber('No numbers here')).toBeNull();
    });
  });

  describe('isValidUrl', () => {
    test('should validate URLs', () => {
      expect(isValidUrl('https://example.com')).toBe(true);
      expect(isValidUrl('http://test.org/path')).toBe(true);
      expect(isValidUrl('invalid-url')).toBe(false);
      expect(isValidUrl('')).toBe(false);
    });
  });

  describe('cleanText', () => {
    test('should clean text content', () => {
      const dirty = 'Text\r\nwith\r\nmixed\nline\nendings\n\n\nand\u00A0spaces  ';
      const clean = cleanText(dirty);
      expect(clean).toBe('Text\nwith\nmixed\nline\nendings\n\nand spaces');
    });
  });

  describe('truncateText', () => {
    test('should truncate long text', () => {
      const text = 'This is a very long text that should be truncated';
      const truncated = truncateText(text, 20);
      expect(truncated.length).toBeLessThanOrEqual(23); // 20 + '...'
      expect(truncated).toMatch(/\.\.\.$/);
    });

    test('should not truncate short text', () => {
      const text = 'Short text';
      const truncated = truncateText(text, 20);
      expect(truncated).toBe(text);
    });
  });

  describe('buildUrlWithParams', () => {
    test('should build URLs with parameters', () => {
      const url = buildUrlWithParams('https://example.com', {
        q: 'search term',
        page: 1,
        genre: 'fantasy'
      });
      
      expect(url).toContain('q=search+term');
      expect(url).toContain('page=1');
      expect(url).toContain('genre=fantasy');
    });

    test('should handle empty parameters', () => {
      const url = buildUrlWithParams('https://example.com', {});
      expect(url).toBe('https://example.com');
    });
  });

  describe('calculateReadingTime', () => {
    test('should calculate reading time', () => {
      const content = 'word '.repeat(200); // 200 words
      const time = calculateReadingTime(content, 200); // 200 WPM
      expect(time).toBe(1); // Should be 1 minute
    });

    test('should return minimum 1 minute', () => {
      const content = 'short';
      const time = calculateReadingTime(content);
      expect(time).toBe(1);
    });
  });
});