import React, { useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * React overlay UI component - Provides interface for prompt input, file selection, and automation control
 * Features: Transparent design, file picker integration, real-time logging
 */

interface LogEntry {
  timestamp: string;
  level: 'info' | 'error' | 'success';
  message: string;
}

const OverlayUI: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const addLog = useCallback((level: LogEntry['level'], message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { timestamp, level, message }]);
  }, []);

  const handleSelectFiles = async () => {
    try {
      const files = await window.electronAPI.selectFiles();
      setSelectedFiles(files);
      addLog('info', `Selected ${files.length} file(s)`);
    } catch (error) {
      addLog('error', `Failed to select files: ${error}`);
    }
  };

  const handleRunAutomation = async () => {
    if (!prompt.trim()) {
      addLog('error', 'Please enter a prompt');
      return;
    }

    if (selectedFiles.length === 0) {
      addLog('error', 'Please select at least one file');
      return;
    }

    setIsRunning(true);
    addLog('info', 'Starting automation...');

    try {
      const result = await window.electronAPI.runAutomation(prompt, selectedFiles);
      
      if (result.success) {
        addLog('success', result.message);
      } else {
        addLog('error', result.message);
      }
    } catch (error) {
      addLog('error', `Automation failed: ${error}`);
    } finally {
      setIsRunning(false);
    }
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return (
    <div style={{ 
      color: 'white', 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      gap: '16px'
    }}>
      {/* Prompt Input */}
      <div>
        <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
          Editing Prompt
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your video edit (e.g., 'Create a 30-second highlight reel with upbeat music, cut on the beat')"
          style={{
            width: '100%',
            height: '80px',
            padding: '12px',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '8px',
            background: 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            fontSize: '14px',
            resize: 'vertical',
            fontFamily: 'inherit'
          }}
        />
      </div>

      {/* File Selection */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <label style={{ fontSize: '14px', fontWeight: '500' }}>
            Media Files ({selectedFiles.length})
          </label>
          <button
            onClick={handleSelectFiles}
            style={{
              padding: '6px 12px',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '6px',
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            Select Files
          </button>
        </div>
        
        {selectedFiles.length > 0 && (
          <div style={{
            maxHeight: '100px',
            overflowY: 'auto',
            padding: '8px',
            background: 'rgba(0, 0, 0, 0.2)',
            borderRadius: '6px',
            fontSize: '12px'
          }}>
            {selectedFiles.map((file, index) => (
              <div key={index} style={{ marginBottom: '4px', opacity: 0.8 }}>
                {file.split('\\').pop() || file.split('/').pop()}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={handleRunAutomation}
          disabled={isRunning}
          style={{
            flex: 1,
            padding: '12px',
            border: 'none',
            borderRadius: '8px',
            background: isRunning ? 'rgba(100, 100, 100, 0.5)' : 'rgba(0, 150, 255, 0.8)',
            color: 'white',
            fontSize: '14px',
            fontWeight: '500',
            cursor: isRunning ? 'not-allowed' : 'pointer'
          }}
        >
          {isRunning ? 'Running...' : 'Run Automation'}
        </button>
        
        <button
          onClick={clearLogs}
          style={{
            padding: '12px 16px',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '8px',
            background: 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            fontSize: '14px',
            cursor: 'pointer'
          }}
        >
          Clear Logs
        </button>
      </div>

      {/* Logs */}
      <div style={{ flex: 1, minHeight: '150px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
          Automation Log
        </label>
        <div style={{
          height: '150px',
          overflowY: 'auto',
          padding: '12px',
          background: 'rgba(0, 0, 0, 0.3)',
          borderRadius: '8px',
          fontSize: '12px',
          fontFamily: 'monospace'
        }}>
          {logs.length === 0 ? (
            <div style={{ opacity: 0.5 }}>No logs yet...</div>
          ) : (
            logs.map((log, index) => (
              <div
                key={index}
                style={{
                  marginBottom: '4px',
                  color: log.level === 'error' ? '#ff6b6b' : 
                         log.level === 'success' ? '#51cf66' : '#74c0fc'
                }}
              >
                <span style={{ opacity: 0.7 }}>[{log.timestamp}]</span> {log.message}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// Initialize React app
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<OverlayUI />);
}
