import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { recordErrorLog } from '../utils/browserStorage';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    recordErrorLog('error', 'ErrorBoundary', error.stack || error.message);
  }

  handleRecover = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-6">
          <div className="max-w-md w-full rounded-2xl border border-rose-500/30 bg-zinc-900 p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h1 className="font-bold text-lg">Something went wrong</h1>
            </div>
            <p className="text-xs text-zinc-400 font-mono bg-zinc-950 p-3 rounded-lg border border-zinc-800 break-words">
              {this.state.message}
            </p>
            <div className="flex gap-2">
              <button
                onClick={this.handleRecover}
                className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Try Again
              </button>
              <button
                onClick={() => window.location.reload()}
                className="flex-1 py-2 rounded-lg border border-zinc-700 hover:bg-zinc-800 text-xs font-semibold cursor-pointer"
              >
                Reload App
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
