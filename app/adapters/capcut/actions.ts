import { Page } from 'playwright';
import { CapCutSelectors, SelectorUtils } from './selectors';

/**
 * CapCut Actions - Core GUI automation actions for CapCut Web
 * Implements high-level editing operations using Playwright
 */

export class CapCutActions {
  constructor(private page: Page) {}

  /**
   * Initialize CapCut session - navigate and handle login/setup
   */
  async initialize(): Promise<void> {
    console.log('Initializing CapCut session...');
    
    // Navigate to CapCut
    await this.page.goto('https://www.capcut.com', { waitUntil: 'networkidle' });
    
    // Handle potential login/skip screens
    try {
      await this.page.waitForSelector(CapCutSelectors.skipButton, { timeout: 5000 });
      await this.page.click(CapCutSelectors.skipButton);
    } catch {
      console.log('No skip button found, continuing...');
    }
    
    // Wait for main interface
    await this.page.waitForLoadState('networkidle');
    console.log('CapCut initialized');
  }

  /**
   * Create a new project
   */
  async createProject(title?: string): Promise<void> {
    console.log('Creating new project...');
    
    // Click create project button
    await this.page.click(CapCutSelectors.createProjectButton);
    
    // Set project title if provided
    if (title) {
      const titleInput = await this.page.waitForSelector(CapCutSelectors.projectTitle);
      await titleInput.fill(title);
    }
    
    // Wait for project to load
    await this.page.waitForSelector(CapCutSelectors.timeline, { timeout: 30000 });
    console.log('Project created successfully');
  }

  /**
   * Import media files to the project
   */
  async importMedia(filePaths: string[]): Promise<void> {
    console.log(`Importing ${filePaths.length} media files...`);
    
    // Click import button
    await this.page.click(CapCutSelectors.importButton);
    
    // Handle file upload
    const fileInput = await this.page.waitForSelector(CapCutSelectors.fileInput);
    await fileInput.setInputFiles(filePaths);
    
    // Wait for upload to complete
    await this.waitForUploadComplete();
    console.log('Media import completed');
  }

  /**
   * Place a clip on the timeline
   */
  async placeClip(mediaIndex: number, trackType: 'video' | 'audio', startTime: number): Promise<void> {
    console.log(`Placing clip ${mediaIndex} on ${trackType} track at ${startTime}s`);
    
    // Select media item from library
    const mediaItems = await this.page.$$(CapCutSelectors.mediaItem);
    if (mediaIndex >= mediaItems.length) {
      throw new Error(`Media item ${mediaIndex} not found`);
    }
    
    const mediaItem = mediaItems[mediaIndex];
    
    // Drag media to timeline
    const timeline = await this.page.$(CapCutSelectors.timeline);
    const track = trackType === 'video' 
      ? await this.page.$(CapCutSelectors.videoTrack)
      : await this.page.$(CapCutSelectors.audioTrack);
    
    if (!timeline || !track) {
      throw new Error('Timeline or track not found');
    }
    
    // Calculate drop position based on start time
    const timelineBox = await timeline.boundingBox();
    const trackBox = await track.boundingBox();
    
    if (!timelineBox || !trackBox) {
      throw new Error('Could not get timeline dimensions');
    }
    
    const dropX = timelineBox.x + (startTime * 50); // Approximate pixels per second
    const dropY = trackBox.y + (trackBox.height / 2);
    
    // Perform drag and drop
    await mediaItem.dragTo(this.page.locator('body'), {
      targetPosition: { x: dropX, y: dropY }
    });
    
    console.log('Clip placed successfully');
  }

  /**
   * Split a clip at a specific time
   */
  async splitAt(time: number): Promise<void> {
    console.log(`Splitting clip at ${time}s`);
    
    // Move playhead to split position
    await this.seekTo(time);
    
    // Click split tool
    await this.page.click(CapCutSelectors.splitTool);
    
    console.log('Clip split completed');
  }

