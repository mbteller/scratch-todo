# Installing Scratch Todo Extension

## On Your Other Workstation

You have three options to install this extension on another machine:

### Option 1: Install from .vsix File (Recommended)

1. **Copy the file** `scratch-todo-0.0.1.vsix` to your other workstation (via USB drive, network share, email, etc.)

2. **Install in VS Code**:
   - Open VS Code
   - Go to Extensions view (`Ctrl+Shift+X` or `Cmd+Shift+X` on Mac)
   - Click the `...` menu (three dots) at the top of the Extensions panel
   - Select **"Install from VSIX..."**
   - Browse to and select `scratch-todo-0.0.1.vsix`
   - VS Code will install it and prompt you to reload

3. **Alternative command-line installation**:
   ```bash
   code --install-extension scratch-todo-0.0.1.vsix
   ```

### Option 2: Share via Network/Cloud

1. Upload `scratch-todo-0.0.1.vsix` to a shared location (Google Drive, Dropbox, network share, etc.)
2. Download on your other workstation
3. Follow Option 1 steps to install

### Option 3: Build from Source

1. Copy this entire project folder to your other workstation
2. Open the folder in VS Code
3. Run:
   ```bash
   npm install
   npm run compile
   npx @vscode/vsce package
   code --install-extension scratch-todo-0.0.1.vsix
   ```

## Updating the Extension

When you make changes:

1. Update the version in `package.json` (e.g., `0.0.2`)
2. Run `npm run compile`
3. Run `npx @vscode/vsce package`
4. Install the new `.vsix` file (it will replace the old version)

## Uninstalling

- In VS Code Extensions view, find "Scratch Todo" and click Uninstall
- Or via command line: `code --uninstall-extension local.scratch-todo`

## Your Data

Your todos are stored in VS Code's global storage, so:
- They persist even if you uninstall/reinstall the extension
- They're separate from the extension code
- If you enable VS Code Settings Sync, they'll sync across machines automatically
