# Project Summary
The LNreader NovelHi Plugin enhances the LNreader application, enabling users to browse, search, read, and download light novels from novelhi.com. It integrates seamlessly with LNreader, providing a user-friendly interface that ensures a smooth and engaging reading experience for light novel enthusiasts.

# Project Module Description
- **Main Plugin Files**:
  - `src/index.js`: Implements the main plugin logic and integrates with LNreader.
  - `src/plugin.json`: Contains plugin metadata and configuration.
  - `src/utils/parser.js`: Provides HTML parsing utilities for extracting novel information.
  - `src/utils/network.js`: Manages HTTP requests with error handling and retry logic.
  - `src/utils/helpers.js`: Contains various utility functions for the plugin.

- **Documentation & Setup**:
  - `README.md`: Comprehensive installation and usage guide.
  - `CONTRIBUTING.md`: Guidelines for contributing to the project.
  - `package.json`: Lists dependencies and scripts for building and testing the plugin.
  - `LICENSE`: MIT license information.

- **Testing & Quality**:
  - `tests/`: Contains unit tests for all modules.
  - `jest.config.js`: Configuration for the Jest testing framework.
  - `.eslintrc.js`: ESLint configuration for code style enforcement.

- **Build & Deploy**:
  - `build.js`: Script to create a distributable version of the plugin.
  - `.gitignore`: Specifies files and directories to ignore in version control.

# Directory Tree
```
.
├── CONTRIBUTING.md      # Guidelines for contributing to the project
├── LICENSE               # License information
├── README.md             # Installation and usage guide
├── build.js              # Build script for creating the plugin distribution
├── jest.config.js        # Jest testing configuration
├── package-lock.json     # Auto-generated file for package dependencies
├── package.json          # Project metadata and dependencies
├── src                   # Source code directory
│   ├── index.js         # Main plugin logic
│   ├── plugin.json      # Plugin metadata
│   └── utils            # Utility functions
│       ├── helpers.js   # Helper functions
│       ├── network.js   # Network request handling
│       └── parser.js    # HTML parsing utilities
└── tests                 # Unit tests directory
    ├── helpers.test.js   # Tests for helper functions
    ├── network.test.js    # Tests for network utilities
    └── parser.test.js     # Tests for parser utilities
```

# File Description Inventory
- **CONTRIBUTING.md**: Guidelines for contributing to the plugin.
- **LICENSE**: The MIT License governing the usage of the plugin.
- **README.md**: Instructions for installation and usage of the plugin.
- **build.js**: Script to compile the plugin into a distributable format.
- **jest.config.js**: Configuration file for Jest testing framework.
- **package-lock.json**: Lock file for npm dependencies.
- **package.json**: Contains project metadata, dependencies, and scripts.
- **src/**: Contains the main plugin logic and utilities.
- **tests/**: Contains unit tests for the plugin functionality.

# Technology Stack
- **Node.js**: JavaScript runtime for executing server-side code.
- **Axios**: Promise-based HTTP client for making requests.
- **Cheerio**: Fast, flexible, and lean implementation of core jQuery designed for the server.
- **Jest**: Testing framework for running unit tests.
- **ESLint**: Tool for identifying and fixing problems in JavaScript code.

# Usage
1. **Installation**:
   - Clone the repository:
     ```bash
     git clone <repository-url>
     cd novelhi-plugin
     ```
   - Install dependencies:
     ```bash
     npm install
     ```

2. **Building**:
   - Build the plugin:
     ```bash
     npm run build
     ```

3. **Running Tests**:
   - Run tests to ensure everything is working correctly:
     ```bash
     npm test
     ```

4. **Linting**:
   - Run linting checks to ensure code quality:
     ```bash
     npm run lint
     ```

5. **Downloadable Archive**:
   - A zip file `lnreader-novelhi-plugin.zip` containing the entire repository is available for download, including all source files, documentation, tests, and configuration files.
