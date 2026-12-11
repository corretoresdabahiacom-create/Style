import React, { useState } from 'react';
import { Wand2, ScanFace, Sparkles } from 'lucide-react';
import { UploadPhoto } from '../components/UploadPhoto';
import { analyzeFaceShape } from '../services/gemini';
import { useLanguage } from '../contexts/LanguageContext';
import { AdBanner } from '../components/AdBanner';

export const ToolsPage = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const { t, language } = useLanguage();

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const result = await analyzeFaceShape(image, language);
      setAnalysis(result);
    } catch (error) {
      console.error(error);
      alert(t('common.error.generate'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-zinc-900 dark:bg-white rounded-2xl flex items-center justify-center transition-colors">
          <Wand2 className="text-white dark:text-zinc-900 w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white transition-colors">{t('tools.title')}</h1>
          <p className="text-zinc-600 dark:text-zinc-400 transition-colors">{t('tools.subtitle')}</p>
        </div>
      </div>

      <AdBanner placement="tools" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6 transition-colors">
            <div className="flex items-center gap-3 p-4 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-100 dark:border-zinc-700 transition-colors">
              <ScanFace className="w-6 h-6 text-zinc-900 dark:text-white" />
              <div>
                <p className="font-bold text-zinc-900 dark:text-white transition-colors">{t('tools.faceAnalysis.title')}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 transition-colors">{t('tools.faceAnalysis.desc')}</p>
              </div>
            </div>

            <button 
              onClick={handleAnalyze}
              disabled={!image || loading}
              className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all disabled:opacity-50 shadow-xl shadow-zinc-200 dark:shadow-none"
            >
              {loading ? t('tools.faceAnalysis.analyzing') : (
                <>
                  <Sparkles className="w-5 h-5" />
                  {t('tools.faceAnalysis.button')}
                </>
              )}
            </button>

            {analysis && (
              <div className="p-6 bg-zinc-900 dark:bg-black text-white rounded-2xl space-y-4 animate-in fade-in slide-in-from-bottom-4 transition-colors">
                <div>
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{t('tools.faceAnalysis.result.shape')}</p>
                  <p className="text-xl font-bold">{analysis.faceShape}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{t('tools.faceAnalysis.result.recommendation')}</p>
                  <p className="text-sm leading-relaxed">{analysis.recommendation}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <UploadPhoto onUpload={setImage} isLoading={loading} />
        </div>
      </div>
    </div>
  );
};
