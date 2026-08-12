# Changelog

## [0.1.0] - 2024-02-13

### Added
- **Category/Type System**: Organize todos by Work, Home, Personal, or custom categories
- **Category Management**: Add and remove custom categories with custom icons
- **Category Filtering**: Filter view to show only specific categories
- **Export Functionality**: Export all todos and categories to JSON file
- **Import Functionality**: Import todos from JSON with merge or replace modes
- **Data Limits**: Added protective limits to ensure good performance
  - Max 500 todos with warnings at 400
  - Max 10,000 characters per note
- **Enhanced Notes Editor**: Improved webview editor with better UX
- **Category Badges**: Todos display their category in brackets `[Work]`, `[Home]`, etc.
- **Migration Support**: Automatic migration of old todos to new category system

### Changed
- **Increased Todo Text Limit**: From 100 to 200 characters
- **Category Selection**: When adding todos, you now select category first
- **Better Error Handling**: Improved validation and error messages
- **Storage Management**: Better organization of globalState data

### Fixed
- Notes validation to prevent storage issues
- Better handling of edge cases in import/export

## [0.0.1] - 2024-02-12

### Initial Release
- Quick todo creation with keyboard shortcut (Ctrl+Shift+T)
- Activity bar integration with tree view
- Extended notes support
- Completion tracking (separate from removal)
- Show/hide completed items
- Global storage for cross-workspace access
- Multi-line notes editor using webview
