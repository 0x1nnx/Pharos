import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '../ui/button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Top-level client-side error boundary that catches unexpected rendering errors
 * without exposing raw stack traces, internal state, or sensitive engagement data.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
    // Deliberately omit logging engagement payloads or stack details to console.
  }

  private handleResetView = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-[#111114] px-4">
          <div
            role="alert"
            className="max-w-md w-full rounded-xl border border-red-300 dark:border-red-500/40 bg-white dark:bg-[#1B1B1F] p-6 space-y-4 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h1 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Unexpected View Error
                </h1>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Pharos encountered an unexpected interface error and blocked rendering to protect
                  active session integrity. Your ephemeral session state remains in memory only.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={this.handleResetView}>
                <RotateCcw className="h-4 w-4" />
                Recover View
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
