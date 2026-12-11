import React, { useState } from 'react';
import { UploadPhoto } from '../components/UploadPhoto';
import { ResultGallery } from '../components/ResultGallery';
import { generateHaircutImages, analyzeFaceShape } from '../services/gemini';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Scissors, Sparkles, Palette, Check, CreditCard, AlertCircle, RefreshCw, Share2, Clock } from 'lucide-react';
import { motion } from 'motion/react';

import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { AdBanner } from '../components/AdBanner';
import { PhotoChangeModal } from '../components/PhotoChangeModal';
import { Tooltip } from '../components/Tooltip';
import { useLanguage } from '../contexts/LanguageContext';
import { StyleScore } from '../components/StyleScore';
import { ShareButton } from '../components/ShareButton';
import { HelpButton } from '../components/HelpButton';

export const HaircutPage = () => {
  const { t, language } = useLanguage();
  const { profile, useCredit } = useAuth();
  const totalCreditsVal = profile ? (profile.dailyCredits || 0) + (profile.inviteCredits || 0) + (profile.shareCredits || 0) + (profile.credits || 0) : 0;
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  
  const [options, setOptions] = useState({
    country: 'Brasil',
    style: 'moderno',
    gender: 'masculino',
    ageGroup: 'adulto',
    length: 'curto',
    hairColor: 'sem alteração',
    beard: false,
    beardType: 'barba cheia'
  });

  const [faceAnalysis, setFaceAnalysis] = useState<{ faceShape: string; recommendation: string; styleScore: number } | null>(null);
  const [isCreditAnimating, setIsCreditAnimating] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [pendingGender, setPendingGender] = useState<string | null>(null);

  const trends2100 = [
    { id: 'neon_buzz', style: 'moderno', length: 'muito curto', hairColor: 'loiro com luzes', beard: true, beardType: 'sombreada' },
    { id: 'cyber_mullet', style: 'moderno', length: 'longo', hairColor: 'preto', beard: false },
    { id: 'minimal_zen', style: 'tradicional', length: 'curto', hairColor: 'sem alteração', beard: true, beardType: 'barba cheia' },
    { id: 'holo_waves', style: 'moderno', length: 'muito longo', hairColor: 'loiro com luzes', beard: false }
  ];

  const applyTrend = (trend: typeof trends2100[0]) => {
    setOptions(prev => ({
      ...prev,
      style: trend.style as any,
      length: trend.length as any,
      hairColor: trend.hairColor as any,
      beard: trend.beard,
      beardType: trend.beardType || prev.beardType
    }));
  };

  const getResetDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    date.setDate(date.getDate() + 30);
    return date.toLocaleDateString();
  };

  const handleGenderChange = (newGender: string) => {
    if (image) {
      setPendingGender(newGender);
      setIsPhotoModalOpen(true);
    } else {
      setOptions({ ...options, gender: newGender as any });
    }
  };

  const confirmGenderChange = (keepPhoto: boolean) => {
    if (pendingGender) {
      setOptions({ ...options, gender: pendingGender as any });
      if (!keepPhoto) {
        setImage(null);
        setFaceAnalysis(null);
      }
    }
    setIsPhotoModalOpen(false);
    setPendingGender(null);
  };

  const [generationStep, setGenerationStep] = useState<number>(0);

  const handleGenerate = async () => {
    if (!image) {
      console.warn(t('common.error.noImage'));
      return;
    }

    if (!profile) {
      alert(t('common.error.noLogin'));
      return;
    }

    const totalCredits = profile ? (profile.dailyCredits || 0) + (profile.inviteCredits || 0) + (profile.shareCredits || 0) + (profile.credits || 0) : 0;

    if (totalCredits <= 0 && !profile.isUnlimited) {
      alert(t('common.error.noCredits'));
      return;
    }

    setLoading(true);
    setGenerationStep(1); // Analyzing
    setIsCreditAnimating(true);
    setTimeout(() => setIsCreditAnimating(false), 1000);

    try {
      // Analyze face shape if not already done
      if (!faceAnalysis) {
        console.log("Analisando formato do rosto...");
        const analysis = await analyzeFaceShape(image, language);
        setFaceAnalysis(analysis);
      }

      setGenerationStep(2); // Processing Credit
      // Geração agora usa IA real e consome créditos
      const success = await useCredit();
      if (!success) {
        alert(t('common.error.credits'));
        setLoading(false);
        return;
      }

      setGenerationStep(3); // Generating
      console.log("Iniciando geração de IA real...");
      const images = await generateHaircutImages(image, options);
      setResults(images);
      setGenerationStep(4); // Success
      console.log("Busca concluída com sucesso.");

      // Log generation metadata (privacy: no image stored)
      if (auth.currentUser) {
        const path = 'generations';
        try {
          await addDoc(collection(db, path), {
            userId: auth.currentUser.uid,
            type: 'haircut',
            prompt: `Haircut simulation: ${options.style} from ${options.country}`,
            options,
            faceShape: faceAnalysis?.faceShape,
            createdAt: serverTimestamp()
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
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
          <Scissors className="text-white dark:text-zinc-900 w-6 h-6" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white transition-colors">{t('haircut.title')}</h1>
            <HelpButton contentKey="help.haircut.desc" />
          </div>
          <p className="text-zinc-600 dark:text-zinc-400 transition-colors">{t('haircut.subtitle')}</p>
          <div className="mt-1 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 uppercase tracking-wider border border-emerald-200 dark:border-emerald-800 transition-colors">
            {t('haircut.freeSearch')}
          </div>
        </div>
      </div>

      <AdBanner placement="haircut" />

      {loading && (
        <div className="space-y-6">
          <div className="bg-zinc-50 dark:bg-zinc-900/50 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 text-center space-y-6">
            <div className="relative w-20 h-20 mx-auto">
              <RefreshCw className="w-full h-full text-zinc-900 dark:text-white animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Scissors className="w-8 h-8 text-zinc-400 animate-pulse" />
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-black text-zinc-900 dark:text-white uppercase tracking-tighter">
                {generationStep === 1 && (t('haircut.status.analyzing') || 'Analisando Rosto...')}
                {generationStep === 2 && (t('haircut.status.preparing') || 'Preparando Créditos...')}
                {generationStep === 3 && (t('haircut.status.generating') || 'Criando seu Estilo...')}
              </h3>
              <div className="flex justify-center gap-1">
                {[1, 2, 3].map((s) => (
                  <div 
                    key={s}
                    className={`h-1.5 rounded-full transition-all duration-500 ${generationStep >= s ? 'w-8 bg-zinc-900 dark:bg-white' : 'w-2 bg-zinc-200 dark:bg-zinc-800'}`}
                  />
                ))}
              </div>
            </div>
          </div>
          <AdBanner placement="generation" />
        </div>
      )}

      {profile && (
        <motion.div 
          animate={isCreditAnimating ? { scale: [1, 1.1, 1], backgroundColor: ['#f4f4f5', '#18181b', '#f4f4f5'] } : {}}
          className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 transition-colors"
        >
          <div className="flex items-center gap-4">
            <motion.div 
              animate={isCreditAnimating ? { rotate: 360, color: '#ffffff' } : {}}
              className="w-10 h-10 bg-white dark:bg-zinc-800 rounded-xl flex items-center justify-center border border-zinc-200 dark:border-zinc-700 shadow-sm transition-colors"
            >
              <CreditCard className={`w-5 h-5 transition-colors ${isCreditAnimating ? "text-white" : "text-zinc-900 dark:text-white"}`} />
            </motion.div>
            <div>
              <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">{t('dashboard.stats.credits')}</p>
              <p className={`text-xl font-black transition-colors ${isCreditAnimating ? "text-white" : "text-zinc-900 dark:text-white"}`}>
                {profile.isUnlimited ? t('outfit.credits.unlimited') : totalCreditsVal}
              </p>
            </div>
          </div>
          {!profile.isUnlimited && totalCreditsVal <= 2 && totalCreditsVal > 0 && (
            <div className="flex items-center gap-3 px-4 py-2 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-xl border border-amber-100 dark:border-amber-800 text-sm font-bold animate-pulse transition-colors">
              <AlertCircle className="w-4 h-4" />
              {t('haircut.creditsLow')}
              <Link to="/billing" className="underline ml-2">{t('haircut.viewPlans')}</Link>
            </div>
          )}
          {!profile.isUnlimited && totalCreditsVal === 0 && (
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4 p-6 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-3xl border border-red-100 dark:border-red-800 w-full transition-colors">
              <div className="flex items-center gap-3 font-bold">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>
                  {profile.plan === 'pro' 
                    ? t('haircut.limit.pro', { date: getResetDate(profile.subscriptionDate) })
                    : t('haircut.limit.starter', { date: getResetDate(profile.subscriptionDate) })
                  }
                </span>
              </div>
              <div className="flex items-center gap-3 w-full md:w-auto">
                <Link 
                  to="/billing" 
                  className="px-6 py-2 bg-red-600 text-white rounded-xl font-black text-xs hover:bg-red-700 transition-all shadow-lg shadow-red-200 dark:shadow-none whitespace-nowrap"
                >
                  {t('haircut.limit.upgrade')}
                </Link>
                <span className="text-[10px] font-black uppercase tracking-widest opacity-60 dark:opacity-40 whitespace-nowrap transition-colors">
                  {t('haircut.limit.wait')}
                </span>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {faceAnalysis && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 bg-zinc-900 dark:bg-black text-white p-8 rounded-[2rem] border border-white/10 shadow-xl space-y-4 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-lg">
                <Sparkles className="w-5 h-5 text-amber-400" />
              </div>
              <h3 className="text-xl font-bold">{t('haircut.analysis.title')}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <p className="text-zinc-400 text-sm font-bold uppercase tracking-wider">{t('haircut.analysis.shape')}</p>
                <p className="text-2xl font-black text-white capitalize">{faceAnalysis.faceShape}</p>
              </div>
              <div className="space-y-1">
                <p className="text-zinc-400 text-sm font-bold uppercase tracking-wider">{t('haircut.analysis.recommendation')}</p>
                <p className="text-zinc-300 leading-relaxed">{faceAnalysis.recommendation}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <StyleScore score={faceAnalysis.styleScore} />
          </motion.div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6 transition-colors">
            {/* 2100 Trends Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-zinc-900 dark:text-white font-bold">
                <Clock className="w-5 h-5 text-purple-500" />
                <h3>Tendências 2100</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {trends2100.map((trend) => (
                  <button
                    key={trend.id}
                    onClick={() => applyTrend(trend)}
                    className="px-4 py-2 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-xl text-xs font-bold border border-purple-100 dark:border-purple-800 hover:scale-105 transition-all"
                  >
                    {trend.id.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center transition-colors">
                  {t('haircut.options.country')}
                  <Tooltip content={t('haircut.tooltip.country')} />
                </label>
                <select 
                  value={options.country}
                  onChange={(e) => setOptions({...options, country: e.target.value})}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="Brasil">{t('outfit.options.country.brazil')}</option>
                  <option value="Japão">{t('outfit.options.country.japan')}</option>
                  <option value="França">{t('outfit.options.country.france')}</option>
                  <option value="Coreia do Sul">{t('outfit.options.country.korea')}</option>
                  <option value="EUA">{t('outfit.options.country.usa')}</option>
                  <option value="Itália">{t('outfit.options.country.italy')}</option>
                  <option value="Austrália">{t('outfit.options.country.australia')}</option>
                  <option value="Arábia Saudita">{t('outfit.options.country.saudi_arabia')}</option>
                  <option value="China">{t('outfit.options.country.china')}</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center transition-colors">
                  {t('haircut.options.style')}
                  <Tooltip content={t('haircut.tooltip.style')} />
                </label>
                <select 
                  value={options.style}
                  onChange={(e) => setOptions({...options, style: e.target.value as any})}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="casual">{t('haircut.options.casual')}</option>
                  <option value="moderno">{t('haircut.options.modern')}</option>
                  <option value="tradicional">{t('haircut.options.traditional')}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center transition-colors">
                  {t('haircut.options.type')}
                  <Tooltip content={t('haircut.tooltip.type')} />
                </label>
                <select 
                  value={options.gender}
                  onChange={(e) => handleGenderChange(e.target.value)}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="masculino">{t('haircut.options.male')}</option>
                  <option value="feminino">{t('haircut.options.female')}</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center transition-colors">
                  {t('common.ageGroup')}
                  <Tooltip content={t('haircut.tooltip.ageGroup')} />
                </label>
                <select 
                  value={options.ageGroup}
                  onChange={(e) => setOptions({...options, ageGroup: e.target.value})}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="criança">{t('common.ageGroup.child')}</option>
                  <option value="adolescente">{t('common.ageGroup.adolescent')}</option>
                  <option value="adulto">{t('common.ageGroup.adult')}</option>
                  <option value="idoso">{t('common.ageGroup.elderly')}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center transition-colors">
                  {t('haircut.options.length')}
                  <Tooltip content={t('haircut.tooltip.length')} />
                </label>
                <select 
                  value={options.length}
                  onChange={(e) => setOptions({...options, length: e.target.value as any})}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="muito curto">{t('haircut.options.veryShort')}</option>
                  <option value="curto">{t('haircut.options.short')}</option>
                  <option value="longo">{t('haircut.options.long')}</option>
                  <option value="muito longo">{t('haircut.options.veryLong')}</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center transition-colors">
                  {t('haircut.options.hairColor')}
                  <Tooltip content={t('haircut.tooltip.hairColor')} />
                </label>
                <select 
                  value={options.hairColor}
                  onChange={(e) => setOptions({...options, hairColor: e.target.value})}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="sem alteração">{t('haircut.options.noChange')}</option>
                  <option value="castanho">{t('haircut.options.brown')}</option>
                  <option value="preto">{t('haircut.options.black')}</option>
                  <option value="loiro com luzes">{t('haircut.options.blondeHighlights')}</option>
                </select>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 transition-colors">
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={options.beard}
                  onChange={(e) => setOptions({...options, beard: e.target.checked})}
                  className="w-5 h-5 rounded border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:ring-zinc-900 dark:focus:ring-white bg-white dark:bg-zinc-800 transition-colors"
                />
                <span className="font-bold text-zinc-700 dark:text-zinc-300 flex items-center transition-colors">
                  {t('haircut.options.beard')}
                  <Tooltip content={t('haircut.tooltip.beard')} />
                </span>
              </label>

              {options.beard && (
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 transition-colors">{t('haircut.options.beardType')}</label>
                  <select 
                    value={options.beardType}
                    onChange={(e) => setOptions({...options, beardType: e.target.value})}
                    className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                  >
                    <option value="sem barba">{t('haircut.options.noBeard')}</option>
                    <option value="barba cheia">{t('haircut.options.fullBeard')}</option>
                    <option value="cavanhaque">{t('haircut.options.goatee')}</option>
                    <option value="bigode">{t('haircut.options.mustache')}</option>
                    <option value="sombreada">{t('haircut.options.stubble')}</option>
                  </select>
                </div>
              )}
            </div>

            <button 
              onClick={handleGenerate}
              disabled={!image || loading}
              className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-zinc-200 dark:shadow-none"
            >
              {loading ? t('haircut.button.generating') : (
                <>
                  <Sparkles className="w-5 h-5" />
                  {t('haircut.button.generate')}
                </>
              )}
            </button>
          </div>
        </div>

        <div>
          <UploadPhoto onUpload={setImage} isLoading={loading} />
        </div>
      </div>

      {results.length > 0 && (
        <div className="pt-12 border-t border-zinc-200 dark:border-zinc-800 transition-colors">
          <div className="space-y-8 mb-12">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-white transition-colors">{t('haircut.results.title')}</h2>
              <div className="px-4 py-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-emerald-200 dark:border-emerald-800">
                {t('gallery.ready') || 'Pronto para Compartilhar'}
              </div>
            </div>
            <ResultGallery images={results} originalImage={image} />
            
            <div className="flex justify-end">
              <ShareButton imageUrl={results[0]} />
            </div>
          </div>
        </div>
      )}

      <AdBanner placement="haircut" />

      <PhotoChangeModal 
        isOpen={isPhotoModalOpen}
        onClose={() => setIsPhotoModalOpen(false)}
        onKeep={() => confirmGenderChange(true)}
        onNew={() => confirmGenderChange(false)}
      />
    </div>
  );
};
