import * as vscode from 'vscode';
import { TodoTreeProvider, TodoItem } from './todoTreeProvider';
import { showNotesEditor } from './notesEditor';

export function activate(context: vscode.ExtensionContext) {
    console.log('Scratch Todo extension is now active');

    // Create the tree data provider
    const todoProvider = new TodoTreeProvider(context);

    // Set initial context state for showing completed items
    vscode.commands.executeCommand('setContext', 'scratchTodo.showingCompleted', todoProvider.getShowCompleted());

    // Register the tree view
    const treeView = vscode.window.createTreeView('scratchTodoView', {
        treeDataProvider: todoProvider,
        showCollapseAll: true
    });

    // Register commands
    context.subscriptions.push(
        vscode.commands.registerCommand('scratchTodo.addTodo', async () => {
            // First select category
            const categories = todoProvider.getCategories();
            const categoryItems = categories.map(cat => ({
                label: `$(${cat.icon}) ${cat.name}`,
                description: cat.id,
                category: cat
            }));

            const selectedCategory = await vscode.window.showQuickPick(categoryItems, {
                placeHolder: 'Select category for this todo'
            });

            if (!selectedCategory) {
                return;
            }

            // Then enter todo text
            const text = await vscode.window.showInputBox({
                prompt: `Enter todo item for ${selectedCategory.category.name}`,
                placeHolder: 'What do you need to do?',
                validateInput: (value) => {
                    if (!value || value.trim().length === 0) {
                        return 'Todo text cannot be empty';
                    }
                    if (value.length > 200) {
                        return `Todo text too long (${value.length}/200 characters)`;
                    }
                    return null;
                }
            });

            if (text) {
                try {
                    await todoProvider.addTodo(text.trim(), selectedCategory.category.id);
                    vscode.window.showInformationMessage('Todo added!');
                } catch (error) {
                    vscode.window.showErrorMessage(error instanceof Error ? error.message : 'Failed to add todo');
                }
            }
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('scratchTodo.toggleComplete', async (item: TodoItem) => {
            await todoProvider.toggleComplete(item.id);
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('scratchTodo.removeTodo', async (item: TodoItem) => {
            const confirm = await vscode.window.showWarningMessage(
                `Remove "${item.text}"?`,
                { modal: true },
                'Remove'
            );

            if (confirm === 'Remove') {
                await todoProvider.removeTodo(item.id);
                vscode.window.showInformationMessage('Todo removed');
            }
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('scratchTodo.toggleShowCompleted', async () => {
            const newState = await todoProvider.toggleShowCompleted();
            // Update context for icon change
            await vscode.commands.executeCommand('setContext', 'scratchTodo.showingCompleted', newState);
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('scratchTodo.editNotes', async (item: TodoItem) => {
            const notes = await showNotesEditor(item.notes || '');

            if (notes !== undefined) {
                const trimmedNotes = notes.trim();
                try {
                    await todoProvider.updateNotes(item.id, trimmedNotes);
                    if (trimmedNotes) {
                        vscode.window.showInformationMessage('Notes saved');
                    } else {
                        vscode.window.showInformationMessage('Notes cleared');
                    }
                } catch (error) {
                    vscode.window.showErrorMessage(error instanceof Error ? error.message : 'Failed to save notes');
                }
            }
        })
    );

    // Category management commands
    context.subscriptions.push(
        vscode.commands.registerCommand('scratchTodo.manageCategories', async () => {
            const categories = todoProvider.getCategories();
            const actions = [
                { label: '$(add) Add New Category', action: 'add' },
                { label: '$(trash) Remove Category', action: 'remove' },
                ...categories.map(cat => ({
                    label: `$(${cat.icon}) ${cat.name}`,
                    description: cat.id,
                    action: 'view',
                    category: cat
                }))
            ];

            const selected = await vscode.window.showQuickPick(actions, {
                placeHolder: 'Manage Categories'
            });

            if (!selected) {
                return;
            }

            if (selected.action === 'add') {
                const name = await vscode.window.showInputBox({
                    prompt: 'Enter category name',
                    placeHolder: 'e.g., Work, Home, Personal'
                });

                if (!name) {
                    return;
                }

                const icon = await vscode.window.showInputBox({
                    prompt: 'Enter icon name (see VS Code icon reference)',
                    placeHolder: 'e.g., briefcase, home, person',
                    value: 'tag'
                });

                if (!icon) {
                    return;
                }

                try {
                    await todoProvider.addCategory(name, icon);
                    vscode.window.showInformationMessage(`Category "${name}" added!`);
                } catch (error) {
                    vscode.window.showErrorMessage(error instanceof Error ? error.message : 'Failed to add category');
                }
            } else if (selected.action === 'remove') {
                const categoryItems = categories.map(cat => ({
                    label: `$(${cat.icon}) ${cat.name}`,
                    description: cat.id,
                    category: cat
                }));

                const toRemove = await vscode.window.showQuickPick(categoryItems, {
                    placeHolder: 'Select category to remove'
                });

                if (!toRemove) {
                    return;
                }

                const confirm = await vscode.window.showWarningMessage(
                    `Remove category "${toRemove.category.name}"?`,
                    { modal: true },
                    'Remove'
                );

                if (confirm === 'Remove') {
                    try {
                        await todoProvider.removeCategory(toRemove.category.id);
                        vscode.window.showInformationMessage(`Category "${toRemove.category.name}" removed`);
                    } catch (error) {
                        vscode.window.showErrorMessage(error instanceof Error ? error.message : 'Failed to remove category');
                    }
                }
            }
        })
    );

    // Filter by category command
    context.subscriptions.push(
        vscode.commands.registerCommand('scratchTodo.filterCategories', async () => {
            const categories = todoProvider.getCategories();
            const visibleCategories = todoProvider.getVisibleCategories();

            const items = categories.map(cat => ({
                label: `$(${cat.icon}) ${cat.name}`,
                description: cat.id,
                picked: visibleCategories.includes(cat.id),
                category: cat
            }));

            const selected = await vscode.window.showQuickPick(items, {
                placeHolder: 'Select categories to show (ESC to show all)',
                canPickMany: true
            });

            if (selected) {
                const selectedIds = selected.map(item => item.category.id);
                await todoProvider.setVisibleCategories(selectedIds);
                vscode.window.showInformationMessage(`Showing ${selectedIds.length} categories`);
            }
        })
    );

    // Export command
    context.subscriptions.push(
        vscode.commands.registerCommand('scratchTodo.export', async () => {
            const exportData = todoProvider.exportTodos();
            const uri = await vscode.window.showSaveDialog({
                filters: { 'JSON': ['json'] },
                defaultUri: vscode.Uri.file(`scratch-todo-export-${new Date().toISOString().split('T')[0]}.json`)
            });

            if (uri) {
                await vscode.workspace.fs.writeFile(uri, Buffer.from(exportData, 'utf8'));
                vscode.window.showInformationMessage(`Todos exported to ${uri.fsPath}`);
            }
        })
    );

    // Import command
    context.subscriptions.push(
        vscode.commands.registerCommand('scratchTodo.import', async () => {
            const mode = await vscode.window.showQuickPick([
                { label: 'Merge', description: 'Add imported todos to existing ones', value: 'merge' },
                { label: 'Replace', description: 'Replace all existing todos (CAUTION)', value: 'replace' }
            ], {
                placeHolder: 'Select import mode'
            });

            if (!mode) {
                return;
            }

            const uris = await vscode.window.showOpenDialog({
                filters: { 'JSON': ['json'] },
                canSelectMany: false
            });

            if (!uris || uris.length === 0) {
                return;
            }

            try {
                const fileContent = await vscode.workspace.fs.readFile(uris[0]);
                const jsonData = Buffer.from(fileContent).toString('utf8');
                const result = await todoProvider.importTodos(jsonData, mode.value as 'merge' | 'replace');

                let message = `Imported ${result.imported} todos`;
                if (result.errors.length > 0) {
                    message += ` (${result.errors.length} errors)`;
                }

                vscode.window.showInformationMessage(message);

                if (result.errors.length > 0) {
                    const showErrors = await vscode.window.showWarningMessage(
                        `Import had ${result.errors.length} errors`,
                        'Show Details'
                    );
                    if (showErrors) {
                        vscode.window.showErrorMessage(result.errors.join('\n'));
                    }
                }
            } catch (error) {
                vscode.window.showErrorMessage(error instanceof Error ? error.message : 'Failed to import');
            }
        })
    );

    context.subscriptions.push(treeView);
}

export function deactivate() {}