  /**
   * Apply an effect to a clip
   */
  async applyEffect(effectName: string, clipIndex?: number): Promise<void> {
    console.log(`Applying effect: ${effectName}`);
    
    // Select clip if index provided
    if (clipIndex !== undefined) {
      const clips = await this.page.$$(CapCutSelectors.clipOnTimeline);
      if (clipIndex < clips.length) {
        await clips[clipIndex].click();
      }
    }
    
    // Open effects panel
    await this.page.click(CapCutSelectors.effectsTab);
    await this.page.waitForSelector(CapCutSelectors.effectsPanel);
    
    // Search and apply effect
    const effectSelector = SelectorUtils.withText(CapCutSelectors.effectItem, effectName);
    try {
      await this.page.click(effectSelector, { timeout: 5000 });
      console.log(`Effect ${effectName} applied`);
    } catch {
      console.warn(`Effect ${effectName} not found, skipping`);
    }
  }

  /**
   * Set volume for audio track
   */
  async setVolume(level: number, trackIndex: number = 0): Promise<void> {
    console.log(`Setting volume to ${level} for track ${trackIndex}`);
    
    // Select audio track
    const audioTracks = await this.page.$$(CapCutSelectors.audioTrack);
    if (trackIndex < audioTracks.length) {
      await audioTracks[trackIndex].click();
    }
    
    // Adjust volume slider
    const volumeSlider = await this.page.$(CapCutSelectors.volumeSlider);
    if (volumeSlider) {
      await volumeSlider.fill(level.toString());
    }
    
    console.log('Volume adjusted');
  }

  /**
   * Export the project
   */
  async exportProject(quality: string = 'high', format: string = 'mp4'): Promise<void> {
    console.log(`Exporting project in ${quality} quality as ${format}`);
    
    // Click export button
    await this.page.click(CapCutSelectors.exportButton);
    
    // Wait for export settings
    await this.page.waitForSelector(CapCutSelectors.exportSettings);
    
    // Set quality if selector exists
    try {
      await this.page.selectOption(CapCutSelectors.qualitySelect, quality);
    } catch {
      console.log('Quality selector not found, using default');
    }
    
    // Set format if selector exists
    try {
      await this.page.selectOption(CapCutSelectors.formatSelect, format);
    } catch {
      console.log('Format selector not found, using default');
    }
    
    // Start export
    await this.page.click(CapCutSelectors.exportConfirm);
    
    // Wait for export to complete (this could take a while)
    await this.waitForExportComplete();
    console.log('Export completed');
  }

  /**
   * Seek to a specific time in the timeline
   */
  async seekTo(time: number): Promise<void> {
    const timeline = await this.page.$(CapCutSelectors.timeline);
    if (!timeline) return;
    
    const timelineBox = await timeline.boundingBox();
    if (!timelineBox) return;
    
    const clickX = timelineBox.x + (time * 50); // Approximate pixels per second
    const clickY = timelineBox.y + (timelineBox.height / 2);
    
    await this.page.mouse.click(clickX, clickY);
  }

  /**
   * Wait for upload to complete
   */
  private async waitForUploadComplete(): Promise<void> {
    try {
      // Wait for loading spinner to disappear
      await this.page.waitForSelector(CapCutSelectors.loadingSpinner, { 
        state: 'detached', 
        timeout: 60000 
      });
    } catch {
      console.log('Upload timeout or no loading indicator found');
    }
    
    // Additional wait for media to appear in library
    await this.page.waitForTimeout(2000);
  }

  /**
   * Wait for export to complete
   */
  private async waitForExportComplete(): Promise<void> {
    try {
      // Wait for progress bar to appear and complete
      await this.page.waitForSelector(CapCutSelectors.progressBar, { timeout: 10000 });
      
      // Wait for export to finish (could be very long)
      await this.page.waitForSelector(CapCutSelectors.progressBar, { 
        state: 'detached', 
        timeout: 300000 // 5 minutes max
      });
    } catch {
      console.log('Export timeout or no progress indicator found');
    }
  }

  /**
   * Handle errors and retry operations
   */
  async handleError(operation: string, retryFn: () => Promise<void>): Promise<void> {
    try {
      await retryFn();
    } catch (error) {
      console.error(`Error in ${operation}:`, error);
      
      // Check for error messages and retry button
      const errorMsg = await this.page.$(CapCutSelectors.errorMessage);
      if (errorMsg) {
        const retryBtn = await this.page.$(CapCutSelectors.retryButton);
        if (retryBtn) {
          await retryBtn.click();
          await this.page.waitForTimeout(2000);
          await retryFn(); // Retry once
        }
      }
      
      throw error;
    }
  }
}
