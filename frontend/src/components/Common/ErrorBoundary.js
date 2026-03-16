import React from 'react';
import { FaExclamationTriangle, FaRedo } from 'react-icons/fa';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({ error, errorInfo });
    
    // Log to error reporting service
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div style={{
          minHeight: '400px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
        }}>
          <div className="card" style={{
            maxWidth: '500px',
            textAlign: 'center',
          }}>
            <FaExclamationTriangle
              size={64}
              style={{ color: '#F44336', marginBottom: '20px' }}
            />
            <h2 style={{ marginBottom: '15px', color: '#F44336' }}>
              {this.props.title || 'Something went wrong'}
            </h2>
            <p style={{ marginBottom: '20px', color: 'var(--text-light)' }}>
              {this.props.message || 'An error occurred while rendering this component.'}
            </p>
            
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div style={{
                marginBottom: '20px',
                padding: '15px',
                backgroundColor: '#f8d7da',
                borderRadius: '8px',
                textAlign: 'left',
                overflow: 'auto',
              }}>
                <p style={{ fontWeight: '600', marginBottom: '5px' }}>
                  {this.state.error.toString()}
                </p>
                {this.state.errorInfo && (
                  <pre style={{
                    fontSize: '12px',
                    color: '#721c24',
                    overflow: 'auto',
                  }}>
                    {this.state.errorInfo.componentStack}
                  </pre>
                )}
              </div>
            )}

            <div style={{
              display: 'flex',
              gap: '10px',
              justifyContent: 'center',
            }}>
              <button
                onClick={this.handleReset}
                className="btn btn-primary"
              >
                Try Again
              </button>
              <button
                onClick={this.handleReload}
                className="btn btn-outline"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <FaRedo />
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
