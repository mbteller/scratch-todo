import * as vscode from 'vscode';

interface Todo {
    id: string;
    text: string;
    completed: boolean;
    notes?: string;
    category: string;
    createdAt: number;
}

interface Category {
    id: string;
    name: string;
    icon: string;
    color?: string;
}

export class TodoItem extends vscode.TreeItem {
    constructor(
        public readonly id: string,
        public readonly text: string,
        public readonly completed: boolean,
        public readonly category: string,
        public readonly categoryIcon: string,
        public readonly notes?: string,
        public readonly createdAt?: number
    ) {
        super(text, notes ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None);

        // Set icon based on completion status
        this.iconPath = new vscode.ThemeIcon(
            completed ? 'check' : 'circle-outline',
            completed ? new vscode.ThemeColor('terminal.ansiGreen') : undefined
        );

        // Add description showing category and completion status
        const categoryBadge = `[${category}]`;
        this.description = completed ? `${categoryBadge} ✓` : categoryBadge;

        // Strike through completed items
        if (completed) {
            this.resourceUri = vscode.Uri.parse(`completed:${id}`);
        }

        // Set context value for menu items
        this.contextValue = 'todoItem';

        // Tooltip with notes preview
        this.tooltip = new vscode.MarkdownString();
        this.tooltip.appendMarkdown(`**${text}**\n\n`);
        this.tooltip.appendMarkdown(`*Category:* ${category}\n\n`);
        if (notes) {
            this.tooltip.appendMarkdown(`*Notes:* ${notes}\n\n`);
        }
        this.tooltip.appendMarkdown(`*Created:* ${new Date(createdAt || Date.now()).toLocaleString()}`);
    }
}

export class TodoNotesItem extends vscode.TreeItem {
    constructor(notes: string) {
        // Show first 60 chars as label, with ellipsis if longer
        const displayText = notes.length > 60 ? notes.substring(0, 60) + '...' : notes;
        super(displayText, vscode.TreeItemCollapsibleState.None);
        this.iconPath = new vscode.ThemeIcon('note');
        this.contextValue = 'todoNotes';
        this.description = '';

        // Full notes in tooltip
        this.tooltip = notes;
    }
}

