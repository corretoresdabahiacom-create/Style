import React, { useState, useEffect } from 'react';
import { UploadPhoto } from '../components/UploadPhoto';
import { ResultGallery } from '../components/ResultGallery';
import { generateOutfitImages, generateOutfitBreakdown, generateItemImage } from '../services/gemini';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Shirt, Sparkles, Palette, Watch, Check, CreditCard, AlertCircle, Info, Footprints, Gem, Sparkle, Share2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Link } from 'react-router-dom';
import { AdBanner } from '../components/AdBanner';
import { PhotoChangeModal } from '../components/PhotoChangeModal';
import { Tooltip } from '../components/Tooltip';
import { motion, AnimatePresence } from 'motion/react';
import { StyleScore } from '../components/StyleScore';
import { ShareButton } from '../components/ShareButton';
import { HelpButton } from '../components/HelpButton';
import * as Icons from 'lucide-react';

const accessoryIcons: Record<string, keyof typeof Icons> = {
  'outfit.accessory.digitalWatch': 'Smartphone',
  'outfit.accessory.cap': 'Circle',
  'outfit.accessory.backpack': 'Backpack',
  'outfit.accessory.sunglasses': 'Sun',
  'outfit.accessory.wristWatch': 'Watch',
  'outfit.accessory.leatherBag': 'Briefcase',
  'outfit.accessory.belt': 'StretchHorizontal',
  'outfit.accessory.glasses': 'Glasses',
  'outfit.accessory.luxuryWatch': 'Watch',
  'outfit.accessory.bowTie': 'User',
  'outfit.accessory.cufflinks': 'Gem',
  'outfit.accessory.pocketSquare': 'Square',
  'outfit.accessory.modernWatch': 'Watch',
  'outfit.accessory.chain': 'Link',
  'outfit.accessory.bracelet': 'Circle',
  'outfit.accessory.smartwatch': 'Smartphone',
  'outfit.accessory.gymBag': 'ShoppingBag',
  'outfit.accessory.headphones': 'Headphones',
  'outfit.accessory.waterBottle': 'Droplets'
};

const accessorySuggestions: Record<string, string[]> = {
  casual: ['outfit.accessory.digitalWatch', 'outfit.accessory.cap', 'outfit.accessory.backpack', 'outfit.accessory.sunglasses'],
  trabalho: ['outfit.accessory.wristWatch', 'outfit.accessory.leatherBag', 'outfit.accessory.belt', 'outfit.accessory.glasses'],
  evento: ['outfit.accessory.luxuryWatch', 'outfit.accessory.bowTie', 'outfit.accessory.cufflinks', 'outfit.accessory.pocketSquare'],
  festa: ['outfit.accessory.modernWatch', 'outfit.accessory.chain', 'outfit.accessory.bracelet', 'outfit.accessory.sunglasses'],
  gym: ['outfit.accessory.smartwatch', 'outfit.accessory.gymBag', 'outfit.accessory.headphones', 'outfit.accessory.waterBottle'],
  birthday: ['outfit.accessory.modernWatch', 'outfit.accessory.bracelet', 'outfit.accessory.cap'],
  simple_party: ['outfit.accessory.digitalWatch', 'outfit.accessory.belt', 'outfit.accessory.backpack'],
  day_party: ['outfit.accessory.sunglasses', 'outfit.accessory.cap', 'outfit.accessory.smartwatch'],
  park: ['outfit.accessory.cap', 'outfit.accessory.backpack', 'outfit.accessory.waterBottle', 'outfit.accessory.sunglasses'],
  school: ['outfit.accessory.backpack', 'outfit.accessory.digitalWatch', 'outfit.accessory.glasses']
};

interface OutfitItem {
  name: string;
  description: string;
  imagePrompt: string;
  imageUrl?: string;
}

