import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Keep error handling quiet and free of leaked internals in the UI.
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0D1117] px-6 text-center text-[#E6EDF3]">
          <div className="max-w-md space-y-4 rounded-2xl border border-[#30363D] bg-[#161B22] p-8">
            <p className="font-mono text-xs text-[#39D353]">RJ.</p>
            <h1 className="font-display text-2xl font-bold tracking-tight">
              Something went wrong
            </h1>
            <p className="text-sm leading-relaxed text-[#8B949E]">
              An unexpected display error occurred. Reloading the page usually clears it right away.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#26A641] px-4 py-2 text-sm font-semibold text-[#0D1117] transition-colors hover:bg-[#39D353]"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
