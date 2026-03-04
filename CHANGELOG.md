# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-01

### Added

- 🎉 Initial release
- Natural language form filling powered by LLM
- Chrome sidebar UI with React + TypeScript
- Excel (.xlsx/.xls) file upload and parsing
- Word (.docx/.doc) file upload and text extraction
- Support for multiple fill operations:
  - `setValue` - Set input field values
  - `click` - Click elements
  - `select` - Select dropdown options
  - `check` / `uncheck` - Toggle checkboxes
  - `focus` / `blur` - Focus management
  - `wait` - Delays between operations
- Configurable LLM API endpoint (OpenAI API compatible)
- Smart form field detection and selector generation
- Zustand-based state management with localStorage persistence
- Tailwind CSS styling

### Technical

- Built with Vite 7 + CRXJS for Chrome extension support
- React 19 with TypeScript 5
- Uses xlsx library for Excel parsing
- Uses @mozilla/readability for content extraction