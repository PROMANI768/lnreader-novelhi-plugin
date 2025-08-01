# Contributing to NovelHi Plugin

Thank you for your interest in contributing to the NovelHi plugin for LNreader! This document provides guidelines and information for contributors.

## Development Setup

### Prerequisites

- Node.js 14 or higher
- npm or yarn package manager
- Basic knowledge of JavaScript and web scraping
- Familiarity with LNreader plugin architecture

### Getting Started

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/your-username/novelhi-plugin.git
   cd novelhi-plugin
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Run tests to ensure everything is working:
   ```bash
   npm test
   ```

## Code Style

We use ESLint for code formatting and style consistency. Please ensure your code passes all linting checks:

```bash
npm run lint
```

### Style Guidelines

- Use 2 spaces for indentation
- Use single quotes for strings
- End statements with semicolons
- Use camelCase for variable and function names
- Add JSDoc comments for public methods
- Keep functions small and focused (ideally under 50 lines)
- Use descriptive variable names

## Testing

All contributions should include appropriate tests. We use Jest for testing.

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm test -- --watch

# Run specific test file
npm test -- parser.test.js
```

### Writing Tests

- Write unit tests for all new functions
- Test both success and error cases
- Use descriptive test names
- Mock external dependencies (axios, etc.)
- Aim for high code coverage (>80%)

Example test structure:

```javascript
describe('FunctionName', () => {
  test('should handle normal case', () => {
    // Test implementation
  });

  test('should handle error case', () => {
    // Test error handling
  });
});
```

## Making Changes

### Types of Contributions

- **Bug fixes**: Fix existing functionality
- **Feature additions**: Add new plugin capabilities  
- **Documentation**: Improve README, comments, etc.
- **Performance**: Optimize existing code
- **Testing**: Add or improve test coverage

### Development Workflow

1. Create a feature branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes following the style guidelines

3. Write or update tests for your changes

4. Run tests and linting:
   ```bash
   npm test
   npm run lint
   ```

5. Commit your changes with a descriptive message:
   ```bash
   git commit -m "Add feature: description of changes"
   ```

6. Push to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```

7. Open a Pull Request

## Debugging

### Common Issues

**Plugin not loading in LNreader**
- Check plugin.json format
- Verify all required methods are implemented
- Check for JavaScript syntax errors

**Scraping failures**
- Test URLs manually in browser
- Check if website structure changed
- Verify network connectivity
- Review request headers

**Chapter content issues**
- Check CSS selectors in parser.js
- Test with different novels/chapters
- Verify content cleaning logic

### Debugging Tools

```javascript
// Add logging for development
console.log('Debug info:', data);

// Test individual functions
const parser = require('./src/utils/parser');
const testHtml = '<html>...</html>';
console.log(parser.parseNovelList(testHtml));
```

## Plugin Architecture

### Core Components

- **index.js**: Main plugin class with LNreader interface
- **utils/parser.js**: HTML parsing utilities
- **utils/network.js**: HTTP request handling
- **utils/helpers.js**: Utility functions
- **plugin.json**: Plugin metadata

### Key Methods

Every plugin must implement:
- `searchNovels(query, page)`: Search functionality
- `getPopularNovels(page, filters)`: Browse popular novels
- `parseNovel(url)`: Get novel details and chapters
- `parseChapter(url)`: Get chapter content

## Website Changes

The novelhi.com website may change its structure. When this happens:

1. Identify what changed (CSS selectors, URLs, etc.)
2. Update the relevant parser functions
3. Test thoroughly with multiple novels/chapters
4. Update tests if needed
5. Document the changes in commit message

## Pull Request Guidelines

### Before Submitting

- [ ] Tests pass (`npm test`)
- [ ] Code linting passes (`npm run lint`)
- [ ] Documentation updated if needed
- [ ] Commit messages are descriptive
- [ ] Changes are focused and atomic

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Performance improvement

## Testing
- [ ] Added/updated unit tests
- [ ] Tested manually with LNreader
- [ ] Tested with multiple novels/chapters

## Screenshots (if applicable)
Add screenshots showing the changes

## Additional Notes
Any additional information or context
```

## Code Review Process

1. Maintainers will review your PR within a few days
2. Address any feedback or requested changes
3. Once approved, the PR will be merged
4. Your changes will be included in the next release

## Reporting Issues

### Bug Reports

Use the issue template and include:
- LNreader version
- Plugin version
- Device/OS information
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable

### Feature Requests

Describe:
- The feature you'd like to see
- Why it would be useful
- Possible implementation approach
- Any relevant examples

## Community Guidelines

- Be respectful and constructive
- Help others learn and contribute
- Follow the code of conduct
- Search existing issues before creating new ones

## Legal Considerations

- Only contribute code you own or have permission to use
- Respect novelhi.com's terms of service
- Don't add functionality that violates copyright
- Be aware of rate limiting and server load

## Getting Help

- Check existing documentation first
- Search closed issues for solutions
- Ask questions in issue discussions
- Join the LNreader Discord for community help

## Recognition

Contributors will be acknowledged in:
- Release notes
- README contributors section  
- Git commit history

Thank you for contributing to the NovelHi plugin! 🎉