export class TodoTreeProvider implements vscode.TreeDataProvider<TodoItem | TodoNotesItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<TodoItem | undefined | null | void> = new vscode.EventEmitter<TodoItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<TodoItem | undefined | null | void> = this._onDidChangeTreeData.event;

    private todos: Todo[] = [];
    private categories: Category[] = [];
    private visibleCategories: Set<string> = new Set();
    private showCompleted: boolean = true;
    private context: vscode.ExtensionContext;

    private static readonly STORAGE_KEY = 'scratchTodoItems';
    private static readonly SHOW_COMPLETED_KEY = 'scratchTodoShowCompleted';
    private static readonly CATEGORIES_KEY = 'scratchTodoCategories';
    private static readonly VISIBLE_CATEGORIES_KEY = 'scratchTodoVisibleCategories';
    private static readonly MAX_TODOS = 500;
    private static readonly MAX_NOTE_LENGTH = 10000;

    private static readonly DEFAULT_CATEGORIES: Category[] = [
        { id: 'work', name: 'Work', icon: 'briefcase' },
        { id: 'home', name: 'Home', icon: 'home' },
        { id: 'personal', name: 'Personal', icon: 'person' }
    ];

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.loadFromStorage();
    }

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: TodoItem | TodoNotesItem): vscode.TreeItem {
        return element;
    }

    async getChildren(element?: TodoItem | TodoNotesItem): Promise<(TodoItem | TodoNotesItem)[]> {
        if (!element) {
            // Root level - return todo items
            let filteredTodos = this.todos;

            // Filter by completion status
            if (!this.showCompleted) {
                filteredTodos = filteredTodos.filter(t => !t.completed);
            }

            // Filter by visible categories
            if (this.visibleCategories.size > 0) {
                filteredTodos = filteredTodos.filter(t => this.visibleCategories.has(t.category));
            }

            return filteredTodos.map(todo => {
                const category = this.categories.find(c => c.id === todo.category);
                return new TodoItem(
                    todo.id,
                    todo.text,
                    todo.completed,
                    todo.category,
                    category?.icon || 'tag',
                    todo.notes,
                    todo.createdAt
                );
            });
        } else if (element instanceof TodoItem && element.notes) {
            // Child level - return notes
            return [new TodoNotesItem(element.notes)];
        }

        return [];
    }

    async addTodo(text: string, category: string): Promise<void> {
        // Check if we're at the limit
        if (this.todos.length >= TodoTreeProvider.MAX_TODOS) {
            throw new Error(`Cannot add more than ${TodoTreeProvider.MAX_TODOS} todos. Please archive or remove old items.`);
        }

        const todo: Todo = {
            id: this.generateId(),
            text,
            completed: false,
            category,
            createdAt: Date.now()
        };

        this.todos.unshift(todo); // Add to beginning of list
        await this.saveToStorage();
        this.refresh();

        // Show warning if approaching limit
        if (this.todos.length >= TodoTreeProvider.MAX_TODOS * 0.8) {
            vscode.window.showWarningMessage(
                `You have ${this.todos.length} todos. Consider exporting and archiving old items (limit: ${TodoTreeProvider.MAX_TODOS}).`
            );
        }
    }

    async toggleComplete(id: string): Promise<void> {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            await this.saveToStorage();
            this.refresh();
        }
    }

    async removeTodo(id: string): Promise<void> {
        this.todos = this.todos.filter(t => t.id !== id);
        await this.saveToStorage();
        this.refresh();
    }

    async updateNotes(id: string, notes: string): Promise<void> {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            // Enforce note length limit
            if (notes.length > TodoTreeProvider.MAX_NOTE_LENGTH) {
                throw new Error(`Notes too long (${notes.length}/${TodoTreeProvider.MAX_NOTE_LENGTH} characters)`);
            }
            todo.notes = notes || undefined;
            await this.saveToStorage();
            this.refresh();
        }
    }

    async toggleShowCompleted(): Promise<boolean> {
        this.showCompleted = !this.showCompleted;
        await this.context.globalState.update(TodoTreeProvider.SHOW_COMPLETED_KEY, this.showCompleted);
        this.refresh();

        const status = this.showCompleted ? 'shown' : 'hidden';
        vscode.window.showInformationMessage(`Completed items ${status}`);

        return this.showCompleted;
    }

    getShowCompleted(): boolean {
        return this.showCompleted;
    }

    // Category management methods
    getCategories(): Category[] {
        return this.categories;
    }

    getVisibleCategories(): string[] {
        return Array.from(this.visibleCategories);
    }

    async addCategory(name: string, icon: string): Promise<void> {
        const id = name.toLowerCase().replace(/\s+/g, '-');

        if (this.categories.some(c => c.id === id)) {
            throw new Error(`Category "${name}" already exists`);
        }

        const category: Category = { id, name, icon };
        this.categories.push(category);
        await this.saveCategories();
        this.refresh();
    }

    async removeCategory(id: string): Promise<void> {
        // Don't allow removing a category that has todos
        const hasTodos = this.todos.some(t => t.category === id);
        if (hasTodos) {
            throw new Error('Cannot remove category with existing todos. Please move or delete todos first.');
        }

        this.categories = this.categories.filter(c => c.id !== id);
        this.visibleCategories.delete(id);
        await this.saveCategories();
        await this.saveVisibleCategories();
        this.refresh();
    }

    async setVisibleCategories(categoryIds: string[]): Promise<void> {
        this.visibleCategories = new Set(categoryIds);
        await this.saveVisibleCategories();
        this.refresh();
    }

    async toggleCategoryVisibility(categoryId: string): Promise<void> {
        if (this.visibleCategories.has(categoryId)) {
            this.visibleCategories.delete(categoryId);
        } else {
            this.visibleCategories.add(categoryId);
        }
        await this.saveVisibleCategories();
        this.refresh();
    }

    // Export/Import methods
    exportTodos(): string {
        const exportData = {
            version: 1,
            exportDate: new Date().toISOString(),
            categories: this.categories,
            todos: this.todos
        };
        return JSON.stringify(exportData, null, 2);
    }

    async importTodos(jsonData: string, mode: 'merge' | 'replace'): Promise<{ imported: number; errors: string[] }> {
        try {
            const data = JSON.parse(jsonData);
            const errors: string[] = [];
            let imported = 0;

            // Validate structure
            if (!data.todos || !Array.isArray(data.todos)) {
                throw new Error('Invalid import file: missing todos array');
            }

            // Import categories if present
            if (data.categories && Array.isArray(data.categories)) {
                for (const cat of data.categories) {
                    if (!this.categories.some(c => c.id === cat.id)) {
                        this.categories.push(cat);
                    }
                }
            }

            if (mode === 'replace') {
                this.todos = [];
            }

            // Import todos
            for (const todo of data.todos) {
                // Validate todo structure
                if (!todo.text || !todo.id) {
                    errors.push(`Skipped invalid todo: ${JSON.stringify(todo)}`);
                    continue;
                }

                // Check if category exists, use 'personal' as fallback
                if (!this.categories.some(c => c.id === todo.category)) {
                    todo.category = 'personal';
                }

                // Skip duplicates in merge mode
                if (mode === 'merge' && this.todos.some(t => t.id === todo.id)) {
                    continue;
                }

                this.todos.push(todo);
                imported++;
            }

            await this.saveToStorage();
            await this.saveCategories();
            this.refresh();

            return { imported, errors };
        } catch (error) {
            throw new Error(`Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    private generateId(): string {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    private async loadFromStorage(): Promise<void> {
        // Load todos from global state
        const stored = this.context.globalState.get<Todo[]>(TodoTreeProvider.STORAGE_KEY);
        if (stored) {
            // Migrate old todos that don't have category
            this.todos = stored.map(todo => {
                if (!todo.category) {
                    return { ...todo, category: 'personal' };
                }
                return todo;
            });
        }

        // Load categories (or use defaults)
        const storedCategories = this.context.globalState.get<Category[]>(TodoTreeProvider.CATEGORIES_KEY);
        if (storedCategories && storedCategories.length > 0) {
            this.categories = storedCategories;
        } else {
            this.categories = [...TodoTreeProvider.DEFAULT_CATEGORIES];
            await this.saveCategories();
        }

        // Load visible categories (default to all visible)
        const storedVisible = this.context.globalState.get<string[]>(TodoTreeProvider.VISIBLE_CATEGORIES_KEY);
        if (storedVisible) {
            this.visibleCategories = new Set(storedVisible);
        } else {
            this.visibleCategories = new Set(this.categories.map(c => c.id));
            await this.saveVisibleCategories();
        }

        // Load show completed preference
        const showCompleted = this.context.globalState.get<boolean>(TodoTreeProvider.SHOW_COMPLETED_KEY);
        if (showCompleted !== undefined) {
            this.showCompleted = showCompleted;
        }
    }

    private async saveToStorage(): Promise<void> {
        await this.context.globalState.update(TodoTreeProvider.STORAGE_KEY, this.todos);
    }

    private async saveCategories(): Promise<void> {
        await this.context.globalState.update(TodoTreeProvider.CATEGORIES_KEY, this.categories);
    }

    private async saveVisibleCategories(): Promise<void> {
        const visibleArray = Array.from(this.visibleCategories);
        await this.context.globalState.update(TodoTreeProvider.VISIBLE_CATEGORIES_KEY, visibleArray);
    }
}
