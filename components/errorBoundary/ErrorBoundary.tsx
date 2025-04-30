import React, { Component, ErrorInfo, ReactNode } from 'react';
import { FiRefreshCw } from 'react-icons/fi';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error, errorInfo: null };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // You can also log the error to an error reporting service
    console.error("Error caught by ErrorBoundary:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleRefresh = (): void => {
    window.location.reload();
  }

  render(): ReactNode {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }
      
      return (
        <div className="w-full p-6 my-4 bg-white rounded-lg border border-red-100 shadow">
          <h3 className="text-lg font-semibold text-red-600">Terjadi Kesalahan</h3>
          <p className="text-gray-700 my-2">
            Maaf, terjadi kesalahan saat menampilkan komponen ini.
          </p>
          <div className="my-4 p-3 bg-gray-50 rounded border border-gray-200 text-xs font-mono overflow-auto max-h-[200px]">
            <p className="font-semibold text-red-500">{this.state.error?.toString()}</p>
            {this.state.errorInfo && (
              <pre className="mt-2 text-gray-700 whitespace-pre-wrap">
                {this.state.errorInfo.componentStack}
              </pre>
            )}
          </div>
          <button
            onClick={this.handleRefresh}
            className="mt-2 px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded hover:from-red-700 hover:to-orange-600 flex items-center gap-2"
          >
            <FiRefreshCw /> Refresh Halaman
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
