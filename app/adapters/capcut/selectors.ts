/**
 * CapCut UI Selectors - Centralized selector map for CapCut Web UI elements
 * These selectors target the CapCut web interface for automation
 * Note: Selectors may need updates as CapCut UI changes
 */

export const CapCutSelectors = {
  // Authentication & Landing
  loginButton: '[data-testid="login-button"], .login-btn, button:has-text("Log in")',
  skipButton: 'button:has-text("Skip"), .skip-btn',
  
  // Project Creation
  createProjectButton: '[data-testid="create-project"], button:has-text("Create project"), .create-project-btn',
  newProjectButton: 'button:has-text("New project"), .new-project',
  projectTitle: 'input[placeholder*="project"], input[placeholder*="title"]',
  
  // Media Import
  importButton: '[data-testid="import"], button:has-text("Import"), .import-btn, .upload-btn',
  fileInput: 'input[type="file"]',
  uploadArea: '.upload-area, .drop-zone, [data-testid="upload-zone"]',
  mediaLibrary: '.media-library, .asset-panel, [data-testid="media-panel"]',
  
  // Timeline & Editing
  timeline: '.timeline, [data-testid="timeline"], .timeline-container',
  timelineTrack: '.timeline-track, .track, [data-testid="track"]',
  videoTrack: '.video-track, [data-testid="video-track"]',
  audioTrack: '.audio-track, [data-testid="audio-track"]',
  playhead: '.playhead, .scrubber, [data-testid="playhead"]',
  
  // Clips & Assets
  mediaItem: '.media-item, .asset-item, [data-testid="media-item"]',
  clipOnTimeline: '.timeline-clip, .clip, [data-testid="clip"]',
  selectedClip: '.timeline-clip.selected, .clip.selected, .selected-clip',
  
  // Tools & Actions
  splitTool: 'button:has-text("Split"), .split-btn, [data-testid="split"]',
  cutTool: 'button:has-text("Cut"), .cut-btn, [data-testid="cut"]',
  deleteTool: 'button:has-text("Delete"), .delete-btn, [data-testid="delete"]',
  
  // Effects & Filters
  effectsPanel: '.effects-panel, [data-testid="effects"], .effects-tab',
  effectsTab: 'button:has-text("Effects"), .effects-tab-btn',
  transitionsTab: 'button:has-text("Transitions"), .transitions-tab-btn',
  filtersTab: 'button:has-text("Filters"), .filters-tab-btn',
  effectItem: '.effect-item, .effect, [data-testid="effect"]',
  
  // Audio Controls
  audioPanel: '.audio-panel, [data-testid="audio"], .audio-tab',
  volumeSlider: '.volume-slider, input[type="range"][aria-label*="volume"]',
  muteButton: 'button:has-text("Mute"), .mute-btn, [data-testid="mute"]',
  
  // Export
  exportButton: 'button:has-text("Export"), .export-btn, [data-testid="export"]',
  exportSettings: '.export-settings, .export-panel, [data-testid="export-settings"]',
  qualitySelect: 'select[aria-label*="quality"], .quality-select',
  formatSelect: 'select[aria-label*="format"], .format-select',
  exportConfirm: 'button:has-text("Start export"), .export-confirm, [data-testid="export-confirm"]',
  
  // Navigation & UI
  previewPlayer: '.preview-player, .player, [data-testid="player"]',
  playButton: 'button:has-text("Play"), .play-btn, [data-testid="play"]',
  pauseButton: 'button:has-text("Pause"), .pause-btn, [data-testid="pause"]',
  
  // Context Menus
  contextMenu: '.context-menu, .right-click-menu, [data-testid="context-menu"]',
  contextMenuItem: '.context-menu-item, .menu-item',
  
  // Loading & Progress
  loadingSpinner: '.loading, .spinner, [data-testid="loading"]',
  progressBar: '.progress-bar, .progress, [data-testid="progress"]',
  
  // Notifications & Dialogs
  notification: '.notification, .toast, .alert, [data-testid="notification"]',
  dialog: '.dialog, .modal, [data-testid="dialog"]',
  dialogClose: '.dialog-close, .modal-close, button:has-text("Close")',
  dialogConfirm: '.dialog-confirm, .modal-confirm, button:has-text("Confirm")',
  
  // Error States
  errorMessage: '.error, .error-message, [data-testid="error"]',
  retryButton: 'button:has-text("Retry"), .retry-btn, [data-testid="retry"]'
};

/**
 * Selector utility functions
 */
export class SelectorUtils {
  /**
   * Get multiple selector options for an element (fallback chain)
   */
  static getSelector(key: keyof typeof CapCutSelectors): string {
    return CapCutSelectors[key];
  }
  
  /**
   * Build a selector for nth item in a list
   */
  static nthItem(baseSelector: string, index: number): string {
    return `${baseSelector}:nth-child(${index + 1})`;
  }
  
  /**
   * Build a selector for item containing specific text
   */
  static withText(baseSelector: string, text: string): string {
    return `${baseSelector}:has-text("${text}")`;
  }
  
  /**
   * Build a selector for visible elements only
   */
  static visible(baseSelector: string): string {
    return `${baseSelector}:visible`;
  }
}
