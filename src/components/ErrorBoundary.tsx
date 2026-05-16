import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, Home, RefreshCcw } from 'lucide-react';
import { Button } from './ui/Button';

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleBackHome = () => {
    window.location.href = '/';
  };

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-cream flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl p-12 shadow-2xl shadow-olive/10 border border-olive/5 text-center">
            <div className="w-20 h-20 bg-rose-50 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-rose-100">
              <AlertTriangle className="w-10 h-10 text-rose-500" />
            </div>
            
            <h1 className="text-2xl font-bold text-olive mb-4 tracking-tight">Oups, une erreur est survenue</h1>
            <p className="text-sm text-olive/60 mb-10 leading-relaxed font-serif italic">
              L'application a rencontré un problème inattendu. Nous nous excusons pour ce désagrément.
            </p>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="mb-10 p-4 bg-stone-50 rounded-xl text-left border border-stone-100 overflow-auto max-h-40">
                <p className="text-[10px] font-mono text-rose-600 font-bold mb-2">DEBUG INFO:</p>
                <code className="text-[10px] text-stone-500 font-mono break-all leading-tight">
                  {this.state.error.message}
                </code>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <Button 
                onClick={this.handleReload}
                className="w-full rounded-full py-4 bg-olive text-cream hover:bg-olive/90 flex items-center justify-center gap-2"
              >
                <RefreshCcw className="w-4 h-4" />
                Actualiser la page
              </Button>
              <Button 
                variant="ghost"
                onClick={this.handleBackHome}
                className="w-full rounded-full py-4 text-olive/60 hover:text-olive hover:bg-olive/5 flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                Retour à l'accueil
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
