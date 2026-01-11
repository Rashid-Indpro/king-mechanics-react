import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('BillMaker Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '40px',
          textAlign: 'center',
          backgroundColor: '#f8f9fa',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          fontFamily: 'Inter, sans-serif'
        }}>
          <div style={{
            backgroundColor: '#fff',
            padding: '32px',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            maxWidth: '500px',
            width: '100%'
          }}>
            <h1 style={{ 
              color: '#2c5530', 
              marginBottom: '16px',
              fontSize: '24px'
            }}>
              ⚠️ King Mechanics - Application Error
            </h1>
            <p style={{ 
              color: '#666', 
              marginBottom: '24px',
              lineHeight: '1.6'
            }}>
              Something went wrong with the bill maker application. 
              Please refresh the page to try again.
            </p>
            
            <div style={{ marginBottom: '24px' }}>
              <button
                onClick={() => window.location.reload()}
                style={{
                  backgroundColor: '#2c5530',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '6px',
                  fontSize: '16px',
                  cursor: 'pointer',
                  marginRight: '12px'
                }}
              >
                🔄 Refresh Page
              </button>
              
              <button
                onClick={() => this.setState({ hasError: false, error: null })}
                style={{
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '6px',
                  fontSize: '16px',
                  cursor: 'pointer'
                }}
              >
                ↩️ Try Again
              </button>
            </div>

            <details style={{ 
              textAlign: 'left',
              backgroundColor: '#f8f9fa',
              padding: '12px',
              borderRadius: '6px',
              fontSize: '14px'
            }}>
              <summary style={{ cursor: 'pointer', marginBottom: '8px' }}>
                🔍 Technical Details
              </summary>
              <code style={{ 
                display: 'block',
                whiteSpace: 'pre-wrap',
                color: '#dc3545',
                fontFamily: 'monospace'
              }}>
                {this.state.error?.toString()}
                {this.state.error?.stack && '\n\n' + this.state.error.stack}
              </code>
            </details>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;