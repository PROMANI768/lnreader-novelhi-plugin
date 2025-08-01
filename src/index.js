const axios = require('axios');
const cheerio = require('cheerio');
const { URL } = require('url');

class NovelHiPlugin {
  constructor() {
    this.id = 'novelhi';
    this.name = 'NovelHi';
    this.version = '1.0.0';
    this.icon = 'https://novelhi.com/favicon.ico';
    this.site = 'https://novelhi.com';
    this.baseUrl = 'https://novelhi.com';
    this.sourceName = 'NovelHi';
    this.filters = [
      {
        key: 'genre',
        name: 'Genre',
        type: 'Picker',
        options: [
          { label: 'All', value: '' },
          { label: 'Action', value: 'action' },
          { label: 'Adventure', value: 'adventure' },
          { label: 'Drama', value: 'drama' },
          { label: 'Fantasy', value: 'fantasy' },
          { label: 'Romance', value: 'romance' },
          { label: 'Sci-fi', value: 'sci-fi' },
          { label: 'Slice of Life', value: 'slice-of-life' }
        ]
      },
      {
        key: 'status',
        name: 'Status',
        type: 'Picker',
        options: [
          { label: 'All', value: '' },
          { label: 'Ongoing', value: 'ongoing' },
          { label: 'Completed', value: 'completed' }
        ]
      }
    ];

    // Request headers to avoid blocking
    this.headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
      'Accept-Encoding': 'gzip, deflate',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1'
    };
  }

  /**
   * Search novels on novelhi.com
   * @param {string} searchTerm - The search query
   * @param {number} page - Page number (default: 1)
   * @returns {Promise<Array>} Array of novel objects
   */
  async searchNovels(searchTerm, page = 1) {
    try {
      const searchUrl = `${this.baseUrl}/search?q=${encodeURIComponent(searchTerm)}&page=${page}`;
      const response = await axios.get(searchUrl, { headers: this.headers });
      const $ = cheerio.load(response.data);

      const novels = [];
      $('.novel-item, .book-item, .search-result-item').each((index, element) => {
        const $el = $(element);
        const title = $el.find('.novel-title, .book-title, h3, h4').first().text().trim();
        const author = $el.find('.author, .novel-author').first().text().trim();
        const cover = $el.find('img').first().attr('src');
        const url = $el.find('a').first().attr('href');
        const summary = $el.find('.summary, .description, .novel-desc').first().text().trim();

        if (title && url) {
          novels.push({
            name: title,
            author: author || 'Unknown',
            cover: this.resolveUrl(cover),
            url: this.resolveUrl(url),
            summary: summary || ''
          });
        }
      });

      return novels;
    } catch (error) {
      console.error('Error searching novels:', error);
      throw new Error(`Failed to search novels: ${error.message}`);
    }
  }

  /**
   * Get popular/featured novels
   * @param {number} page - Page number
   * @param {Object} filters - Filter options
   * @returns {Promise<Array>} Array of novel objects
   */
  async getPopularNovels(page = 1, filters = {}) {
    try {
      let url = `${this.baseUrl}/popular`;
      const params = new URLSearchParams();
      
      if (page > 1) params.append('page', page);
      if (filters.genre) params.append('genre', filters.genre);
      if (filters.status) params.append('status', filters.status);
      
      if (params.toString()) {
        url += '?' + params.toString();
      }

      const response = await axios.get(url, { headers: this.headers });
      const $ = cheerio.load(response.data);

      const novels = [];
      $('.novel-item, .book-item, .popular-item').each((index, element) => {
        const $el = $(element);
        const title = $el.find('.novel-title, .book-title, h3, h4').first().text().trim();
        const author = $el.find('.author, .novel-author').first().text().trim();
        const cover = $el.find('img').first().attr('src');
        const url = $el.find('a').first().attr('href');
        const summary = $el.find('.summary, .description').first().text().trim();

        if (title && url) {
          novels.push({
            name: title,
            author: author || 'Unknown',
            cover: this.resolveUrl(cover),
            url: this.resolveUrl(url),
            summary: summary || ''
          });
        }
      });

      return novels;
    } catch (error) {
      console.error('Error getting popular novels:', error);
      throw new Error(`Failed to get popular novels: ${error.message}`);
    }
  }

  /**
   * Get novel details including chapter list
   * @param {string} novelUrl - Novel page URL
   * @returns {Promise<Object>} Novel details object
   */
  async parseNovel(novelUrl) {
    try {
      const response = await axios.get(novelUrl, { headers: this.headers });
      const $ = cheerio.load(response.data);

      // Extract novel information
      const name = $('.novel-title, .book-title, h1').first().text().trim();
      const author = $('.author, .novel-author, .book-author').first().text().trim();
      const cover = $('.novel-cover img, .book-cover img, .cover img').first().attr('src');
      const summary = $('.summary, .description, .novel-desc, .book-desc').first().text().trim();
      const status = $('.status, .novel-status').first().text().trim();
      const genres = [];

      // Extract genres
      $('.genre, .tag, .category').each((index, element) => {
        const genre = $(element).text().trim();
        if (genre) genres.push(genre);
      });

      // Extract chapters
      const chapters = [];
      $('.chapter-item, .chapter-link, .toc-item a, .chapter-list a').each((index, element) => {
        const $el = $(element);
        const chapterName = $el.text().trim();
        const chapterUrl = $el.attr('href');
        const releaseDate = $el.closest('li, .chapter-item').find('.date, .release-date').text().trim();

        if (chapterName && chapterUrl) {
          chapters.push({
            name: chapterName,
            url: this.resolveUrl(chapterUrl),
            releaseDate: releaseDate || null
          });
        }
      });

      return {
        name,
        author: author || 'Unknown',
        cover: this.resolveUrl(cover),
        summary: summary || 'No summary available',
        status: status || 'Unknown',
        genres,
        chapters: chapters.reverse() // Most recent first
      };
    } catch (error) {
      console.error('Error parsing novel:', error);
      throw new Error(`Failed to parse novel: ${error.message}`);
    }
  }

  /**
   * Get chapter content
   * @param {string} chapterUrl - Chapter URL
   * @returns {Promise<Object>} Chapter content object
   */
  async parseChapter(chapterUrl) {
    try {
      const response = await axios.get(chapterUrl, { headers: this.headers });
      const $ = cheerio.load(response.data);

      // Extract chapter information
      const name = $('.chapter-title, .chapter-name, h1, h2').first().text().trim();
      
      // Extract chapter content
      let content = '';
      const contentSelectors = [
        '.chapter-content',
        '.content',
        '.chapter-body',
        '.text-content',
        '#chapter-content',
        '.novel-content'
      ];

      for (const selector of contentSelectors) {
        const contentEl = $(selector).first();
        if (contentEl.length && contentEl.text().trim()) {
          // Clean up content
          contentEl.find('script, style, .ads, .advertisement').remove();
          
          const paragraphs = contentEl.find('p').map((i, el) => {
            return $(el).text().trim();
          }).get();

          if (paragraphs.length > 0) {
            content = paragraphs.join('\n\n');
            break;
          } else {
            content = contentEl.text().trim();
            break;
          }
        }
      }

      // Find navigation links
      const prevChapter = $('a:contains("Previous"), a:contains("Prev"), .prev-chapter a').first().attr('href');
      const nextChapter = $('a:contains("Next"), .next-chapter a').first().attr('href');

      return {
        name: name || 'Untitled Chapter',
        content: content || 'No content available',
        prevChapter: prevChapter ? this.resolveUrl(prevChapter) : null,
        nextChapter: nextChapter ? this.resolveUrl(nextChapter) : null
      };
    } catch (error) {
      console.error('Error parsing chapter:', error);
      throw new Error(`Failed to parse chapter: ${error.message}`);
    }
  }

  /**
   * Resolve relative URLs to absolute URLs
   * @param {string} url - URL to resolve
   * @returns {string} Absolute URL
   */
  resolveUrl(url) {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    if (url.startsWith('//')) return 'https:' + url;
    if (url.startsWith('/')) return this.baseUrl + url;
    return this.baseUrl + '/' + url;
  }

  /**
   * Get filters for the source
   * @returns {Array} Filter configuration
   */
  getFilters() {
    return this.filters;
  }

  /**
   * Get source information
   * @returns {Object} Source metadata
   */
  getSourceInfo() {
    return {
      id: this.id,
      name: this.name,
      version: this.version,
      icon: this.icon,
      site: this.site,
      lang: 'en'
    };
  }
}

module.exports = NovelHiPlugin;