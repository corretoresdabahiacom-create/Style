import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  User, 
  Globe, 
  Camera, 
  Plus, 
  Trash2, 
  RefreshCw, 
  CreditCard, 
  Shirt,
  Settings,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  Glasses
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { AdBanner } from '../components/AdBanner';
import { UploadPhoto } from '../components/UploadPhoto';
import { ResultGallery } from '../components/ResultGallery';
import { generateFullStyleImages, generateOutfitBreakdown, generateItemImage } from '../services/gemini';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { HelpButton } from '../components/HelpButton';
import { StyleScore } from '../components/StyleScore';
import { Info, Share2 } from 'lucide-react';
import { ShareButton } from '../components/ShareButton';

export const ClosetPage = () => {
  const { t } = useLanguage();
  const { profile, useCredit } = useAuth();
  const totalCreditsVal = profile ? (profile.dailyCredits || 0) + (profile.inviteCredits || 0) + (profile.shareCredits || 0) + (profile.credits || 0) : 0;
  const [userPhotos, setUserPhotos] = useState<string[]>([]);
  const [clothingPhotos, setClothingPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [breakdown, setBreakdown] = useState<any | null>(null);
  const [loadingBreakdown, setLoadingBreakdown] = useState(false);
  const [isCreditAnimating, setIsCreditAnimating] = useState(false);

  const [options, setOptions] = useState({
    gender: 'masculino',
    occasion: 'casual',
    ageGroup: 'adulto',
    country: 'Brasil',
    eventTime: 'morning',
    eyewear: 'nenhum'
  });

  const handleAddUserPhoto = (photo: string) => {
    setUserPhotos([...userPhotos, photo]);
  };

  const removeUserPhoto = (index: number) => {
    setUserPhotos(userPhotos.filter((_, i) => i !== index));
  };

  const handleGenerate = async () => {
    if (userPhotos.length === 0) {
      alert("Por favor, adicione pelo menos uma foto sua.");
      return;
    }
    if (clothingPhotos.length === 0) {
      alert("Por favor, adicione pelo menos uma foto da roupa que deseja usar.");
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
    setLoadingBreakdown(true);
    setIsCreditAnimating(true);
    setTimeout(() => setIsCreditAnimating(false), 1000);

    try {
      const success = await useCredit();
      if (!success) {
        alert(t('common.error.credits'));
        setLoading(false);
        setLoadingBreakdown(false);
        return;
      }

      const [images, breakdownData] = await Promise.all([
        generateFullStyleImages(userPhotos, clothingPhotos, options),
        generateOutfitBreakdown(clothingPhotos, options.gender, useLanguage().language)
      ]);
      
      setResults(images);
      setBreakdown(breakdownData);

      // Generate images for each item in the breakdown
      const generateItemImages = async () => {
        const updatedBreakdown = { ...breakdownData };
        const tasks: Promise<void>[] = [];

        updatedBreakdown.clothingItems.forEach((item: any, i: number) => {
          tasks.push((async () => {
            const url = await generateItemImage(item.imagePrompt);
            if (url) {
              updatedBreakdown.clothingItems[i].imageUrl = url;
              setBreakdown({ ...updatedBreakdown });
            }
          })());
        });

        updatedBreakdown.accessories.forEach((item: any, i: number) => {
          tasks.push((async () => {
            const url = await generateItemImage(item.imagePrompt);
            if (url) {
              updatedBreakdown.accessories[i].imageUrl = url;
              setBreakdown({ ...updatedBreakdown });
            }
          })());
        });

        updatedBreakdown.footwear.forEach((item: any, i: number) => {
          tasks.push((async () => {
            const url = await generateItemImage(item.imagePrompt);
            if (url) {
              updatedBreakdown.footwear[i].imageUrl = url;
              setBreakdown({ ...updatedBreakdown });
            }
          })());
        });

        if (updatedBreakdown.makeup) {
          tasks.push((async () => {
            const url = await generateItemImage(updatedBreakdown.makeup!.imagePrompt);
            if (url) {
              updatedBreakdown.makeup!.imageUrl = url;
              setBreakdown({ ...updatedBreakdown });
            }
          })());
        }

        if (updatedBreakdown.grooming) {
          tasks.push((async () => {
            const url = await generateItemImage(updatedBreakdown.grooming!.imagePrompt);
            if (url) {
              updatedBreakdown.grooming!.imageUrl = url;
              setBreakdown({ ...updatedBreakdown });
            }
          })());
        }

        await Promise.all(tasks);
      };

      generateItemImages();

      if (auth.currentUser) {
        const path = 'generations';
        try {
          await addDoc(collection(db, path), {
            userId: auth.currentUser.uid,
            type: 'full_style',
            options,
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
      setLoadingBreakdown(false);
    }
  };

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-20">
      {/* Editorial Header */}
      <div className="relative overflow-hidden rounded-[3rem] bg-zinc-900 dark:bg-white p-12 md:p-20 text-white dark:text-zinc-900 transition-colors">
        <div className="relative z-10 max-w-2xl space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/20 text-emerald-400 dark:text-emerald-600 rounded-full text-xs font-black uppercase tracking-widest"
          >
            <Sparkles size={14} />
            {t('nav.fullStyle')}
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black tracking-tighter leading-[0.9]"
          >
            {t('fullStyle.title')}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-zinc-400 dark:text-zinc-500 font-medium max-w-md"
          >
            {t('fullStyle.subtitle')}
          </motion.p>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-l from-emerald-500/20 to-transparent" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-emerald-500/30 rounded-full animate-pulse" />
        </div>
      </div>

      <AdBanner placement="full_style_top" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Configuration Column */}
        <div className="lg:col-span-8 space-y-8">
          {/* Options Card */}
          <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-8 transition-colors">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-zinc-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Closet AI
              </h2>
              <HelpButton contentKey="help.fullStyle.desc" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="text-xs font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                  <User size={14} />
                  {t('haircut.options.type')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['male', 'female'].map((g) => (
                    <button
                      key={g}
                      onClick={() => setOptions({ ...options, gender: g })}
                      className={`py-4 rounded-2xl text-sm font-black transition-all border-2 ${
                        options.gender === g 
                          ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white shadow-xl scale-[1.02]' 
                          : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border-transparent hover:border-zinc-200 dark:hover:border-zinc-700'
                      }`}
                    >
                      {t(`haircut.options.${g}`)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                  <Globe size={14} />
                  {t('haircut.options.country')}
                </label>
                <select 
                  value={options.country}
                  onChange={(e) => setOptions({ ...options, country: e.target.value })}
                  className="w-full p-4 bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus:border-zinc-900 dark:focus:border-white rounded-2xl outline-none text-zinc-900 dark:text-white font-bold transition-all"
                >
                  <option value="França">{t('outfit.options.country.france')}</option>
                  <option value="Itália">{t('outfit.options.country.italy')}</option>
                  <option value="Japão">{t('outfit.options.country.japan')}</option>
                  <option value="EUA">{t('outfit.options.country.usa')}</option>
                  <option value="Brasil">{t('outfit.options.country.brazil')}</option>
                  <option value="Coreia do Sul">{t('outfit.options.country.korea')}</option>
                  <option value="Reino Unido">{t('outfit.options.country.uk')}</option>
                  <option value="Austrália">{t('outfit.options.country.australia')}</option>
                  <option value="Arábia Saudita">{t('outfit.options.country.saudi_arabia')}</option>
                  <option value="China">{t('outfit.options.country.china')}</option>
                </select>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                  <Clock size={14} />
                  {t('common.ageGroup')}
                </label>
                <select 
                  value={options.ageGroup}
                  onChange={(e) => setOptions({ ...options, ageGroup: e.target.value })}
                  className="w-full p-4 bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus:border-zinc-900 dark:focus:border-white rounded-2xl outline-none text-zinc-900 dark:text-white font-bold transition-all"
                >
                  <option value="criança">{t('common.ageGroup.child')}</option>
                  <option value="adolescente">{t('common.ageGroup.adolescent')}</option>
                  <option value="adulto">{t('common.ageGroup.adult')}</option>
                  <option value="idoso">{t('common.ageGroup.elderly')}</option>
                </select>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                  <Shirt size={14} />
                  {t('outfit.options.occasion')}
                </label>
                <select 
                  value={options.occasion}
                  onChange={(e) => setOptions({ ...options, occasion: e.target.value })}
                  className="w-full p-4 bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus:border-zinc-900 dark:focus:border-white rounded-2xl outline-none text-zinc-900 dark:text-white font-bold transition-all"
                >
                  <option value="casual">{t('outfit.options.occasion.casual')}</option>
                  <option value="trabalho">{t('outfit.options.occasion.work')}</option>
                  <option value="festa">{t('outfit.options.occasion.party')}</option>
                  <option value="evento">{t('outfit.options.occasion.event')}</option>
                  <option value="gym">{t('outfit.options.occasion.gym')}</option>
                  <option value="birthday">{t('outfit.options.occasion.birthday')}</option>
                  <option value="simple_party">{t('outfit.options.occasion.simple_party')}</option>
                  <option value="day_party">{t('outfit.options.occasion.day_party')}</option>
                  <option value="park">{t('outfit.options.occasion.park')}</option>
                  <option value="school">{t('outfit.options.occasion.school')}</option>
                </select>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                  <Clock size={14} />
                  {t('outfit.options.eventTime')}
                </label>
                <select 
                  value={options.eventTime}
                  onChange={(e) => setOptions({ ...options, eventTime: e.target.value })}
                  className="w-full p-4 bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus:border-zinc-900 dark:focus:border-white rounded-2xl outline-none text-zinc-900 dark:text-white font-bold transition-all"
                >
                  <option value="morning">{t('outfit.options.eventTime.morning')}</option>
                  <option value="afternoon">{t('outfit.options.eventTime.afternoon')}</option>
                  <option value="night">{t('outfit.options.eventTime.night')}</option>
                </select>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                  <Glasses size={14} />
                  {t('outfit.options.eyewear')}
                </label>
                <select 
                  value={options.eyewear}
                  onChange={(e) => setOptions({ ...options, eyewear: e.target.value })}
                  className="w-full p-4 bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus:border-zinc-900 dark:focus:border-white rounded-2xl outline-none text-zinc-900 dark:text-white font-bold transition-all"
                >
                  <option value="nenhum">{t('outfit.options.eyewear.none')}</option>
                  <option value="com óculos">{t('outfit.options.eyewear.glasses')}</option>
                  <option value="óculos escuro">{t('outfit.options.eyewear.sunglasses')}</option>
                  <option value="esporte">{t('outfit.options.eyewear.sport')}</option>
                  <option value="de grau">{t('outfit.options.eyewear.prescription')}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Photos Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* User Photos */}
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6 transition-colors">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-zinc-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                  <ImageIcon className="w-5 h-5" />
                  {t('fullStyle.userPhotos')}
                </h3>
                <span className="text-xs font-bold text-zinc-400">{userPhotos.length} fotos</span>
              </div>
              
              <div className="flex flex-wrap justify-center gap-4">
                <AnimatePresence>
                  {userPhotos.map((p, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-2 border-zinc-100 dark:border-zinc-800 group shadow-sm"
                    >
                      <img src={p} alt={`User ${i}`} className="w-full h-full object-cover" />
                      <button 
                        onClick={() => removeUserPhoto(i)}
                        className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110 shadow-lg"
                      >
                        <Trash2 size={12} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {userPhotos.length < 6 && (
                  <div className="w-24 h-24 sm:w-32 sm:h-32">
                    <UploadPhoto 
                      onUpload={handleAddUserPhoto} 
                      label={t('fullStyle.addPhoto')}
                      compact
                    />
                  </div>
                )}
              </div>
              <p className="text-xs text-zinc-400 font-medium">Adicione fotos de diferentes ângulos para melhores resultados.</p>
            </div>

            {/* Clothing Photos */}
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6 transition-colors">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-zinc-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                  <Shirt className="w-5 h-5" />
                  {t('fullStyle.outfitPhoto')}
                </h3>
                <span className="text-xs font-bold text-zinc-400">{clothingPhotos.length} fotos</span>
              </div>
              
              <div className="flex flex-wrap justify-center gap-4">
                <AnimatePresence>
                  {clothingPhotos.map((p, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-2 border-emerald-500/30 group shadow-sm"
                    >
                      <img src={p} alt={`Clothing ${i}`} className="w-full h-full object-cover" />
                      <button 
                        onClick={() => setClothingPhotos(clothingPhotos.filter((_, idx) => idx !== i))}
                        className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110 shadow-lg"
                      >
                        <Trash2 size={12} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {clothingPhotos.length < 4 && (
                  <div className="w-24 h-24 sm:w-32 sm:h-32">
                    <UploadPhoto 
                      onUpload={(photo) => setClothingPhotos([...clothingPhotos, photo])} 
                      label={t('fullStyle.addOutfitPhoto')}
                      compact
                    />
                  </div>
                )}
              </div>
              <p className="text-xs text-zinc-400 font-medium">Adicione fotos das peças separadas para a IA combiná-las.</p>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || userPhotos.length === 0 || clothingPhotos.length === 0}
            className="group relative w-full py-8 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-[2.5rem] font-black text-2xl overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 shadow-2xl shadow-zinc-200 dark:shadow-none"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative flex items-center justify-center gap-4">
              {loading ? (
                <>
                  <RefreshCw className="w-8 h-8 animate-spin" />
                  {t('fullStyle.generating')}
                </>
              ) : (
                <>
                  <Sparkles className="w-8 h-8 text-emerald-400" />
                  {t('fullStyle.generate')}
                </>
              )}
            </div>
          </button>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-4 space-y-8">
          {/* Credits Card */}
          {profile && (
            <div className="bg-zinc-900 dark:bg-white p-8 rounded-[2.5rem] text-white dark:text-zinc-900 transition-colors shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white/10 dark:bg-zinc-100 rounded-2xl">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-50">{t('dashboard.stats.credits')}</p>
                  <p className="text-3xl font-black leading-none">
                    {profile.isUnlimited ? t('outfit.credits.unlimited') : totalCreditsVal}
                  </p>
                </div>
              </div>
              <div className="h-1.5 bg-white/10 dark:bg-zinc-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: profile.isUnlimited ? '100%' : `${(totalCreditsVal / 10) * 100}%` }}
                  className="h-full bg-emerald-500"
                />
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 min-h-[500px] transition-colors shadow-sm">
            <h3 className="text-xl font-black text-zinc-900 dark:text-white uppercase tracking-tight mb-8">Resultado Final</h3>
            {results.length > 0 ? (
              <div className="space-y-8">
                <ResultGallery images={results} />
                
                <div className="flex justify-end">
                  <ShareButton imageUrl={results[0]} />
                </div>

                <StyleScore score={breakdown?.styleScore} />

                {(loadingBreakdown || breakdown) && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8 pt-8 border-t border-zinc-100 dark:border-zinc-800"
                  >
                    <div className="flex items-center gap-3">
                      <Info className="w-6 h-6 text-zinc-900 dark:text-white" />
                      <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
                        {useLanguage().language === 'pt' ? 'Detalhes do Look' : 'Look Details'}
                      </h3>
                      {loadingBreakdown && (
                        <div className="w-4 h-4 border-2 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin" />
                      )}
                    </div>

                    {breakdown && (
                      <div className="space-y-8">
                        {/* Clothing Items */}
                        <div className="space-y-4">
                          <h4 className="text-xs font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                            <Shirt className="w-4 h-4" /> {useLanguage().language === 'pt' ? 'Vestuário' : 'Clothing'}
                          </h4>
                          <div className="grid grid-cols-1 gap-4">
                            {breakdown.clothingItems.map((item: any, i: number) => (
                              <div key={i} className="bg-zinc-50 dark:bg-zinc-800 p-4 rounded-2xl flex gap-4 items-center">
                                {item.imageUrl ? (
                                  <img src={item.imageUrl} alt={item.name} className="w-16 h-16 rounded-xl object-cover shadow-sm" />
                                ) : (
                                  <div className="w-16 h-16 bg-zinc-200 dark:bg-zinc-700 rounded-xl animate-pulse" />
                                )}
                                <div>
                                  <p className="font-bold text-zinc-900 dark:text-white text-sm">{item.name}</p>
                                  <p className="text-xs text-zinc-500 line-clamp-2">{item.description}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Accessories */}
                        {breakdown.accessories.length > 0 && (
                          <div className="space-y-4">
                            <h4 className="text-xs font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                              <Sparkles className="w-4 h-4" /> {useLanguage().language === 'pt' ? 'Acessórios' : 'Accessories'}
                            </h4>
                            <div className="grid grid-cols-1 gap-4">
                              {breakdown.accessories.map((item: any, i: number) => (
                                <div key={i} className="bg-zinc-50 dark:bg-zinc-800 p-4 rounded-2xl flex gap-4 items-center">
                                  {item.imageUrl ? (
                                    <img src={item.imageUrl} alt={item.name} className="w-16 h-16 rounded-xl object-cover shadow-sm" />
                                  ) : (
                                    <div className="w-16 h-16 bg-zinc-200 dark:bg-zinc-700 rounded-xl animate-pulse" />
                                  )}
                                  <div>
                                    <p className="font-bold text-zinc-900 dark:text-white text-sm">{item.name}</p>
                                    <p className="text-xs text-zinc-500 line-clamp-2">{item.description}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-6 py-20 opacity-40">
                <div className="w-24 h-24 bg-zinc-100 dark:bg-zinc-800 rounded-[2rem] flex items-center justify-center transition-colors">
                  <Camera className="w-10 h-10 text-zinc-400" />
                </div>
                <div className="space-y-2">
                  <p className="text-zinc-900 dark:text-white font-black uppercase tracking-tight">Aguardando Geração</p>
                  <p className="text-zinc-500 text-sm max-w-[200px] mx-auto">Sua transformação completa aparecerá aqui em segundos.</p>
                </div>
              </div>
            )}
          </div>
          
          <AdBanner placement="full_style_sidebar" />
        </div>
      </div>
    </div>
  );
};
