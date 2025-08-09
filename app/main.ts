import { app, BrowserWindow, globalShortcut, ipcMain, dialog } from 'electron';
import * as path from 'path';

/**
 * Electron main process - Creates overlay window, handles hotkeys, and IPC communication
 * Security: Uses contextIsolation and preload script for secure renderer communication
 */

let overlayWindow: BrowserWindow | null = null;
let isOverlayVisible = false;

function createOverlayWindow(): void {
  overlayWindow = new BrowserWindow({
    width: 800,
    height: 600,
    frame: false, // Frameless window
    transparent: true, // Transparent background
    alwaysOnTop: true, // Always on top
    skipTaskbar: true, // Don't show in taskbar
    resizable: true,
    movable: true,
    webPreferences: {
      contextIsolation: true, // Security: Isolate context
      enableRemoteModule: false, // Security: Disable remote module
      nodeIntegration: false, // Security: Disable node integration in renderer
      preload: path.join(__dirname, 'preload.js'), // Secure IPC bridge
    },
  });

  // Load the overlay UI
  overlayWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // Hide initially
  overlayWindow.hide();

  // Handle window closed
  overlayWindow.on('closed', () => {
    overlayWindow = null;
  });

  // Development: Open DevTools
  if (process.env.NODE_ENV === 'development') {
    overlayWindow.webContents.openDevTools();
  }
}

function toggleOverlay(): void {
  if (!overlayWindow) return;

  if (isOverlayVisible) {
    overlayWindow.hide();
    isOverlayVisible = false;
  } else {
    overlayWindow.show();
    overlayWindow.focus();
    isOverlayVisible = true;
  }
}

// App event handlers
app.whenReady().then(() => {
  createOverlayWindow();

  // Register global hotkey: Ctrl+Space
  const ret = globalShortcut.register('CommandOrControl+Space', () => {
    toggleOverlay();
  });

  if (!ret) {
    console.log('Failed to register global shortcut');
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createOverlayWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  // Unregister all shortcuts
  globalShortcut.unregisterAll();
});

// IPC Handlers for renderer communication
ipcMain.handle('select-files', async () => {
  const result = await dialog.showOpenDialog(overlayWindow!, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Media Files', extensions: ['mp4', 'mov', 'avi', 'mp3', 'wav', 'jpg', 'png'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  return result.filePaths;
});

ipcMain.handle('run-automation', async (event, prompt: string, files: string[]) => {
  // TODO: Implement automation pipeline
  // 1. Generate plan from prompt and files using planner
  // 2. Execute CapCut automation with the plan
  console.log('Running automation with:', { prompt, files });
  
  try {
    // Placeholder for automation logic
    return { success: true, message: 'Automation completed successfully' };
  } catch (error) {
    console.error('Automation failed:', error);
    return { success: false, message: `Automation failed: ${error}` };
  }
});

ipcMain.handle('hide-overlay', () => {
  if (overlayWindow) {
    overlayWindow.hide();
    isOverlayVisible = false;
  }
});
