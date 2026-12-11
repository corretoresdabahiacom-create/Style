import * as React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: any;
}

const ErrorView = ({ error }: { error: any }) => {
  const { t } = useLanguage();
  
  let errorMessage = t('error.boundary.generic');
  
  // Check if it's a chunk load error
  const isChunkError = error?.message?.includes('Importing a module script failed') || 
                      error?.name === 'ChunkLoadError' ||
                      error?.message?.includes('Loading chunk');

  if (isChunkError) {
    errorMessage = "Houve um problema ao carregar uma parte do aplicativo. Por favor, recarregue a página para atualizar.";
  }

  try {
    const parsed = JSON.parse(error.message);
    if (parsed.error && parsed.error.includes("insufficient permissions")) {
      errorMessage = t('error.boundary.permission');
    }
  } catch (e) {
    // Not JSON
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-sm border border-zinc-200 text-center">
        <h2 className="text-2xl font-bold text-zinc-900 mb-4">{t('error.boundary.title')}</h2>
        <p className="text-zinc-600 mb-6">{errorMessage}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-colors"
        >
          {t('error.boundary.reload')}
        </button>
      </div>
    </div>
  );
};

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    (this as any).state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: any): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if ((this as any).state.hasError) {
      return <ErrorView error={(this as any).state.error} />;
    }

    return (this as any).props.children;
  }
}
