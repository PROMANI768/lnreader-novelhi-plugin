const cheerio = require('cheerio');

/**
 * Utility functions for parsing HTML content from novelhi.com
 */
class NovelHiParser {
  /**
   * Extract novel information from search results or novel list pages
   * @param {string} html - HTML content
   * @returns {Array} Array of novel objects
   */
  static parseNovelList(html) {
    const $ = cheerio.load(html);
    const novels = [];

    // Common selectors for novel items
    const novelSelectors = [
      '.novel-item',
      '.book-item', 
      '.search-result-item',
      '.popular-item',
      '.latest-item',
      '.novel-card'
    ];

    for (const selector of novelSelectors) {
      $(selector).each((index, element) => {
        const novel = this.extractNovelFromElement($, element);
        if (novel.title && novel.url) {
          novels.push(novel);
        }
      });

      if (novels.length > 0) break; // Found novels with current selector
    }

    return novels;
  }

  /**
   * Extract novel data from a single element
   * @param {Object} $ - Cheerio instance
   * @param {Object} element - DOM element
   * @returns {Object} Novel object
   */
  static extractNovelFromElement($, element) {
    const $el = $(element);
    
    // Title selectors
    const titleSelectors = [
      '.novel-title',
      '.book-title', 
      '.title',
      'h3',
      'h4',
      'h5',
      '.name'
    ];

    // Author selectors
    const authorSelectors = [
      '.author',
      '.novel-author',
      '.book-author',
      '.writer'
    ];

    // Summary selectors
    const summarySelectors = [
      '.summary',
      '.description',
      '.novel-desc',
      '.book-desc',
      '.excerpt'
    ];

    const title = this.findTextBySelectors($el, titleSelectors);
    const author = this.findTextBySelectors($el, authorSelectors);
    const summary = this.findTextBySelectors($el, summarySelectors);
    const cover = $el.find('img').first().attr('src') || $el.find('img').first().attr('data-src');
    const url = $el.find('a').first().attr('href');

    return {
      title: title.trim(),
      author: author.trim() || 'Unknown',
      summary: summary.trim(),
      cover: cover || '',
      url: url || ''
    };
  }

  /**
   * Parse novel details page
   * @param {string} html - HTML content
   * @returns {Object} Novel details object
   */
  static parseNovelDetails(html) {
    const $ = cheerio.load(html);

    // Extract basic information
    const titleSelectors = ['.novel-title', '.book-title', '.title', 'h1', 'h2'];
    const authorSelectors = ['.author', '.novel-author', '.book-author'];
    const summarySelectors = ['.summary', '.description', '.novel-desc', '.synopsis'];
    const statusSelectors = ['.status', '.novel-status', '.book-status'];

    const title = this.findTextBySelectors($, titleSelectors);
    const author = this.findTextBySelectors($, authorSelectors);
    const summary = this.findTextBySelectors($, summarySelectors);
    const status = this.findTextBySelectors($, statusSelectors);
    const cover = $('img[src*="cover"], .cover img, .novel-cover img').first().attr('src');

    // Extract genres/tags
    const genres = [];
    $('.genre, .tag, .category, .label').each((index, element) => {
      const genre = $(element).text().trim();
      if (genre && !genres.includes(genre)) {
        genres.push(genre);
      }
    });

    // Extract chapters
    const chapters = this.parseChapterList($);

    return {
      title: title.trim(),
      author: author.trim() || 'Unknown',
      summary: summary.trim() || 'No summary available',
      status: status.trim() || 'Unknown',
      cover: cover || '',
      genres,
      chapters
    };
  }

  /**
   * Parse chapter list from novel details page
   * @param {Object} $ - Cheerio instance
   * @returns {Array} Array of chapter objects
   */
  static parseChapterList($) {
    const chapters = [];
    
    // Common chapter list selectors
    const chapterSelectors = [
      '.chapter-item a',
      '.chapter-link',
      '.toc-item a',
      '.chapter-list a',
      '.chapters a',
      '.episode-list a'
    ];

    for (const selector of chapterSelectors) {
      $(selector).each((index, element) => {
        const $el = $(element);
        const title = $el.text().trim();
        const url = $el.attr('href');
        const date = $el.closest('li, .chapter-item, .item').find('.date, .release-date, .time').text().trim();

        if (title && url) {
          chapters.push({
            title,
            url,
            releaseDate: date || null,
            index: chapters.length
          });
        }
      });

      if (chapters.length > 0) break;
    }

    return chapters;
  }

