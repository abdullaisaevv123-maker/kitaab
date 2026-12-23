import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Күтүлбөгөн ката кетти.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F6F4EE] dark:bg-[#0F1617] p-6">
          <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-6 text-center shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-[#FEE4E2] dark:bg-[#5C1A16] text-[#B42318] dark:text-[#FFB4AB] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-[#17201E] dark:text-[#E7EFED] mb-2">
              Бир нерсе туура эмес болду
            </h2>
            <p className="text-sm text-[#4F5D59] dark:text-[#A5B5B2] mb-5 break-words line-clamp-4">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-[#0E6E5F] text-white font-semibold text-sm hover:bg-[#0B5A4D] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Кайра жүктөө
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
