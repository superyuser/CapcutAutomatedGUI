import * as fs from 'fs';
import * as path from 'path';
import { DefaultRuleset } from './rulesets/default';

/**
 * Prompt-to-Plan Converter
 * Parses natural language prompts and file inputs into structured timeline.json plans
 */

export interface TimelinePlan {
  metadata: {
    title: string;
    description: string;
    duration: number;
    fps: number;
    resolution: { width: number; height: number };
  };
  assets: Array<{
    id: string;
    type: 'video' | 'audio' | 'image';
    path: string;
    duration?: number;
    metadata?: any;
  }>;
  tracks: Array<{
    id: string;
    type: 'video' | 'audio';
    clips: Array<{
      assetId: string;
      startTime: number;
      endTime: number;
      sourceStart: number;
      sourceEnd: number;
      effects?: Array<{
        type: string;
        parameters?: any;
        startTime?: number;
        endTime?: number;
      }>;
    }>;
  }>;
  cuts: Array<{
    time: number;
    type: 'hard' | 'fade' | 'dissolve';
    reason: string;
  }>;
  transitions: Array<{
    type: string;
    startTime: number;
    duration: number;
    parameters?: any;
  }>;
  export: {
    format: string;
    quality: 'low' | 'medium' | 'high' | 'ultra';
    outputPath?: string;
  };
}

export class PromptToPlanner {
  private ruleset: DefaultRuleset;

  constructor() {
    this.ruleset = new DefaultRuleset();
  }

  /**
   * Generate a timeline plan from natural language prompt and selected files
   */
  async generatePlan(prompt: string, filePaths: string[]): Promise<TimelinePlan> {
    console.log('Generating plan from prompt:', prompt);
    console.log('Input files:', filePaths);

    // Analyze input files
    const assets = await this.analyzeAssets(filePaths);
    
    // Parse prompt for editing intentions
    const intentions = this.parsePrompt(prompt);
    
    // Apply ruleset to generate timeline structure
    const plan = this.buildTimeline(intentions, assets);
    
    return plan;
  }

  /**
   * Analyze input files to extract metadata and classify asset types
   */
  private async analyzeAssets(filePaths: string[]): Promise<TimelinePlan['assets']> {
    const assets: TimelinePlan['assets'] = [];

    for (const filePath of filePaths) {
      const ext = path.extname(filePath).toLowerCase();
      const basename = path.basename(filePath, ext);
      
      let type: 'video' | 'audio' | 'image';
      
      if (['.mp4', '.mov', '.avi', '.mkv', '.webm'].includes(ext)) {
        type = 'video';
      } else if (['.mp3', '.wav', '.aac', '.flac', '.ogg'].includes(ext)) {
        type = 'audio';
      } else if (['.jpg', '.jpeg', '.png', '.gif', '.bmp'].includes(ext)) {
        type = 'image';
      } else {
        console.warn(`Unknown file type: ${ext}, treating as video`);
        type = 'video';
      }

      assets.push({
        id: `asset_${assets.length + 1}`,
        type,
        path: filePath,
        duration: type === 'image' ? 5 : undefined, // Default 5s for images
        metadata: {
          filename: basename,
          extension: ext
        }
      });
    }

    return assets;
  }

  /**
   * Parse natural language prompt to extract editing intentions
   */
  private parsePrompt(prompt: string): any {
    const intentions = {
      duration: this.extractDuration(prompt),
      style: this.extractStyle(prompt),
      effects: this.extractEffects(prompt),
      music: this.extractMusicPreferences(prompt),
      cuts: this.extractCutPreferences(prompt)
    };

    console.log('Extracted intentions:', intentions);
    return intentions;
  }

  private extractDuration(prompt: string): number {
    // Look for duration patterns like "30 seconds", "2 minutes", "1:30"
    const patterns = [
      /(\d+)\s*seconds?/i,
      /(\d+)\s*mins?/i,
      /(\d+)\s*minutes?/i,
      /(\d+):(\d+)/
    ];

    for (const pattern of patterns) {
      const match = prompt.match(pattern);
      if (match) {
        if (pattern.source.includes(':')) {
          // mm:ss format
          return parseInt(match[1]) * 60 + parseInt(match[2]);
        } else if (match[0].toLowerCase().includes('min')) {
          return parseInt(match[1]) * 60;
        } else {
          return parseInt(match[1]);
        }
      }
    }

    return 60; // Default 1 minute
  }

  private extractStyle(prompt: string): string {
    const styles = ['highlight', 'montage', 'story', 'tutorial', 'vlog', 'music video'];
    for (const style of styles) {
      if (prompt.toLowerCase().includes(style)) {
        return style;
      }
    }
    return 'general';
  }

  private extractEffects(prompt: string): string[] {
    const effects = [];
    const effectKeywords = {
      'zoom': ['zoom', 'close-up', 'punch in'],
      'fade': ['fade', 'dissolve'],
      'speed': ['fast', 'slow', 'speed up', 'slow down'],
      'color': ['color', 'grade', 'filter', 'cinematic']
    };

    for (const [effect, keywords] of Object.entries(effectKeywords)) {
      if (keywords.some(keyword => prompt.toLowerCase().includes(keyword))) {
        effects.push(effect);
      }
    }

    return effects;
  }

  private extractMusicPreferences(prompt: string): any {
    return {
      syncToBeat: prompt.toLowerCase().includes('beat') || prompt.toLowerCase().includes('rhythm'),
      upbeat: prompt.toLowerCase().includes('upbeat') || prompt.toLowerCase().includes('energetic'),
      background: prompt.toLowerCase().includes('background music')
    };
  }

  private extractCutPreferences(prompt: string): any {
    return {
      frequency: prompt.toLowerCase().includes('fast cuts') ? 'high' : 
                 prompt.toLowerCase().includes('slow cuts') ? 'low' : 'medium',
      onBeat: prompt.toLowerCase().includes('cut on beat') || prompt.toLowerCase().includes('sync')
    };
  }

  /**
   * Build timeline structure using ruleset
   */
  private buildTimeline(intentions: any, assets: TimelinePlan['assets']): TimelinePlan {
    return this.ruleset.generateTimeline(intentions, assets);
  }

  /**
   * Save plan to JSON file
   */
  async savePlan(plan: TimelinePlan, outputPath: string): Promise<void> {
    const planJson = JSON.stringify(plan, null, 2);
    await fs.promises.writeFile(outputPath, planJson, 'utf8');
    console.log(`Plan saved to: ${outputPath}`);
  }
}