  /**
   * Parse chapter content
   * @param {string} html - HTML content
   * @returns {Object} Chapter object
   */
  static parseChapterContent(html) {
    const $ = cheerio.load(html);

    // Extract chapter title
    const titleSelectors = [
      '.chapter-title',
      '.chapter-name', 
      '.title',
      'h1',
      'h2'
    ];
    const title = this.findTextBySelectors($, titleSelectors);

    // Extract chapter content
    const content = this.extractChapterText($);

    // Find navigation links
    const prevSelectors = [
      'a:contains("Previous")',
      'a:contains("Prev")',
      '.prev-chapter a',
      '.previous a',
      '.nav-prev a'
    ];

    const nextSelectors = [
      'a:contains("Next")',
      '.next-chapter a',
      '.next a',
      '.nav-next a'
    ];

    const prevUrl = this.findLinkBySelectors($, prevSelectors);
    const nextUrl = this.findLinkBySelectors($, nextSelectors);

    return {
      title: title.trim() || 'Untitled Chapter',
      content: content.trim() || 'No content available',
      prevChapter: prevUrl,
      nextChapter: nextUrl
    };
  }

  /**
   * Extract clean text content from chapter
   * @param {Object} $ - Cheerio instance
   * @returns {string} Clean chapter text
   */
  static extractChapterText($) {
    const contentSelectors = [
      '.chapter-content',
      '.content',
      '.chapter-body',
      '.text-content',
      '#chapter-content',
      '.novel-content',
      '.reader-content',
      '.post-content'
    ];

    for (const selector of contentSelectors) {
      const $content = $(selector).first();
      if ($content.length && $content.text().trim()) {
        // Remove unwanted elements
        $content.find('script, style, .ads, .advertisement, .social, .share').remove();
        
        // Extract paragraphs
        const paragraphs = [];
        $content.find('p').each((index, element) => {
          const text = $(element).text().trim();
          if (text && text.length > 10) { // Filter out short/empty paragraphs
            paragraphs.push(text);
          }
        });

        if (paragraphs.length > 0) {
          return paragraphs.join('\n\n');
        }

        // Fallback to all text content
        return $content.text().trim();
      }
    }

    return '';
  }

  /**
   * Find text using multiple selectors
   * @param {Object} $ - Cheerio instance or element
   * @param {Array} selectors - Array of CSS selectors
   * @returns {string} Found text or empty string
   */
  static findTextBySelectors($, selectors) {
    for (const selector of selectors) {
      const element = $.find ? $.find(selector).first() : $(selector).first();
      const text = element.text().trim();
      if (text) return text;
    }
    return '';
  }

  /**
   * Find link URL using multiple selectors
   * @param {Object} $ - Cheerio instance
   * @param {Array} selectors - Array of CSS selectors
   * @returns {string} Found URL or null
   */
  static findLinkBySelectors($, selectors) {
    for (const selector of selectors) {
      const url = $(selector).first().attr('href');
      if (url) return url;
    }
    return null;
  }

  /**
   * Clean and normalize text content
   * @param {string} text - Raw text
   * @returns {string} Cleaned text
   */
  static cleanText(text) {
    if (!text) return '';
    
    return text
      .replace(/\s+/g, ' ') // Normalize whitespace
      .replace(/\n\s*\n/g, '\n\n') // Normalize line breaks
      .replace(/^\s+|\s+$/g, '') // Trim
      .replace(/\u00A0/g, ' '); // Replace non-breaking spaces
  }

  /**
   * Extract metadata from page
   * @param {string} html - HTML content
   * @returns {Object} Metadata object
   */
  static extractMetadata(html) {
    const $ = cheerio.load(html);
    
    return {
      title: $('meta[property="og:title"]').attr('content') || $('title').text(),
      description: $('meta[property="og:description"]').attr('content') || $('meta[name="description"]').attr('content'),
      image: $('meta[property="og:image"]').attr('content'),
      url: $('meta[property="og:url"]').attr('content'),
      siteName: $('meta[property="og:site_name"]').attr('content')
    };
  }
}

module.exports = NovelHiParser;