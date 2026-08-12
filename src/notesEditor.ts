import * as vscode from 'vscode';

export async function showNotesEditor(notes: string): Promise<string | undefined> {
    return new Promise((resolve) => {
        const panel = vscode.window.createWebviewPanel(
            'scratchTodoNotes',
            'Edit Notes',
            vscode.ViewColumn.Beside,
            {
                enableScripts: true
            }
        );

        panel.webview.html = getWebviewContent(notes);

        // Handle messages from the webview
        panel.webview.onDidReceiveMessage(
            message => {
                switch (message.command) {
                    case 'save':
                        resolve(message.text);
                        panel.dispose();
                        return;
                    case 'cancel':
                        resolve(undefined);
                        panel.dispose();
                        return;
                }
            }
        );

        // Handle panel disposal
        panel.onDidDispose(() => {
            resolve(undefined);
        });
    });
}

function getWebviewContent(notes: string): string {
    const escapedNotes = notes.replace(/"/g, '&quot;').replace(/\n/g, '&#10;');

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Edit Notes</title>
    <style>
        body {
            padding: 20px;
            font-family: var(--vscode-font-family);
            color: var(--vscode-foreground);
            background-color: var(--vscode-editor-background);
        }
        textarea {
            width: 100%;
            min-height: 300px;
            padding: 10px;
            font-family: var(--vscode-editor-font-family);
            font-size: var(--vscode-editor-font-size);
            background-color: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border: 1px solid var(--vscode-input-border);
            resize: vertical;
            box-sizing: border-box;
        }
        textarea:focus {
            outline: 1px solid var(--vscode-focusBorder);
        }
        .buttons {
            margin-top: 15px;
            display: flex;
            gap: 10px;
        }
        button {
            padding: 8px 16px;
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            cursor: pointer;
            font-family: var(--vscode-font-family);
        }
        button:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
        button.secondary {
            background-color: var(--vscode-button-secondaryBackground);
            color: var(--vscode-button-secondaryForeground);
        }
        button.secondary:hover {
            background-color: var(--vscode-button-secondaryHoverBackground);
        }
        .hint {
            margin-bottom: 10px;
            font-size: 0.9em;
            opacity: 0.8;
        }
    </style>
</head>
<body>
    <div class="hint">Enter detailed notes for this todo item. Press Save when done, or close this tab to cancel.</div>
    <textarea id="notes" placeholder="Files, details, links, related issues, etc...">${escapedNotes}</textarea>
    <div class="buttons">
        <button id="save">Save</button>
        <button id="cancel" class="secondary">Cancel</button>
    </div>

    <script>
        const vscode = acquireVsCodeApi();
        const textarea = document.getElementById('notes');
        const saveBtn = document.getElementById('save');
        const cancelBtn = document.getElementById('cancel');

        // Focus textarea on load
        textarea.focus();
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);

        saveBtn.addEventListener('click', () => {
            vscode.postMessage({
                command: 'save',
                text: textarea.value
            });
        });

        cancelBtn.addEventListener('click', () => {
            vscode.postMessage({
                command: 'cancel'
            });
        });

        // Save on Ctrl+Enter
        textarea.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                vscode.postMessage({
                    command: 'save',
                    text: textarea.value
                });
            }
        });
    </script>
</body>
</html>`;
}
