# Scratch Todo

A powerful yet lightweight todo and scratch notes extension for VS Code that follows you across local and remote workspaces. Perfect for developers who need quick task management that separates work and personal todos.

## Features

### Core Features
- **Quick Todo Creation**: Use `Ctrl+Shift+T` (or `Cmd+Shift+T` on Mac) to quickly add a todo item
- **Category/Type System**: Organize todos by Work, Home, Personal, or custom categories
- **Activity Bar Integration**: Click the checkmark icon in the activity bar to view your todos
- **Extended Notes**: Add detailed multi-line notes (up to 10,000 characters) using a rich webview editor
- **Completion Tracking**: Mark items as complete without removing them from the list
- **Show/Hide Completed**: Toggle visibility of completed items
- **Category Filtering**: Show only specific categories (great for separating work/home)
- **Export/Import**: Archive, backup, or share your todos via JSON files
- **Smart Limits**: Warnings when approaching storage limits (500 todos max)
- **Persistent Storage**: Your todos are stored globally and accessible across all workspaces (local and remote)

## Usage

### Adding a Todo
1. Press `Ctrl+Shift+T` (or `Cmd+Shift+T` on Mac)
2. Select a category (Work, Home, Personal, or custom)
3. Enter your todo text (max 200 characters)
4. Press Enter

Or click the `+` icon in the Scratch Todo view title bar.

Category Selection: 

<img src="screenshots/category_selection.png" alt="Category Selection Image" width="500">


Item Entry: 

<img src="screenshots/item_entry.png" alt="Item Entry Image" width="500">


Item Management: 

<img src="screenshots/todo_management.png" alt="Management Image" width="500">

### Managing Todos
- **Complete/Uncomplete**: Click the checkmark icon next to any todo
- **Add/Edit Notes**: Click the edit icon to open a rich text editor for multi-line notes
- **View Notes**: Expand a todo item (click the arrow) to see notes preview
- **Remove**: Click the trash icon to permanently remove a todo
- **Toggle Completed Items**: Click the eye icon in the view title to show/hide completed todos

### Working with Categories
- **Filter by Category**: Click the filter icon to select which categories to display
- **Manage Categories**: Use `Scratch Todo: Manage Categories` command to add/remove categories
- **Separate Work/Home**: Filter to show only "Work" during work hours, switch to "Home" in evening
- **Custom Categories**: Add your own categories with custom names and icons

### Export & Import
- **Export**: Save todos to JSON file for archiving or backup (`Scratch Todo: Export Todos`)
- **Import**: Restore from backup or merge todos from another machine (`Scratch Todo: Import Todos`)
- **Archive Workflow**: Regularly export completed todos to keep your list clean

### Storage
Todos are stored in VS Code's global state, which means:
- They persist across VS Code restarts
- They're accessible from any workspace (local or remote)
- They sync with Settings Sync if enabled

## Development

### Running the Extension
1. Open this folder in VS Code
2. Press `F5` to open a new Extension Development Host window
3. The extension will be activated automatically
4. Look for the checkmark icon in the activity bar

### Building
```bash
npm install
npm run compile
```

### Watching for Changes
```bash
npm run watch
```

## Requirements

- VS Code 1.85.0 or higher

## Extension Settings

This extension uses VS Code's global state for storage and does not contribute any settings.

## Known Issues

None at this time.

## Release Notes

### 0.0.1
- Initial release
- Quick todo creation with keybinding
- Tree view with completion tracking
- Extended notes support
- Show/hide completed items
- Global storage for cross-workspace access
