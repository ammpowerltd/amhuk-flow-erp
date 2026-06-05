import { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center p-6 bg-slate-50">
          <div className="text-center bg-white p-8 rounded-2xl shadow-xl">
            <h2 className="text-xl font-bold text-slate-900">Something went wrong.</h2>
            <p className="text-slate-600 mt-2">The application encountered an error. Please refresh the page.</p>
            <button 
                onClick={() => window.location.reload()} 
                className="mt-4 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
            >
                Refresh Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
