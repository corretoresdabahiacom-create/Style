import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  User, 
  Globe, 
  Clock, 
  Camera, 
  Plus, 
  Trash2, 
  RefreshCw, 
  CreditCard, 
  AlertCircle,
  Shirt,
  Scissors,
  Palette
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { AdBanner } from '../components/AdBanner';
import { UploadPhoto } from '../components/UploadPhoto';
import { ResultGallery } from '../components/ResultGallery';
import { generateStyleMixerImages } from '../services/gemini';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { HelpButton } from '../components/HelpButton';
import { Tooltip } from '../components/Tooltip';

export const StyleGeneratorPage = () => {
  const { t } = useLanguage();
  const { profile, useCredit } = useAuth();
  const totalCreditsVal = profile ? (profile.dailyCredits || 0) + (profile.inviteCredits || 0) + (profile.shareCredits || 0) + (profile.credits || 0) : 0;
  const [userPhotos, setUserPhotos] = useState<string[]>([]);
  const [clothingPhoto, setClothingPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [isCreditAnimating, setIsCreditAnimating] = useState(false);

  const [options, setOptions] = useState({
    gender: 'masculino',
    occasion: 'casual',
    ageGroup: 'adulto',
    country: 'Brasil'
  });

  const handleAddUserPhoto = (photo: string) => {
    if (userPhotos.length < 3) {
      setUserPhotos([...userPhotos, photo]);
    }
  };

  const removeUserPhoto = (index: number) => {
    setUserPhotos(userPhotos.filter((_, i) => i !== index));
  };

  const handleGenerate = async () => {
    if (userPhotos.length === 0) {
      alert("Por favor, adicione pelo menos uma foto sua.");
      return;
    }
    if (!clothingPhoto) {
      alert("Por favor, adicione uma foto da roupa que deseja usar.");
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
    setIsCreditAnimating(true);
    setTimeout(() => setIsCreditAnimating(false), 1000);

    try {
      const success = await useCredit();
      if (!success) {
        alert(t('common.error.credits'));
        setLoading(false);
        return;
      }

      // We send the first user photo and the clothing photo for the mix
      const images = await generateStyleMixerImages(userPhotos[0], clothingPhoto, options);
      setResults(images);

      if (auth.currentUser) {
        const path = 'generations';
        try {
          await addDoc(collection(db, path), {
            userId: auth.currentUser.uid,
            type: 'style_mixer',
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
    }
  };

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-20">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-zinc-900 dark:bg-white rounded-2xl flex items-center justify-center transition-colors">
          <Sparkles className="text-white dark:text-zinc-900 w-6 h-6" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white transition-colors">{t('nav.styleMixer')}</h1>
            <HelpButton contentKey="help.styleMixer.desc" />
          </div>
          <p className="text-zinc-600 dark:text-zinc-400 transition-colors">Misture sua foto com qualquer roupa e deixe a IA cuidar do resto.</p>
        </div>
      </div>

      <AdBanner placement="style_mixer" />

      {profile && (
        <motion.div 
          animate={isCreditAnimating ? { scale: [1, 1.02, 1], backgroundColor: ['#f4f4f5', '#18181b', '#f4f4f5'] } : {}}
          className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 transition-colors"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white dark:bg-zinc-800 rounded-xl flex items-center justify-center border border-zinc-200 dark:border-zinc-700 shadow-sm transition-colors">
              <CreditCard className="w-5 h-5 text-zinc-900 dark:text-white" />
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">{t('dashboard.stats.credits')}</p>
              <p className="text-xl font-black text-zinc-900 dark:text-white">
                {profile.isUnlimited ? t('outfit.credits.unlimited') : totalCreditsVal}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Options Card */}
          <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-8 transition-colors">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <User size={16} />
                  {t('haircut.options.gender')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['masculino', 'feminino'].map((g) => (
                    <button
                      key={g}
                      onClick={() => setOptions({ ...options, gender: g })}
                      className={`p-3 rounded-xl text-sm font-bold border transition-all ${
                        options.gender === g 
                          ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white' 
                          : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      {t(`haircut.options.${g}`)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Globe size={16} />
                  {t('haircut.options.country')}
                </label>
                <select 
                  value={options.country}
                  onChange={(e) => setOptions({ ...options, country: e.target.value })}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="Brasil">{t('outfit.options.country.brazil')}</option>
                  <option value="EUA">{t('outfit.options.country.usa')}</option>
                  <option value="França">{t('outfit.options.country.france')}</option>
                  <option value="Itália">{t('outfit.options.country.italy')}</option>
                  <option value="Japão">{t('outfit.options.country.japan')}</option>
                </select>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Clock size={16} />
                  {t('haircut.options.age')}
                </label>
                <select 
                  value={options.ageGroup}
                  onChange={(e) => setOptions({ ...options, ageGroup: e.target.value })}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="jovem">{t('haircut.options.young')}</option>
                  <option value="adulto">{t('haircut.options.adult')}</option>
                  <option value="idoso">{t('haircut.options.senior')}</option>
                </select>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Shirt size={16} />
                  {t('outfit.options.occasion')}
                </label>
                <select 
                  value={options.occasion}
                  onChange={(e) => setOptions({ ...options, occasion: e.target.value })}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="casual">{t('outfit.options.casual')}</option>
                  <option value="trabalho">{t('outfit.options.work')}</option>
                  <option value="evento">{t('outfit.options.event')}</option>
                  <option value="festa">{t('outfit.options.party')}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Photos Upload Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* User Photos */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Suas Fotos (Até 3)</h3>
              <div className="grid grid-cols-3 gap-2">
                {userPhotos.map((p, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 group">
                    <img src={p} alt={`User ${i}`} className="w-full h-full object-cover" />
                    <button 
                      onClick={() => removeUserPhoto(i)}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
                {userPhotos.length < 3 && (
                  <div className="aspect-square">
                    <UploadPhoto onUpload={handleAddUserPhoto} />
                  </div>
                )}
              </div>
            </div>

            {/* Clothing Photo */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Foto da Roupa</h3>
              <div className="aspect-square">
                {clothingPhoto ? (
                  <div className="relative w-full h-full rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 group">
                    <img src={clothingPhoto} alt="Clothing" className="w-full h-full object-cover" />
                    <button 
                      onClick={() => setClothingPhoto(null)}
                      className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ) : (
                  <UploadPhoto onUpload={setClothingPhoto} />
                )}
              </div>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || userPhotos.length === 0 || !clothingPhoto}
            className="w-full py-6 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-[2rem] font-black text-xl flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100"
          >
            {loading ? (
              <>
                <RefreshCw className="w-6 h-6 animate-spin" />
                Gerando Estilo...
              </>
            ) : (
              <>
                <Sparkles className="w-6 h-6" />
                Gerar Meu Novo Visual
              </>
            )}
          </button>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-zinc-50 dark:bg-zinc-900/50 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 min-h-[400px] transition-colors">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-6">Resultado</h3>
            {results.length > 0 ? (
              <ResultGallery images={results} />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-20">
                <div className="w-16 h-16 bg-zinc-200 dark:bg-zinc-800 rounded-full flex items-center justify-center transition-colors">
                  <Camera className="w-8 h-8 text-zinc-400" />
                </div>
                <p className="text-zinc-500 max-w-[200px]">Suas fotos transformadas aparecerão aqui.</p>
              </div>
            )}
          </div>
          <AdBanner placement="style_mixer_sidebar" />
        </div>
      </div>
    </div>
  );
};
