import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Play, Loader2, Scissors, Shirt, Orbit, Sparkles, AlertCircle } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { useLanguage } from '../contexts/LanguageContext';

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const demoFeatures = [
  {
    id: 'hair',
    title: 'HairAI',
    icon: Scissors,
    prompt: 'A beautiful young woman in casual clothes, smiling, showing her hair changing styles from short to long and different modern cuts, high quality, realistic, cinematic lighting.',
    descriptionKey: 'demo.hair.desc'
  },
  {
    id: 'outfit',
    title: 'OutfitAI',
    icon: Shirt,
    prompt: 'A beautiful young woman in casual clothes, standing in a stylish room, her outfit changing colors and styles instantly, high quality, realistic, professional fashion photography style.',
    descriptionKey: 'demo.outfit.desc'
  },
  {
    id: 'nexus',
    title: 'Style AI Nexus',
    icon: Orbit,
    prompt: 'A beautiful young woman in casual clothes, surrounded by holographic interfaces and glowing biometric data, looking futuristic and tech-savvy, high quality, realistic, cyberpunk aesthetic.',
    descriptionKey: 'demo.nexus.desc'
  }
];

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export const DemoModal = ({ isOpen, onClose }: DemoModalProps) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState(demoFeatures[0].id);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      }
    };
    if (isOpen) checkKey();
  }, [isOpen]);

  const handleSelectKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  const generateDemoVideo = async (featureId: string) => {
    const feature = demoFeatures.find(f => f.id === featureId);
    if (!feature) return;

    setLoading(true);
    setError(null);
    setVideoUrl(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: feature.prompt,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const response = await fetch(downloadLink, {
          method: 'GET',
          headers: {
            'x-goog-api-key': process.env.API_KEY || '',
          },
        });
        const blob = await response.blob();
        setVideoUrl(URL.createObjectURL(blob));
      } else {
        throw new Error(t('demo.error.link'));
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Requested entity was not found")) {
        setHasKey(false);
        setError(t('demo.error.expired'));
      } else {
        setError(t('demo.error.generic'));
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white w-full max-w-4xl rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col md:flex-row h-[80vh]"
      >
        {/* Sidebar */}
        <div className="w-full md:w-72 bg-zinc-50 border-r border-zinc-200 p-8 flex flex-col">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-zinc-900">Demos</h2>
          </div>

          <nav className="space-y-2 flex-1">
            {demoFeatures.map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setActiveTab(f.id);
                  setVideoUrl(null);
                  setError(null);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                  activeTab === f.id 
                    ? 'bg-zinc-900 text-white shadow-lg' 
                    : 'text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900'
                }`}
              >
                <f.icon className="w-5 h-5" />
                {f.title}
              </button>
            ))}
          </nav>

          <button 
            onClick={onClose}
            className="mt-8 flex items-center gap-2 text-zinc-400 hover:text-zinc-900 transition-colors text-sm font-medium"
          >
            <X className="w-4 h-4" />
            {t('demo.close')}
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-8 md:p-12 flex flex-col bg-white relative">
          <div className="mb-8">
            <h3 className="text-3xl font-bold text-zinc-900 mb-2">
              {demoFeatures.find(f => f.id === activeTab)?.title}
            </h3>
            <p className="text-zinc-500">
              {t(demoFeatures.find(f => f.id === activeTab)?.descriptionKey || '')}
            </p>
          </div>

          <div className="flex-1 bg-zinc-100 rounded-[2rem] overflow-hidden relative flex items-center justify-center border border-zinc-200">
            {!hasKey ? (
              <div className="text-center p-8 max-w-sm">
                <AlertCircle className="w-12 h-12 text-zinc-400 mx-auto mb-4" />
                <h4 className="text-lg font-bold text-zinc-900 mb-2">{t('demo.apiKeyTitle')}</h4>
                <p className="text-zinc-500 text-sm mb-6">
                  {t('demo.apiKeyDesc')}
                </p>
                <button 
                  onClick={handleSelectKey}
                  className="px-6 py-3 bg-zinc-900 text-white rounded-xl font-bold text-sm hover:bg-zinc-800 transition-all"
                >
                  {t('demo.selectKey')}
                </button>
                <p className="mt-4 text-[10px] text-zinc-400">
                  {t('demo.billingDoc')} <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline">documentação de faturamento</a>.
                </p>
              </div>
            ) : videoUrl ? (
              <div className="relative w-full h-full group">
                <video 
                  src={videoUrl} 
                  controls 
                  autoPlay 
                  loop
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1 bg-black/50 backdrop-blur-md rounded-full border border-white/20">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                  <span className="text-[10px] font-bold text-white uppercase tracking-widest">Live Demo</span>
                </div>
              </div>
            ) : loading ? (
              <div className="text-center">
                <Loader2 className="w-12 h-12 text-zinc-900 animate-spin mx-auto mb-4" />
                <p className="text-zinc-900 font-bold">{t('demo.generating')}</p>
                <p className="text-zinc-500 text-sm mt-2">Isso pode levar até 2 minutos.</p>
                <div className="mt-6 flex flex-col gap-2">
                  <span className="text-[10px] text-zinc-400 animate-pulse">{t('demo.veoEngine')}</span>
                  <span className="text-[10px] text-zinc-400 animate-pulse delay-75">{t('demo.rendering')}</span>
                  <span className="text-[10px] text-zinc-400 animate-pulse delay-150">{t('demo.finalizing')}</span>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl cursor-pointer hover:scale-110 transition-transform"
                     onClick={() => generateDemoVideo(activeTab)}>
                  <Play className="w-8 h-8 text-zinc-900 fill-zinc-900 ml-1" />
                </div>
                <p className="text-zinc-900 font-bold">{t('demo.clickToGenerate')}</p>
                <p className="text-zinc-500 text-sm mt-2">{t('demo.aiInAction')}</p>
              </div>
            )}

            {error && (
              <div className="absolute bottom-4 left-4 right-4 bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <p className="text-red-700 text-xs font-medium">{error}</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
