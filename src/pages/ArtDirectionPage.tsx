import React, { useState } from 'react';
import { usePhotoConsent } from '../components/PhotoConsentModal';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Search, Layers, Palette, CheckCircle2, Loader2, ArrowRight, Image as ImageIcon, Sparkles, Download, Share2 } from 'lucide-react';
import Markdown from 'react-markdown';
import { generateArtDirection } from '../services/gemini';
import { ShareButton } from '../components/ShareButton';
import { HelpButton } from '../components/HelpButton';

import { AdBanner } from '../components/AdBanner';

export const ArtDirectionPage = () => {
  const { t } = useLanguage();
  const { guard: guardPhoto, modal: photoConsentModal } = usePhotoConsent();
  const [image, setImage] = useState<string | null>(null);
  const [context, setContext] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startAnalysis = async () => {
    if (!image || !context) return;
    setIsAnalyzing(true);
    
    try {
      const { report: reportData, resultImage: imgData } = await generateArtDirection(image, context);
      setReport(reportData);
      setResultImage(imgData);
    } catch (error) {
      console.error("Erro na análise:", error);
      alert("Ocorreu um erro ao processar a direção de arte. Tente novamente.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-[10px] font-black uppercase tracking-widest transition-colors">
          <Layers className="w-3 h-3" />
          <span>Professional Art Direction</span>
        </div>
        <div className="flex items-center gap-3">
          <h1 className="text-5xl font-black text-zinc-900 dark:text-white tracking-tight transition-colors">{t('nav.artDirection')}</h1>
          <HelpButton contentKey="help.artDirection.desc" />
        </div>
        <p className="text-xl text-zinc-500 dark:text-zinc-400 max-w-2xl transition-colors">
          {t('artDirection.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Upload and Context Section */}
        <div className="space-y-8">
          <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6 transition-colors">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2 transition-colors">
              <Camera className="w-5 h-5" /> {t('artDirection.step1')}
            </h3>
            
            <div 
              className={`relative aspect-square rounded-[2rem] border-2 border-dashed transition-all flex flex-col items-center justify-center overflow-hidden ${image ? 'border-zinc-900 dark:border-white' : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 bg-zinc-50 dark:bg-zinc-800/50'}`}
              onClick={() => !image && guardPhoto(() => document.getElementById('art-upload')?.click())}
            >
              {image ? (
                <>
                  <img src={image} alt="Base" className="w-full h-full object-contain" />
                  <button 
                    onClick={(e) => { e.stopPropagation(); setImage(null); }}
                    className="absolute top-4 right-4 p-2 bg-white/90 dark:bg-zinc-900/90 backdrop-blur rounded-full shadow-lg hover:bg-white dark:hover:bg-zinc-800 transition-all"
                  >
                    <ImageIcon className="w-4 h-4 text-zinc-900 dark:text-white" />
                  </button>
                </>
              ) : (
                <div className="text-center space-y-4 p-10">
                  <div className="w-16 h-16 bg-white dark:bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto shadow-sm transition-colors">
                    <ImageIcon className="w-8 h-8 text-zinc-400 dark:text-zinc-500" />
                  </div>
                  <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">Clique para enviar sua foto base</p>
                </div>
              )}
              {photoConsentModal}
              <input 
                id="art-upload"
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleImageUpload}
              />
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6 transition-colors">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2 transition-colors">
              <Sparkles className="w-5 h-5" /> {t('artDirection.step2')}
            </h3>
            <textarea 
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder={t('artDirection.context.placeholder')}
              className="w-full h-32 p-6 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-[1.5rem] focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none font-medium resize-none text-zinc-900 dark:text-white transition-colors"
            />
            
            <button 
              onClick={startAnalysis}
              disabled={!image || !context || isAnalyzing}
              className="w-full py-5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-zinc-200 dark:shadow-none"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {t('artDirection.button.analyzing')}
                </>
              ) : (
                <>
                  {t('artDirection.button.start')}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Report Section */}
        <div className="relative">
          <AnimatePresence mode="wait">
            {!report && !isAnalyzing ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full bg-zinc-50 dark:bg-zinc-900/50 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 border-dashed flex flex-col items-center justify-center p-10 text-center space-y-4 transition-colors"
              >
                <div className="w-20 h-20 bg-white dark:bg-zinc-800 rounded-[2rem] flex items-center justify-center shadow-sm transition-colors">
                  <Layers className="w-10 h-10 text-zinc-200 dark:text-zinc-700" />
                </div>
                <h3 className="text-xl font-bold text-zinc-400 dark:text-zinc-500">{t('artDirection.report.placeholder')}</h3>
                <p className="text-sm text-zinc-400 dark:text-zinc-500 max-w-xs">
                  {t('artDirection.report.placeholderDesc')}
                </p>
              </motion.div>
            ) : isAnalyzing ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 p-10 flex flex-col items-center justify-center space-y-8 transition-colors"
              >
                <div className="relative">
                  <div className="w-24 h-24 border-4 border-zinc-100 dark:border-zinc-800 border-t-zinc-900 dark:border-t-white rounded-full animate-spin transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Search className="w-8 h-8 text-zinc-900 dark:text-white transition-colors" />
                  </div>
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-2xl font-black text-zinc-900 dark:text-white transition-colors">{t('artDirection.status.processing')}</h3>
                  <p className="text-zinc-500 dark:text-zinc-400 font-medium transition-colors">{t('artDirection.status.mapping')}</p>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {resultImage && (
                  <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-6 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center">
                          <Palette className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="text-xl font-black text-zinc-900 dark:text-white transition-colors">{t('artDirection.result.image')}</h3>
                      </div>
                      <div className="flex gap-2">
                        <ShareButton imageUrl={resultImage} />
                      </div>
                    </div>
                    
                    <div className="relative aspect-square rounded-[2rem] overflow-hidden border-4 border-zinc-100 dark:border-zinc-800 shadow-inner">
                      <img 
                        src={resultImage} 
                        alt="Art Direction Result" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-4 right-4 px-4 py-2 bg-black/50 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest text-white border border-white/10">
                        Visual Concept
                      </div>
                    </div>
                  </div>
                )}

                <div className="bg-white dark:bg-zinc-900 p-10 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-8 transition-colors">
                  <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-6 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-xl font-black text-zinc-900 dark:text-white transition-colors">{t('artDirection.report.title')}</h3>
                    </div>
                  </div>

                  <div className="prose prose-zinc dark:prose-invert max-w-none transition-colors">
                    <div className="markdown-body">
                      <Markdown>{report}</Markdown>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <AdBanner placement="art-direction" />
    </div>
  );
};
