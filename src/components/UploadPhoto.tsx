import React, { useState, useRef } from 'react';
import { Camera, Upload, X, RefreshCw } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { usePhotoConsent } from './PhotoConsentModal';

interface Props {
  onUpload: (base64: string | null) => void;
  isLoading?: boolean;
  label?: string;
  compact?: boolean;
  image?: string | null;
}

export const UploadPhoto = ({ onUpload, isLoading, label, compact, image }: Props) => {
  const { t } = useLanguage();
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { guard, modal } = usePhotoConsent();
  const pickFile = () => guard(() => fileInputRef.current?.click());

  const preview = image !== undefined ? image : localPreview;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setLocalPreview(base64);
        onUpload(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const clear = () => {
    setLocalPreview(null);
    onUpload(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (compact && !preview) {
    return (
      <div 
        onClick={() => !isLoading && pickFile()}
        className={`w-full h-full border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl flex flex-col items-center justify-center transition-all bg-zinc-50 dark:bg-zinc-900 group ${isLoading ? 'cursor-wait' : 'hover:border-zinc-400 dark:hover:border-zinc-600 cursor-pointer'}`}
      >
        <div className="w-10 h-10 bg-white dark:bg-zinc-800 rounded-xl shadow-sm border border-zinc-100 dark:border-zinc-700 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
          <Camera className="w-5 h-5 text-zinc-400" />
        </div>
        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest text-center px-2">
          {label || t('upload.title')}
        </p>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          className="hidden" 
          disabled={isLoading}
        />
        {modal}
      </div>
    );
  }

  return (
    <div className="w-full">
      {modal}
      {!preview ? (
        <div 
          onClick={() => !isLoading && pickFile()}
          className={`border-2 border-dashed border-zinc-200 rounded-3xl p-12 text-center transition-all bg-zinc-50 group ${isLoading ? 'cursor-wait' : 'hover:border-zinc-400 cursor-pointer'}`}
        >
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-4">
              <RefreshCw className="w-12 h-12 text-zinc-900 animate-spin mb-4" />
              <p className="font-bold text-zinc-900">{t('upload.preparing')}</p>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-zinc-100 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Camera className="w-8 h-8 text-zinc-400" />
              </div>
              <h3 className="text-lg font-bold text-zinc-900 mb-2">{label || t('upload.title')}</h3>
              <p className="text-zinc-500 text-sm max-w-xs mx-auto">
                {t('upload.desc')}
              </p>
            </>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
            disabled={isLoading}
          />
        </div>
      ) : (
        <div className="relative rounded-3xl overflow-hidden border border-zinc-200 aspect-square max-w-md mx-auto group bg-zinc-50 dark:bg-zinc-800/50">
          <img src={preview} alt="Preview" className="w-full h-full object-contain" />
          <div className="absolute top-4 right-4 z-10">
            <button 
              onClick={clear}
              className="p-3 bg-white/90 backdrop-blur-sm rounded-2xl text-zinc-900 hover:bg-white shadow-xl transition-all hover:scale-110 active:scale-95"
              title={t('common.clear')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          {isLoading && (
            <div className="absolute inset-0 bg-white/90 backdrop-blur-md flex flex-col items-center justify-center z-20">
              <div className="relative">
                <RefreshCw className="w-12 h-12 text-zinc-900 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-2 h-2 bg-zinc-900 rounded-full animate-ping" />
                </div>
              </div>
              <p className="mt-4 font-black text-zinc-900 uppercase tracking-widest text-xs animate-pulse">
                {t('upload.processing') || 'Processing...'}
              </p>
              <div className="mt-2 flex gap-1">
                <div className="w-1 h-1 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-1 h-1 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-1 h-1 bg-zinc-400 rounded-full animate-bounce" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
