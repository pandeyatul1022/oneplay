import { Component } from 'react';
import { AlertTriangle, RefreshCw, Home, ChevronDown, ChevronUp } from 'lucide-react';
import './ErrorBoundary.css';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      const { fallback } = this.props;
      if (fallback) return fallback;

      const { error, errorInfo, showDetails } = this.state;

      return (
        <div className="error-boundary animate-fadeIn">
          <div className="error-boundary__card">
            <div className="error-boundary__icon-wrap">
              <AlertTriangle size={36} />
            </div>

            <h2 className="error-boundary__title">Something went wrong</h2>
            <p className="error-boundary__desc">
              OnePlay encountered an unexpected rendering error. Your account, watch history, and playlists remain safe.
            </p>

            <div className="error-boundary__actions">
              <button
                type="button"
                className="error-boundary__btn-primary"
                onClick={this.handleReset}
              >
                <RefreshCw size={16} />
                <span>Reload Page</span>
              </button>

              <button
                type="button"
                className="error-boundary__btn-secondary"
                onClick={this.handleGoHome}
              >
                <Home size={16} />
                <span>Go to Home</span>
              </button>
            </div>

            {error && (
              <div className="error-boundary__details-container">
                <button
                  type="button"
                  className="error-boundary__toggle-details"
                  onClick={() => this.setState({ showDetails: !showDetails })}
                >
                  <span>{showDetails ? 'Hide error details' : 'Show technical error details'}</span>
                  {showDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>

                {showDetails && (
                  <div className="error-boundary__stack-trace animate-fadeIn">
                    <p className="error-boundary__error-message">
                      {error.toString()}
                    </p>
                    {errorInfo?.componentStack && (
                      <pre className="error-boundary__pre">
                        {errorInfo.componentStack}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

