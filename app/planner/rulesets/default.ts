import { TimelinePlan } from '../prompt_to_plan';

/**
 * Default Ruleset - Simple keyword-based rules for cut density, effects, and timeline generation
 * Provides baseline editing logic that can be extended or replaced
 */

export class DefaultRuleset {
  /**
   * Generate timeline from intentions and assets using default rules
   */
  generateTimeline(intentions: any, assets: TimelinePlan['assets']): TimelinePlan {
    const videoAssets = assets.filter(a => a.type === 'video');
    const audioAssets = assets.filter(a => a.type === 'audio');
    const imageAssets = assets.filter(a => a.type === 'image');

    // Create base timeline structure
    const plan: TimelinePlan = {
      metadata: {
        title: `Generated Edit - ${new Date().toISOString().split('T')[0]}`,
        description: 'Auto-generated timeline from prompt',
        duration: intentions.duration || 60,
        fps: 30,
        resolution: { width: 1920, height: 1080 }
      },
      assets,
      tracks: [],
      cuts: [],
      transitions: [],
      export: {
        format: 'mp4',
        quality: 'high'
      }
    };

    // Generate video track
    if (videoAssets.length > 0) {
      plan.tracks.push(this.generateVideoTrack(videoAssets, intentions, plan.metadata.duration));
    }

    // Generate audio track
    if (audioAssets.length > 0) {
      plan.tracks.push(this.generateAudioTrack(audioAssets, intentions, plan.metadata.duration));
    }

    // Generate cuts based on style and preferences
    plan.cuts = this.generateCuts(intentions, plan.metadata.duration);

    // Generate transitions
    plan.transitions = this.generateTransitions(intentions, plan.cuts);

    return plan;
  }

  /**
   * Generate video track with clips and effects
   */
  private generateVideoTrack(videoAssets: TimelinePlan['assets'], intentions: any, totalDuration: number): TimelinePlan['tracks'][0] {
    const clips = [];
    const clipDuration = totalDuration / videoAssets.length;

    for (let i = 0; i < videoAssets.length; i++) {
      const asset = videoAssets[i];
      const startTime = i * clipDuration;
      const endTime = (i + 1) * clipDuration;

      const clip = {
        assetId: asset.id,
        startTime,
        endTime,
        sourceStart: 0,
        sourceEnd: clipDuration,
        effects: this.generateEffectsForClip(intentions, i)
      };

      clips.push(clip);
    }

    return {
      id: 'video_track_1',
      type: 'video',
      clips
    };
  }

  /**
   * Generate audio track
   */
  private generateAudioTrack(audioAssets: TimelinePlan['assets'], intentions: any, totalDuration: number): TimelinePlan['tracks'][0] {
    const clips = [];
    
    // Use first audio asset as background music
    if (audioAssets.length > 0) {
      const asset = audioAssets[0];
      clips.push({
        assetId: asset.id,
        startTime: 0,
        endTime: totalDuration,
        sourceStart: 0,
        sourceEnd: totalDuration,
        effects: [
          {
            type: 'volume',
            parameters: { level: intentions.music?.background ? 0.3 : 0.7 }
          }
        ]
      });
    }

    return {
      id: 'audio_track_1',
      type: 'audio',
      clips
    };
  }

  /**
   * Generate effects for individual clips based on intentions
   */
  private generateEffectsForClip(intentions: any, clipIndex: number): any[] {
    const effects = [];

    // Add zoom effect for highlight reels
    if (intentions.style === 'highlight' && clipIndex % 2 === 0) {
      effects.push({
        type: 'zoom',
        parameters: { scale: 1.1, duration: 0.5 }
      });
    }

    // Add speed effects
    if (intentions.effects?.includes('speed')) {
      const speedFactor = intentions.style === 'highlight' ? 1.2 : 0.8;
      effects.push({
        type: 'speed',
        parameters: { factor: speedFactor }
      });
    }

    // Add color grading
    if (intentions.effects?.includes('color')) {
      effects.push({
        type: 'color_grade',
        parameters: { 
          brightness: 0.1, 
          contrast: 0.15, 
          saturation: 0.2 
        }
      });
    }

    return effects;
  }

  /**
   * Generate cuts based on style and beat sync preferences
   */
  private generateCuts(intentions: any, duration: number): TimelinePlan['cuts'] {
    const cuts = [];
    
    // Determine cut frequency
    let cutInterval: number;
    switch (intentions.cuts?.frequency) {
      case 'high':
        cutInterval = 2; // Every 2 seconds
        break;
      case 'low':
        cutInterval = 8; // Every 8 seconds
        break;
      default:
        cutInterval = 4; // Every 4 seconds
    }

    // Generate cuts at intervals
    for (let time = cutInterval; time < duration; time += cutInterval) {
      cuts.push({
        time,
        type: 'hard',
        reason: intentions.cuts?.onBeat ? 'beat_sync' : 'pacing'
      });
    }

    // Add beat-synced cuts if music preferences indicate it
    if (intentions.music?.syncToBeat) {
      // Assume 120 BPM for beat sync (0.5 seconds per beat)
      const beatInterval = 0.5;
      for (let time = beatInterval; time < duration; time += beatInterval * 4) { // Every 4 beats
        if (!cuts.some(cut => Math.abs(cut.time - time) < 0.1)) {
          cuts.push({
            time,
            type: 'hard',
            reason: 'beat_sync'
          });
        }
      }
    }

    return cuts.sort((a, b) => a.time - b.time);
  }

  /**
   * Generate transitions between cuts
   */
  private generateTransitions(intentions: any, cuts: TimelinePlan['cuts']): TimelinePlan['transitions'] {
    const transitions = [];

    // Add fade transitions for smoother styles
    if (intentions.style === 'story' || intentions.effects?.includes('fade')) {
      for (const cut of cuts) {
        if (cut.type === 'hard') {
          transitions.push({
            type: 'crossfade',
            startTime: cut.time - 0.25,
            duration: 0.5,
            parameters: { curve: 'smooth' }
          });
        }
      }
    }

    return transitions;
  }
}
