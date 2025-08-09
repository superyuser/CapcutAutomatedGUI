# CapCut Automation Overlay

A prompt-driven video editing automation tool that creates an overlay interface for automating CapCut Web through natural language prompts.

## Features

- **Transparent Overlay UI**: Always-on-top, frameless window with Ctrl+Space toggle
- **Natural Language Processing**: Convert editing prompts into structured timeline plans
- **CapCut Web Automation**: Automated video editing using Playwright
- **Secure Architecture**: Electron with contextIsolation and preload security
- **Extensible Rulesets**: Customizable editing logic and effects

## Project Structure

```
.
├── app/
│   ├── main.ts                 # Electron main process
│   ├── preload.ts              # Secure IPC bridge
│   ├── renderer/
│   │   ├── index.html          # Overlay UI host
│   │   ├── ui.tsx              # React overlay interface
│   ├── planner/
│   │   ├── prompt_to_plan.ts   # Prompt parser and plan generator
│   │   ├── rulesets/
│   │   │   └── default.ts      # Default editing rules
│   ├── adapters/
│   │   ├── capcut/
│   │   │   ├── run_capcut.ts   # Playwright automation runner
│   │   │   ├── actions.ts      # Core CapCut GUI actions
│   │   │   ├── selectors.ts    # UI element selectors
│   ├── plans/
│   │   ├── timeline.schema.json # Timeline plan JSON schema
├── package.json
├── playwright.config.ts
├── tsconfig.json
└── README.md
```

## Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Install Playwright Browsers**
   ```bash
   npx playwright install chromium
   ```

## Usage

### Development Mode

Start the overlay in development mode with hot-reload:

```bash
npm run dev
```

- Press **Ctrl+Space** to toggle the overlay
- Enter your editing prompt (e.g., "Create a 30-second highlight reel with upbeat music")
- Select your media files
- Click "Run Automation"

### Standalone CapCut Automation

Run CapCut automation directly with a plan file:

```bash
npm run capcut path/to/timeline.json
```

### Building for Production

```bash
npm run build
npm start
```

## How It Works

### 1. Prompt Processing
The system parses natural language prompts to extract:
- Target duration
- Editing style (highlight, montage, story, etc.)
- Effects preferences
- Music synchronization
- Cut frequency

### 2. Plan Generation
Creates a structured JSON plan following the timeline schema:
- Asset management and metadata
- Track layout (video/audio)
- Cut points and transitions
- Effects and parameters
- Export settings

### 3. CapCut Automation
Uses Playwright to automate CapCut Web:
- Project creation and media import
- Timeline clip placement
- Automated cutting and splitting
- Effect application
- Export configuration

## Example Prompts

- `"Create a 30-second highlight reel with fast cuts and upbeat music"`
- `"Make a 2-minute story montage with smooth transitions and background music"`
- `"Generate a music video that cuts on the beat with zoom effects"`
- `"Create a tutorial edit with slow pacing and clear audio"`

## Configuration

### Editing Rulesets

Customize editing behavior by modifying `app/planner/rulesets/default.ts`:

```typescript
// Adjust cut frequency
cutInterval = 2; // Every 2 seconds for fast cuts

// Modify effect application
if (intentions.style === 'highlight') {
  effects.push({ type: 'zoom', parameters: { scale: 1.2 } });
}
```

### CapCut Selectors

Update UI selectors in `app/adapters/capcut/selectors.ts` if CapCut's interface changes:

```typescript
export const CapCutSelectors = {
  importButton: '[data-testid="import"], button:has-text("Import")',
  // ... other selectors
};
```

## Security

The application follows Electron security best practices:
- **Context Isolation**: Renderer process is isolated from Node.js
- **Preload Script**: Secure IPC communication bridge
- **No Remote Module**: Disabled for security
- **No Node Integration**: Renderer cannot access Node.js directly

## Troubleshooting

### Common Issues

1. **CapCut Selectors Not Working**
   - CapCut may have updated their UI
   - Update selectors in `selectors.ts`
   - Check browser console for element inspection

2. **File Upload Fails**
   - Ensure file paths are accessible
   - Check file format compatibility
   - Verify browser permissions

3. **Automation Timeout**
   - Increase timeout values in `playwright.config.ts`
   - Check internet connection
   - Verify CapCut website accessibility

### Debug Mode

Run with debug logging:
```bash
DEBUG=* npm run dev
```

Open DevTools in the overlay for debugging:
- Development mode automatically opens DevTools
- Check console for error messages and automation logs

## Development

### Adding New Effects

1. Update the timeline schema in `plans/timeline.schema.json`
2. Add effect logic to `planner/rulesets/default.ts`
3. Implement effect application in `adapters/capcut/actions.ts`

### Extending Prompt Parsing

Modify `planner/prompt_to_plan.ts` to recognize new keywords and patterns:

```typescript
private extractNewFeature(prompt: string): any {
  // Add custom parsing logic
  return prompt.toLowerCase().includes('new-feature');
}
```

### Custom Rulesets

Create new rulesets by extending the base class:

```typescript
export class CustomRuleset extends DefaultRuleset {
  generateTimeline(intentions: any, assets: any[]): TimelinePlan {
    // Custom timeline generation logic
  }
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with various prompts and file types
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Disclaimer

This tool automates CapCut Web through browser automation. It may break if CapCut updates their interface. Use responsibly and in accordance with CapCut's terms of service.
