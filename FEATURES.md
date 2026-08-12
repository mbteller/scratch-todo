# Scratch Todo - Feature Guide

## New Features Summary

### 1. Enhanced Data Limits

- **Todo Text**: Increased from 100 to **200 characters**
- **Notes**: Limited to **10,000 characters** (enforced with validation)
- **Total Todos**: Soft limit of **500 items** with warnings at 80% capacity (400 items)
- **Warning System**: Automatic warnings when approaching limits

### 2. Category/Type System

Organize your todos by category (e.g., Work, Home, Personal).

#### Default Categories
- **Work** (briefcase icon)
- **Home** (home icon)
- **Personal** (person icon)

#### Managing Categories

**To Add a Category:**
1. Click the `...` menu in Scratch Todo view
2. Select "Scratch Todo: Manage Categories"
3. Choose "Add New Category"
4. Enter the category name and icon name
5. Icons use VS Code's codicon library (e.g., `briefcase`, `tag`, `gear`)

**To Remove a Category:**
1. Open "Manage Categories"
2. Select "Remove Category"
3. Choose the category to remove
4. Note: Categories with todos cannot be removed

#### Filtering by Category

**Filter Display:**
1. Click the filter icon (🔍) in the view toolbar
2. Select which categories to show
3. Press ESC to show all categories again

**Quick Toggle:**
- Only selected categories will be visible in the tree view
- Todos from hidden categories are not deleted, just hidden

### 3. Category Selection When Adding Todos

When you create a new todo (Ctrl+Shift+T):
1. First select a category from the quick pick menu
2. Then enter your todo text
3. The category will be displayed as a badge next to the todo: `[Work]`, `[Home]`, etc.

### 4. Export/Import Functionality

#### Export Your Todos

**Command:** `Scratch Todo: Export Todos`

1. Opens a save dialog
2. Saves all todos and categories to a JSON file
3. Default filename: `scratch-todo-export-YYYY-MM-DD.json`
4. Use this to:
   - Archive completed todos
   - Backup your data
   - Share todos with others
   - Migrate between machines

#### Import Todos

**Command:** `Scratch Todo: Import Todos`

Two modes available:

**Merge Mode** (Recommended):
- Adds imported todos to your existing list
- Skips duplicates (based on ID)
- Safe option that preserves your current todos

**Replace Mode** (CAUTION):
- Deletes all existing todos
- Replaces with imported todos
- Use for fresh imports or restoring from backup

**Import Process:**
1. Select import mode (Merge or Replace)
2. Choose the JSON file to import
3. Extension will:
   - Validate the file structure
   - Import categories (if not already present)
   - Import todos with validation
   - Show summary with count and any errors

### 5. Storage Limits & Performance

#### Current Limits:
- **Max Todos**: 500 (hard limit)
- **Max Note Length**: 10,000 characters per todo
- **Warning Threshold**: 400 todos (80%)

#### Why These Limits?

VS Code's `globalState` is designed for settings and small data, not large datasets. These limits ensure:
- Fast VS Code startup times
- Responsive extension performance
- Reliable sync with Settings Sync
- Protection against storage bloat

#### Best Practices:

1. **Regular Exports**: Export and archive completed todos monthly
2. **Remove Old Items**: Delete todos you no longer need
3. **Use Notes Wisely**: Keep notes concise and relevant
4. **Category Organization**: Use categories to group related todos

### 6. Migration Support

The extension automatically migrates old todos:
- Todos without categories are assigned to "Personal"
- All existing data is preserved
- No manual migration needed

## Command Reference

### Commands Available in Command Palette:

- `Scratch Todo: Add Todo` - Add a new todo (Ctrl+Shift+T)
- `Scratch Todo: Manage Categories` - Add/remove categories
- `Scratch Todo: Filter by Category` - Show/hide categories
- `Scratch Todo: Export Todos` - Export to JSON file
- `Scratch Todo: Import Todos` - Import from JSON file
- `Scratch Todo: Toggle Show Completed` - Show/hide completed items

### Toolbar Actions:

- **+ Icon**: Add new todo
- **Filter Icon**: Filter by category
- **Eye Icon**: Toggle completed items visibility
- **... Menu**: Access manage, export, import commands

### Todo Item Context Menu:

- **Check Icon**: Mark as complete/incomplete
- **Pencil Icon**: Edit notes (opens webview editor)
- **Trash Icon**: Remove todo

## Tips & Tricks

### Organizing Work/Home Separation

1. Create todos with appropriate categories:
   ```
   [Work] Review PR #123
   [Home] Pay utility bills
   [Personal] Plan weekend trip
   ```

2. Filter by category during work hours:
   - Show only "Work" category during work
   - Switch to "Home" in the evening

3. Use the filter icon to quickly toggle categories

### Archive Workflow

**Monthly Archive:**
1. Filter to show only completed todos
2. Export to file: `archive-2024-02.json`
3. Delete completed todos or keep them hidden
4. Store exports in a backup folder

### Keyboard Shortcuts

- `Ctrl+Shift+T` (Mac: `Cmd+Shift+T`) - Quick add todo
- `Ctrl+W` - Close notes editor

### Notes Editor Tips

- Full multi-line support in webview
- Press `Ctrl+Enter` to save quickly
- Use for:
  - File paths: `src/components/TodoList.tsx`
  - Command snippets: `npm run test`
  - Related issues: `Related to #42, #57`
  - Quick links: URLs are preserved
  - Context: Any details needed to complete the todo

## Data Format

The export JSON format:

```json
{
  "version": 1,
  "exportDate": "2024-02-12T18:30:00.000Z",
  "categories": [
    {
      "id": "work",
      "name": "Work",
      "icon": "briefcase"
    }
  ],
  "todos": [
    {
      "id": "1707762600000-abc123def",
      "text": "Review code changes",
      "completed": false,
      "category": "work",
      "notes": "Check PR #123\nFocus on auth changes",
      "createdAt": 1707762600000
    }
  ]
}
```

## Troubleshooting

### "Cannot add more than 500 todos"
- Export and archive old todos
- Delete completed or unnecessary items
- Import only what you need

### "Notes too long"
- Notes are limited to 10,000 characters
- Break up very long notes into separate todos
- Use external files for extensive documentation

### "Cannot remove category with existing todos"
- First move todos to another category (edit and re-create)
- Or delete the todos
- Then remove the category

### Categories not showing
- Check filter settings (filter icon)
- Make sure category is in visible categories list
- Press ESC in filter dialog to show all

## Future Enhancement Ideas

Possible additions in future versions:
- Due dates and reminders
- Priority levels
- Tags in addition to categories
- Search functionality
- Sorting options
- Recurring todos
- Collaborative features

---

**Questions or Suggestions?** Open an issue on the project repository!
