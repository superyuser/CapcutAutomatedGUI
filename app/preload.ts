import { contextBridge, ipcRenderer } from 'electron';

/**
 * Preload script - Secure IPC bridge between renderer and main process
 * Exposes safe APIs to renderer while maintaining security isolation
 */

// Define the API interface for type safety
export interface ElectronAPI {
  selectFiles: () => Promise<string[]>;
  runAutomation: (prompt: string, files: string[]) => Promise<{ success: boolean; message: string }>;
  hideOverlay: () => Promise<void>;
}

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  selectFiles: () => ipcRenderer.invoke('select-files'),
  runAutomation: (prompt: string, files: string[]) => 
    ipcRenderer.invoke('run-automation', prompt, files),
  hideOverlay: () => ipcRenderer.invoke('hide-overlay'),
} as ElectronAPI);

// Type declaration for global window object
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