interface OutfitBreakdown {
  clothingItems: OutfitItem[];
  accessories: OutfitItem[];
  footwear: OutfitItem[];
  styleScore: number;
  makeup?: {
    description: string;
    tones: string;
    lipstickColor: string;
    imagePrompt: string;
    imageUrl?: string;
  };
  grooming?: {
    description: string;
    imagePrompt: string;
    imageUrl?: string;
  };
}

export const OutfitPage = () => {
  const { profile, useCredit } = useAuth();
  const totalCreditsVal = profile ? (profile.dailyCredits || 0) + (profile.inviteCredits || 0) + (profile.shareCredits || 0) + (profile.credits || 0) : 0;
  const { t, language } = useLanguage();
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [breakdown, setBreakdown] = useState<OutfitBreakdown | null>(null);
  const [loadingBreakdown, setLoadingBreakdown] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isCreditAnimating, setIsCreditAnimating] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [pendingGender, setPendingGender] = useState<string | null>(null);

  const getResetDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    date.setDate(date.getDate() + 30);
    return date.toLocaleDateString();
  };
  
  const [options, setOptions] = useState({
    country: 'França',
    gender: 'masculino',
    ageGroup: 'adulto',
    occasion: 'casual',
    workType: 'escritório',
    eventType: 'festa',
    eventTime: 'morning',
    eyewear: 'nenhum',
    clothingColor: '#000000',
    accessoryColor: '#C0C0C0',
    accessories: [] as string[]
  });

  // Update suggested accessories when occasion changes
  useEffect(() => {
    setOptions(prev => ({ ...prev, accessories: [] }));
  }, [options.occasion]);

  const toggleAccessory = (acc: string) => {
    setOptions(prev => ({
      ...prev,
      accessories: prev.accessories.includes(acc)
        ? prev.accessories.filter(a => a !== acc)
        : [...prev.accessories, acc]
    }));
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
      }
    }
    setIsPhotoModalOpen(false);
    setPendingGender(null);
  };

  const getSuggestedColorPairs = () => {
    const { occasion, eventTime, country, ageGroup } = options;
    
    // 1. Start with a base palette based on Country
    let suggestions = [
      { clothing: '#3B82F6', accessory: '#1F2937' }, // Classic Blue
      { clothing: '#1F2937', accessory: '#92400E' }, // Professional Gray/Brown
      { clothing: '#000000', accessory: '#FBBF24' }  // Bold Black/Gold
    ];

    if (country === 'Japão') {
      suggestions = [
        { clothing: '#1E1B4B', accessory: '#F9FAFB' }, // Deep Indigo & Off-white
        { clothing: '#78350F', accessory: '#D1D5DB' }, // Earthy Brown & Gray
        { clothing: '#000000', accessory: '#991B1B' }  // Black & Crimson
      ];
    } else if (country === 'Arábia Saudita') {
      suggestions = [
        { clothing: '#FFFFFF', accessory: '#92400E' }, // White & Leather
        { clothing: '#064E3B', accessory: '#FBBF24' }, // Deep Green & Gold
        { clothing: '#000000', accessory: '#FFFFFF' }  // Black & White
      ];
    } else if (country === 'China') {
      suggestions = [
        { clothing: '#991B1B', accessory: '#FBBF24' }, // Red & Gold
        { clothing: '#065F46', accessory: '#FFFFFF' }, // Jade Green & White
        { clothing: '#111827', accessory: '#991B1B' }  // Black & Red
      ];
    } else if (country === 'Brasil') {
      suggestions = [
        { clothing: '#10B981', accessory: '#FBBF24' }, // Green & Yellow
        { clothing: '#3B82F6', accessory: '#FFFFFF' }, // Blue & White
        { clothing: '#FACC15', accessory: '#1F2937' }  // Vibrant Yellow & Dark
      ];
    } else if (country === 'Itália' || country === 'França') {
      suggestions = [
        { clothing: '#1F2937', accessory: '#92400E' }, // Charcoal & Tan
        { clothing: '#450A0A', accessory: '#000000' }, // Burgundy & Black
        { clothing: '#F9FAFB', accessory: '#1E40AF' }  // Cream & Navy
      ];
    }

    // 2. Adjust based on Age Group
    if (ageGroup === 'criança') {
      suggestions = suggestions.map(s => ({
        clothing: s.clothing === '#000000' || s.clothing === '#111827' ? '#60A5FA' : s.clothing,
        accessory: '#FBBF24' // Add a bright pop
      })).concat([{ clothing: '#F472B6', accessory: '#FFFFFF' }]);
    } else if (ageGroup === 'adolescente') {
      suggestions = suggestions.map(s => ({
        clothing: s.clothing,
        accessory: '#7C3AED' // More "trendy" purple/neon accents
      })).concat([{ clothing: '#111827', accessory: '#00FF00' }]); // Streetwear vibe
    } else if (ageGroup === 'idoso') {
      suggestions = suggestions.map(s => ({
        clothing: s.clothing === '#FACC15' || s.clothing === '#EF4444' ? '#92400E' : s.clothing,
        accessory: s.accessory === '#FBBF24' ? '#D1D5DB' : s.accessory
      })).concat([{ clothing: '#4B5563', accessory: '#1F2937' }]); // Muted/Classic
    }

    // 3. Adjust based on Event Time
    if (eventTime === 'night') {
      suggestions = suggestions.map(s => ({
        clothing: s.clothing === '#FFFFFF' || s.clothing === '#F9FAFB' ? '#111827' : s.clothing,
        accessory: s.accessory === '#FFFFFF' ? '#C0C0C0' : s.accessory
      })).concat([{ clothing: '#000000', accessory: '#C0C0C0' }]);
    } else if (eventTime === 'morning') {
      suggestions = suggestions.map(s => ({
        clothing: s.clothing === '#000000' ? '#F9FAFB' : s.clothing,
        accessory: s.accessory === '#000000' ? '#3B82F6' : s.accessory
      })).concat([{ clothing: '#FEF3C7', accessory: '#92400E' }]);
    } else if (eventTime === 'afternoon') {
      suggestions = suggestions.map(s => ({
        clothing: s.clothing,
        accessory: s.accessory === '#000000' ? '#78350F' : s.accessory // Warm earth tones
      })).concat([{ clothing: '#F97316', accessory: '#1F2937' }]);
    }

    // 4. Occasion Overrides (Final Polish)
    if (occasion === 'gym') {
      return [
        { clothing: '#EF4444', accessory: '#000000' },
        { clothing: '#10B981', accessory: '#1F2937' },
        { clothing: '#F59E0B', accessory: '#000000' }
      ];
    }

    if (occasion === 'park') {
      return [
        { clothing: '#ECFDF5', accessory: '#10B981' },
        { clothing: '#84CC16', accessory: '#78350F' },
        { clothing: '#F9FAFB', accessory: '#3B82F6' }
      ];
    }

    return suggestions.slice(0, 4); // Keep it concise
  };

  const applySuggestedColors = (clothing: string, accessory: string) => {
    setOptions(prev => ({
      ...prev,
      clothingColor: clothing,
      accessoryColor: accessory
    }));
  };

  const handleGenerate = async () => {
    if (!image) {
      alert(t('common.error.noImage'));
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
      // Geração agora usa IA real e consome créditos
      const success = await useCredit();
      if (!success) {
        alert(t('common.error.credits'));
        setLoading(false);
        return;
      }

      console.log("Iniciando geração de IA real...");
      setLoadingBreakdown(true);
      
      const [images, breakdownData] = await Promise.all([
        generateOutfitImages(image, options),
        generateOutfitBreakdown([image], options.gender, language)
      ]);
      
      setResults(images);
      setBreakdown(breakdownData);
      
      // Generate images for each item in the breakdown
      const generateItemImages = async () => {
        const updatedBreakdown = { ...breakdownData };
          
          const tasks: Promise<void>[] = [];

          // Clothing
          updatedBreakdown.clothingItems.forEach((item, i) => {
            tasks.push((async () => {
              const url = await generateItemImage(item.imagePrompt);
              if (url) {
                updatedBreakdown.clothingItems[i].imageUrl = url;
                setBreakdown({ ...updatedBreakdown });
              }
            })());
          });

          // Accessories
          updatedBreakdown.accessories.forEach((item, i) => {
            tasks.push((async () => {
              const url = await generateItemImage(item.imagePrompt);
              if (url) {
                updatedBreakdown.accessories[i].imageUrl = url;
                setBreakdown({ ...updatedBreakdown });
              }
            })());
          });

          // Footwear
          updatedBreakdown.footwear.forEach((item, i) => {
            tasks.push((async () => {
              const url = await generateItemImage(item.imagePrompt);
              if (url) {
                updatedBreakdown.footwear[i].imageUrl = url;
                setBreakdown({ ...updatedBreakdown });
              }
            })());
          });

          // Makeup
          if (updatedBreakdown.makeup) {
            tasks.push((async () => {
              const url = await generateItemImage(updatedBreakdown.makeup!.imagePrompt);
              if (url) {
                updatedBreakdown.makeup!.imageUrl = url;
                setBreakdown({ ...updatedBreakdown });
              }
            })());
          }

          // Grooming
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

      console.log("Busca concluída com sucesso.");

      if (auth.currentUser) {
        const path = 'generations';
        try {
          await addDoc(collection(db, path), {
            userId: auth.currentUser.uid,
            type: 'outfit',
            prompt: `Outfit simulation: ${options.gender} ${options.occasion} from ${options.country} with ${options.clothingColor} colors`,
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
    <div className="space-y-10">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-zinc-900 dark:bg-white rounded-2xl flex items-center justify-center transition-colors">
          <Shirt className="text-white dark:text-zinc-900 w-6 h-6" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white transition-colors">{t('outfit.title')}</h1>
            <HelpButton contentKey="help.outfit.desc" />
          </div>
          <p className="text-zinc-600 dark:text-zinc-400 transition-colors">{t('outfit.subtitle')}</p>
          <div className="mt-1 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 uppercase tracking-wider border border-emerald-200 dark:border-emerald-800 transition-colors">
            {t('outfit.freeSearch')}
          </div>
        </div>
      </div>

      <AdBanner placement="outfit" />

      {loading && (
        <div className="my-8">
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
              <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">{t('outfit.credits.available')}</p>
              <p className={`text-xl font-black transition-colors ${isCreditAnimating ? "text-white" : "text-zinc-900 dark:text-white"}`}>
                {profile.isUnlimited ? t('outfit.credits.unlimited') : totalCreditsVal}
              </p>
            </div>
          </div>
          {!profile.isUnlimited && totalCreditsVal <= 2 && totalCreditsVal > 0 && (
            <div className="flex items-center gap-3 px-4 py-2 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-xl border border-amber-100 dark:border-amber-800 text-sm font-bold animate-pulse transition-colors">
              <AlertCircle className="w-4 h-4" />
              {t('outfit.credits.low')}
              <Link to="/billing" className="underline ml-2">{t('outfit.credits.viewPlans')}</Link>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6 transition-colors">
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
                  {t('outfit.options.country')}
                  <Tooltip content={t('outfit.tooltip.country')} />
                </label>
                <select 
                  value={options.country}
                  onChange={(e) => setOptions({...options, country: e.target.value})}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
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

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center transition-colors">
                  {t('outfit.options.occasion')}
                  <Tooltip content={t('outfit.tooltip.occasion')} />
                </label>
                <select 
                  value={options.occasion}
                  onChange={(e) => setOptions({...options, occasion: e.target.value as any})}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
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
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center transition-colors">
                  {t('outfit.options.eventTime')}
                  <Tooltip content={t('outfit.tooltip.eventTime')} />
                </label>
                <select 
                  value={options.eventTime}
                  onChange={(e) => setOptions({...options, eventTime: e.target.value})}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="morning">{t('outfit.options.eventTime.morning')}</option>
                  <option value="afternoon">{t('outfit.options.eventTime.afternoon')}</option>
                  <option value="night">{t('outfit.options.eventTime.night')}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center transition-colors">
                  {t('outfit.options.eyewear')}
                  <Tooltip content={t('outfit.tooltip.eyewear')} />
                </label>
                <select 
                  value={options.eyewear}
                  onChange={(e) => setOptions({...options, eyewear: e.target.value})}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="nenhum">{t('outfit.options.eyewear.none')}</option>
                  <option value="com óculos">{t('outfit.options.eyewear.glasses')}</option>
                  <option value="óculos escuro">{t('outfit.options.eyewear.sunglasses')}</option>
                  <option value="esporte">{t('outfit.options.eyewear.sport')}</option>
                  <option value="de grau">{t('outfit.options.eyewear.prescription')}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-2 transition-colors">
                  <Palette className="w-4 h-4" /> {t('outfit.options.clothingColor')}
                  <Tooltip content={t('outfit.tooltip.colors')} />
                </label>
                <input 
                  type="color"
                  value={options.clothingColor}
                  onChange={(e) => setOptions({...options, clothingColor: e.target.value})}
                  className="w-full h-12 p-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl cursor-pointer transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-2 transition-colors">
                  <Watch className="w-4 h-4" /> {t('outfit.options.accessoryColor')}
                </label>
                <input 
                  type="color"
                  value={options.accessoryColor}
                  onChange={(e) => setOptions({...options, accessoryColor: e.target.value})}
                  className="w-full h-12 p-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl cursor-pointer transition-colors"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-black uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                {t('outfit.suggestedColor.apply')}
              </label>
              <div className="flex flex-wrap gap-3">
                {getSuggestedColorPairs().map((pair, idx) => (
                  <button
                    key={idx}
                    onClick={() => applySuggestedColors(pair.clothing, pair.accessory)}
                    className="group relative flex items-center gap-2 p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-zinc-900 dark:hover:border-white transition-all"
                  >
                    <div className="flex -space-x-2">
                      <div 
                        className="w-6 h-6 rounded-full border-2 border-white dark:border-zinc-900 shadow-sm"
                        style={{ backgroundColor: pair.clothing }}
                      />
                      <div 
                        className="w-6 h-6 rounded-full border-2 border-white dark:border-zinc-900 shadow-sm"
                        style={{ backgroundColor: pair.accessory }}
                      />
                    </div>
                    {options.clothingColor === pair.clothing && options.accessoryColor === pair.accessory && (
                      <Check className="w-3 h-3 text-zinc-900 dark:text-white" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center transition-colors">
                {t('outfit.options.suggestions')}
                <Tooltip content={t('outfit.tooltip.accessories')} />
              </label>
              <div className="grid grid-cols-2 gap-2">
                {accessorySuggestions[options.occasion].map((acc) => {
                  const IconComponent = (Icons as any)[accessoryIcons[acc]] || Icons.Circle;
                  return (
                    <button
                      key={acc}
                      onClick={() => toggleAccessory(acc)}
                      className={`p-4 rounded-2xl text-[10px] font-bold border transition-all flex flex-col items-center gap-2 text-center ${
                        options.accessories.includes(acc)
                          ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white shadow-lg'
                          : 'bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        options.accessories.includes(acc) 
                          ? 'bg-white/20 dark:bg-zinc-900/10' 
                          : 'bg-zinc-50 dark:bg-zinc-900'
                      }`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <span className="line-clamp-1">{t(acc)}</span>
                      {options.accessories.includes(acc) && (
                        <div className="absolute top-2 right-2">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {options.occasion === 'trabalho' && (
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 transition-colors">{t('outfit.options.workType')}</label>
                <select 
                  value={options.workType}
                  onChange={(e) => setOptions({...options, workType: e.target.value})}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="escritório">{t('outfit.options.work.office')}</option>
                  <option value="criativo">{t('outfit.options.work.creative')}</option>
                  <option value="saúde">{t('outfit.options.work.health')}</option>
                  <option value="tecnologia">{t('outfit.options.work.tech')}</option>
                  <option value="educação">{t('outfit.options.work.education')}</option>
                </select>
              </div>
            )}

            {options.occasion === 'evento' && (
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 transition-colors">{t('outfit.options.eventType')}</label>
                <select 
                  value={options.eventType}
                  onChange={(e) => setOptions({...options, eventType: e.target.value as any})}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="casamento">{t('outfit.options.event.wedding')}</option>
                  <option value="formal">{t('outfit.options.event.formal')}</option>
                  <option value="gala">{t('outfit.options.event.gala')}</option>
                </select>
              </div>
            )}

            <button 
              onClick={handleGenerate}
              disabled={!image || loading}
              className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-zinc-200 dark:shadow-none"
            >
              {loading ? t('outfit.button.generating') : (
                <>
                  <Sparkles className="w-5 h-5" />
                  {t('outfit.button.generate')}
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-white transition-colors">{t('outfit.results.title')}</h2>
                <div className="px-4 py-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-emerald-200 dark:border-emerald-800">
                  {t('gallery.ready') || 'Pronto para Compartilhar'}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {results.map((res, idx) => (
                  <div key={idx} className="relative group">
                    <img 
                      src={res} 
                      alt={`Look ${idx + 1}`} 
                      className={`w-full aspect-[3/4] object-cover rounded-[2rem] shadow-lg border-4 transition-colors border-white dark:border-zinc-800`}
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-[2rem] flex items-center justify-center">
                      <button className="px-6 py-2 bg-white text-zinc-900 rounded-full text-xs font-bold">{t('outfit.results.details')}</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex justify-end">
                <ShareButton imageUrl={results[0]} />
              </div>
            </div>

            <div className="lg:col-span-1">
              <StyleScore score={breakdown?.styleScore} />
            </div>
          </div>

          <AnimatePresence>
            {(loadingBreakdown || breakdown) && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="mt-12 space-y-8"
              >
                <div className="flex items-center gap-3">
                  <Info className="w-6 h-6 text-zinc-900 dark:text-white" />
                  <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
                    {language === 'pt' ? 'Detalhes do Look' : 'Look Details'}
                  </h3>
                  {loadingBreakdown && (
                    <div className="w-4 h-4 border-2 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin" />
                  )}
                </div>

                {breakdown && (
                  <div className="grid grid-cols-1 gap-8">
                    {/* Clothing Items */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <Shirt className="w-4 h-4" /> {language === 'pt' ? 'Vestuário' : 'Clothing'}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {breakdown.clothingItems.map((item, i) => (
                          <motion.div 
                            key={i}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white dark:bg-zinc-900 p-4 rounded-3xl border border-zinc-200 dark:border-zinc-800 flex gap-4 items-center"
                          >
                            <div 
                              className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 rounded-2xl overflow-hidden flex-shrink-0 cursor-zoom-in"
                              onClick={() => item.imageUrl && setSelectedImage(item.imageUrl)}
                            >
                              {item.imageUrl ? (
                                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover transition-transform hover:scale-110" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Shirt className="w-6 h-6 text-zinc-300" />
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-zinc-900 dark:text-white text-sm">{item.name}</p>
                              <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">{item.description}</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Accessories */}
                    {breakdown.accessories.length > 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                          <Gem className="w-4 h-4" /> {language === 'pt' ? 'Acessórios' : 'Accessories'}
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {breakdown.accessories.map((item, i) => (
                            <motion.div 
                              key={i}
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="bg-white dark:bg-zinc-900 p-4 rounded-3xl border border-zinc-200 dark:border-zinc-800 flex gap-4 items-center"
                            >
                              <div 
                                className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 rounded-2xl overflow-hidden flex-shrink-0 cursor-zoom-in"
                                onClick={() => item.imageUrl && setSelectedImage(item.imageUrl)}
                              >
                                {item.imageUrl ? (
                                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover transition-transform hover:scale-110" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <Watch className="w-6 h-6 text-zinc-300" />
                                  </div>
                                )}
                              </div>
                              <div>
                                <p className="font-bold text-zinc-900 dark:text-white text-sm">{item.name}</p>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">{item.description}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Footwear */}
                    {breakdown.footwear.length > 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                          <Footprints className="w-4 h-4" /> {language === 'pt' ? 'Calçados' : 'Footwear'}
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {breakdown.footwear.map((item, i) => (
                            <motion.div 
                              key={i}
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="bg-white dark:bg-zinc-900 p-4 rounded-3xl border border-zinc-200 dark:border-zinc-800 flex gap-4 items-center"
                            >
                              <div 
                                className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 rounded-2xl overflow-hidden flex-shrink-0 cursor-zoom-in"
                                onClick={() => item.imageUrl && setSelectedImage(item.imageUrl)}
                              >
                                {item.imageUrl ? (
                                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover transition-transform hover:scale-110" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <Footprints className="w-6 h-6 text-zinc-300" />
                                  </div>
                                )}
                              </div>
                              <div>
                                <p className="font-bold text-zinc-900 dark:text-white text-sm">{item.name}</p>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">{item.description}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Makeup / Grooming */}
                    {(breakdown.makeup || breakdown.grooming) && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                          <Sparkle className="w-4 h-4" /> {breakdown.makeup ? (language === 'pt' ? 'Maquiagem' : 'Makeup') : (language === 'pt' ? 'Grooming' : 'Grooming')}
                        </h4>
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="bg-white dark:bg-zinc-900 p-6 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row gap-6 items-center"
                        >
                          <div 
                            className="w-32 h-32 bg-zinc-100 dark:bg-zinc-800 rounded-[1.5rem] overflow-hidden flex-shrink-0 cursor-zoom-in"
                            onClick={() => (breakdown.makeup?.imageUrl || breakdown.grooming?.imageUrl) && setSelectedImage(breakdown.makeup?.imageUrl || breakdown.grooming?.imageUrl || null)}
                          >
                            {(breakdown.makeup?.imageUrl || breakdown.grooming?.imageUrl) ? (
                              <img src={breakdown.makeup?.imageUrl || breakdown.grooming?.imageUrl} alt="Makeup/Grooming" className="w-full h-full object-cover transition-transform hover:scale-110" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Sparkle className="w-10 h-10 text-zinc-300" />
                              </div>
                            )}
                          </div>
                          <div className="space-y-2 flex-1">
                            <p className="font-bold text-zinc-900 dark:text-white text-lg">
                              {breakdown.makeup ? (language === 'pt' ? 'Estilo de Maquiagem' : 'Makeup Style') : (language === 'pt' ? 'Cuidados Pessoais' : 'Grooming')}
                            </p>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400">
                              {breakdown.makeup?.description || breakdown.grooming?.description}
                            </p>
                            {breakdown.makeup && (
                              <div className="flex flex-wrap gap-4 mt-4">
                                <div className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full text-xs font-bold text-zinc-700 dark:text-zinc-300">
                                  {language === 'pt' ? 'Tons:' : 'Tones:'} {breakdown.makeup.tones}
                                </div>
                                <div className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full text-xs font-bold text-zinc-700 dark:text-zinc-300">
                                  {language === 'pt' ? 'Batom:' : 'Lipstick:'} {breakdown.makeup.lipstickColor}
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <PhotoChangeModal 
        isOpen={isPhotoModalOpen}
        onClose={() => setIsPhotoModalOpen(false)}
        onKeep={() => confirmGenderChange(true)}
        onNew={() => confirmGenderChange(false)}
      />

      <AnimatePresence>
        {selectedImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 md:p-12 cursor-zoom-out"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-5xl w-full aspect-square md:aspect-auto md:h-full flex items-center justify-center"
            >
              <img 
                src={selectedImage} 
                alt="Enlarged view" 
                className="max-w-full max-h-full object-contain rounded-3xl shadow-2xl"
              />
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-colors"
              >
                <Icons.X className="w-6 h-6" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
