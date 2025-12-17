import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCcw } from "lucide-react";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    // Fix: Explicitly assert the type of `this` to ensure `props` is correctly recognized.
    // In a standard React setup, `this.props` should directly be available, but this addresses
    // a potential TypeScript inference issue where 'props' is not found on the `ErrorBoundary` type.
    const { children } = (this as React.Component<Props, State>).props;

    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-cyber-950 flex flex-col items-center justify-center text-center p-4">
          <div className="glass-panel p-8 rounded-2xl max-w-md shadow-2xl border-red-900/30">
            <AlertTriangle size={64} className="text-red-500 mx-auto mb-6 opacity-80" />
            <h1 className="text-2xl font-bold text-white mb-2">System Failure</h1>
            {/* Fix: Removed duplicate 'className' attribute */}
            <p className="text-slate-400 mb-6">
              The operation has encountered an unrecoverable error.
              <br />
              <span className="text-xs font-mono bg-black/30 p-2 rounded mt-4 inline-block text-red-300 border border-red-900/30 max-w-full overflow-hidden text-ellipsis">
                {this.state.error?.message}
              </span>
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-red-600 hover:bg-red-500 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 mx-auto transition-all shadow-[0_0_20px_rgba(239,68,68,0.4)]"
            >
              <RefreshCcw size={18} /> Reboot System
            </button>
          </div>
        </div>
      );
    }

    return children;
  }
}