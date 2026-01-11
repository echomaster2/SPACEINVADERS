import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { UserProvider } from './contexts/UserContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { AIHistoryProvider } from './contexts/AIHistoryContext';
import { AudioPlayerProvider } from './contexts/AudioPlayerContext';
import { AIAssistantProvider } from './contexts/AIAssistantContext';
import { SoundProvider } from './contexts/SoundContext';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', color: 'red', background: '#220000', height: '100vh', overflow: 'auto' }}>
          <h1>Something went wrong.</h1>
          <pre>{this.state.error?.toString()}</pre>
          <pre>{this.state.error?.stack}</pre>
        </div>
      );
    }

    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = createRoot(rootElement);
root.render(
    <ErrorBoundary>
      <SettingsProvider>
        <SoundProvider>
          <NotificationProvider>
            <AudioPlayerProvider>
              <UserProvider>
                <AIHistoryProvider>
                  <AIAssistantProvider>
                    <App />
                  </AIAssistantProvider>
                </AIHistoryProvider>
              </UserProvider>
            </AudioPlayerProvider>
          </NotificationProvider>
        </SoundProvider>
      </SettingsProvider>
    </ErrorBoundary>
);