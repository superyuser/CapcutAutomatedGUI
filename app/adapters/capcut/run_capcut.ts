import { chromium, Browser, Page } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';
import { CapCutActions } from './actions';
import { TimelinePlan } from '../../planner/prompt_to_plan';

/**
 * CapCut Automation Runner - Playwright automation runner for CapCut Web
 * Executes timeline plans by automating the CapCut web interface
 */

export class CapCutRunner {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private actions: CapCutActions | null = null;

  /**
   * Initialize browser and CapCut session
   */
  async initialize(): Promise<void> {
    console.log('Starting CapCut automation runner...');
    
    // Launch browser
    this.browser = await chromium.launch({
      headless: false, // Show browser for debugging
      args: [
        '--no-sandbox',
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor',
        '--start-maximized'
      ]
    });
    
    // Create page
    this.page = await this.browser.newPage();
    
    // Set viewport
    await this.page.setViewportSize({ width: 1920, height: 1080 });
    
    // Initialize actions
    this.actions = new CapCutActions(this.page);
    
    // Initialize CapCut
    await this.actions.initialize();
  }

  /**
   * Execute a timeline plan
   */
  async executePlan(plan: TimelinePlan): Promise<void> {
    if (!this.actions) {
      throw new Error('Runner not initialized');
    }

    console.log('Executing timeline plan:', plan.metadata.title);

    try {
      // Step 1: Create project
      await this.actions.createProject(plan.metadata.title);

      // Step 2: Import media assets
      const filePaths = plan.assets.map(asset => asset.path);
      await this.actions.importMedia(filePaths);

      // Step 3: Place clips on timeline
      await this.placeClipsOnTimeline(plan);

      // Step 4: Apply cuts
      await this.applyCuts(plan);

      // Step 5: Apply effects
      await this.applyEffects(plan);

      // Step 6: Set audio levels
      await this.configureAudio(plan);

      // Step 7: Export project
      await this.actions.exportProject(plan.export.quality, plan.export.format);

      console.log('Timeline plan executed successfully!');

    } catch (error) {
      console.error('Error executing plan:', error);
      throw error;
    }
  }

  /**
   * Place clips on timeline according to plan
   */
  private async placeClipsOnTimeline(plan: TimelinePlan): Promise<void> {
    console.log('Placing clips on timeline...');

    for (const track of plan.tracks) {
      for (const clip of track.clips) {
        // Find asset index
        const assetIndex = plan.assets.findIndex(asset => asset.id === clip.assetId);
        if (assetIndex === -1) {
          console.warn(`Asset ${clip.assetId} not found, skipping clip`);
          continue;
        }

        // Place clip on appropriate track
        await this.actions!.placeClip(
          assetIndex,
          track.type as 'video' | 'audio',
          clip.startTime
        );
      }
    }
  }

  /**
   * Apply cuts according to plan
   */
  private async applyCuts(plan: TimelinePlan): Promise<void> {
    console.log('Applying cuts...');

    // Sort cuts by time to apply in order
    const sortedCuts = [...plan.cuts].sort((a, b) => a.time - b.time);

    for (const cut of sortedCuts) {
      await this.actions!.splitAt(cut.time);
      
      // Add small delay between cuts
      await this.page!.waitForTimeout(500);
    }
  }

  /**
   * Apply effects to clips
   */
  private async applyEffects(plan: TimelinePlan): Promise<void> {
    console.log('Applying effects...');

    for (const track of plan.tracks) {
      for (let i = 0; i < track.clips.length; i++) {
        const clip = track.clips[i];
        
        if (clip.effects && clip.effects.length > 0) {
          for (const effect of clip.effects) {
            await this.actions!.applyEffect(effect.type, i);
            
            // Add delay between effects
            await this.page!.waitForTimeout(1000);
          }
        }
      }
    }
  }

  /**
   * Configure audio levels and settings
   */
  private async configureAudio(plan: TimelinePlan): Promise<void> {
    console.log('Configuring audio...');

    const audioTracks = plan.tracks.filter(track => track.type === 'audio');
    
    for (let i = 0; i < audioTracks.length; i++) {
      const track = audioTracks[i];
      
      for (const clip of track.clips) {
        if (clip.effects) {
          const volumeEffect = clip.effects.find(effect => effect.type === 'volume');
          if (volumeEffect && volumeEffect.parameters?.level) {
            await this.actions!.setVolume(volumeEffect.parameters.level * 100, i);
          }
        }
      }
    }
  }

  /**
   * Clean up resources
   */
  async cleanup(): Promise<void> {
    console.log('Cleaning up CapCut runner...');
    
    if (this.page) {
      await this.page.close();
    }
    
    if (this.browser) {
      await this.browser.close();
    }
  }

  /**
   * Run automation from plan file
   */
  static async runFromFile(planPath: string): Promise<void> {
    const runner = new CapCutRunner();
    
    try {
      // Load plan
      const planContent = await fs.promises.readFile(planPath, 'utf8');
      const plan: TimelinePlan = JSON.parse(planContent);
      
      // Initialize and execute
      await runner.initialize();
      await runner.executePlan(plan);
      
    } catch (error) {
      console.error('Failed to run automation:', error);
      throw error;
    } finally {
      await runner.cleanup();
    }
  }
}

// CLI entry point for standalone execution
if (require.main === module) {
  const planPath = process.argv[2];
  
  if (!planPath) {
    console.error('Usage: ts-node run_capcut.ts <plan-file.json>');
    process.exit(1);
  }
  
  if (!fs.existsSync(planPath)) {
    console.error(`Plan file not found: ${planPath}`);
    process.exit(1);
  }
  
  CapCutRunner.runFromFile(planPath)
    .then(() => {
      console.log('Automation completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Automation failed:', error);
      process.exit(1);
    });
}
