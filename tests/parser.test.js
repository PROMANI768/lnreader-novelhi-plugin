const NovelHiParser = require('../src/utils/parser');

describe('NovelHiParser', () => {
  describe('parseNovelList', () => {
    test('should parse novel list from HTML', () => {
      const html = `
        <div class="novel-item">
          <a href="/novel/test-novel">
            <img src="/covers/test.jpg" alt="Test Novel">
            <div class="novel-title">Test Novel</div>
            <div class="author">Test Author</div>
            <div class="summary">This is a test novel summary.</div>
          </a>
        </div>
      `;
      
      const novels = NovelHiParser.parseNovelList(html);
      
      expect(novels).toHaveLength(1);
      expect(novels[0]).toMatchObject({
        title: 'Test Novel',
        author: 'Test Author',
        summary: 'This is a test novel summary.',
        url: '/novel/test-novel'
      });
    });

    test('should handle empty HTML', () => {
      const novels = NovelHiParser.parseNovelList('');
      expect(novels).toHaveLength(0);
    });
  });

  describe('parseNovelDetails', () => {
    test('should parse novel details from HTML', () => {
      const html = `
        <div class="novel-details">
          <h1 class="novel-title">Test Novel</h1>
          <div class="author">Test Author</div>
          <div class="summary">This is a detailed summary.</div>
          <div class="status">Ongoing</div>
          <div class="genre">Fantasy</div>
          <div class="genre">Adventure</div>
          <div class="chapter-list">
            <a href="/chapter/1" class="chapter-link">Chapter 1: Beginning</a>
            <a href="/chapter/2" class="chapter-link">Chapter 2: Continuation</a>
          </div>
        </div>
      `;
      
      const novel = NovelHiParser.parseNovelDetails(html);
      
      expect(novel.title).toBe('Test Novel');
      expect(novel.author).toBe('Test Author');
      expect(novel.summary).toBe('This is a detailed summary.');
      expect(novel.status).toBe('Ongoing');
      expect(novel.genres).toContain('Fantasy');
      expect(novel.genres).toContain('Adventure');
      expect(novel.chapters).toHaveLength(2);
    });
  });

  describe('parseChapterContent', () => {
    test('should parse chapter content from HTML', () => {
      const html = `
        <div class="chapter-page">
          <h1 class="chapter-title">Chapter 1: The Beginning</h1>
          <div class="chapter-content">
            <p>This is the first paragraph.</p>
            <p>This is the second paragraph.</p>
          </div>
          <div class="navigation">
            <a href="/chapter/0">Previous</a>
            <a href="/chapter/2">Next</a>
          </div>
        </div>
      `;
      
      const chapter = NovelHiParser.parseChapterContent(html);
      
      expect(chapter.title).toBe('Chapter 1: The Beginning');
      expect(chapter.content).toContain('This is the first paragraph.');
      expect(chapter.content).toContain('This is the second paragraph.');
      expect(chapter.prevChapter).toBe('/chapter/0');
      expect(chapter.nextChapter).toBe('/chapter/2');
    });
  });

  describe('cleanText', () => {
    test('should clean and normalize text', () => {
      const dirtyText = '  Multiple   spaces  \n\n\n  and   lines\u00A0with\u00A0nbsp  ';
      const cleaned = NovelHiParser.cleanText(dirtyText);
      
      expect(cleaned).toBe('Multiple spaces\n\nand lines with nbsp');
    });
  });
});