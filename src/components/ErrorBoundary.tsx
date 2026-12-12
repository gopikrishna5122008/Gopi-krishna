import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application error boundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#070709] px-6 text-center text-[#F4F4F6]">
          <p className="text-xs font-medium tracking-wide text-amber-400">Gopi krishna Anandan</p>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">
            Something went wrong
          </h1>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            Please reload the page to restore the portfolio view.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-400"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
