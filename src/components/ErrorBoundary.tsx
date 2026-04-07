import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      const { error } = this.state;
      let errorMessage = "An unexpected error occurred. We've been notified and are working on it.";
      let isQuotaError = false;

      if (error?.message.startsWith('{')) {
        try {
          const errData = JSON.parse(error.message);
          if (errData.error?.includes('Quota limit exceeded') || errData.error?.includes('Quota exceeded')) {
            isQuotaError = true;
            errorMessage = "Daily database limit reached. The app will be available again tomorrow when the limit resets.";
          } else {
            errorMessage = "A database error occurred. Please try again later.";
          }
        } catch (e) {
          errorMessage = "A database error occurred. Please try again later.";
        }
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FDFCF8] p-4">
          <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.04)] p-10 text-center border border-amber-50 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-200 via-amber-500 to-amber-200" />
            
            <div className={cn(
              "w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-lg",
              isQuotaError ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-600"
            )}>
              {isQuotaError ? (
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : (
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              )}
            </div>

            <h1 className="text-2xl font-black text-gray-900 mb-4 tracking-tight">
              {isQuotaError ? "Daily Limit Reached" : "Something went wrong"}
            </h1>
            
            <p className="text-gray-500 mb-8 leading-relaxed font-medium italic">
              "{errorMessage}"
            </p>

            {isQuotaError ? (
              <div className="space-y-4">
                <p className="text-xs text-amber-700 font-bold uppercase tracking-widest bg-amber-50 py-3 px-4 rounded-2xl border border-amber-100">
                  Resets in: ~24 Hours
                </p>
                <p className="text-[10px] text-gray-400 leading-relaxed">
                  To avoid this, you can upgrade your Firebase project to the "Blaze" plan in the Firebase Console.
                </p>
              </div>
            ) : (
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-amber-600 text-white font-black py-4 rounded-2xl hover:bg-amber-700 transition-all shadow-xl shadow-amber-200 active:scale-95"
              >
                Reload Application
              </button>
            )}
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
