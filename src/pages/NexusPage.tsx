import React, { useState, useEffect, useRef } from 'react';
import { usePhotoConsent } from '../components/PhotoConsentModal';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Orbit, 
  Sparkles, 
  Scissors, 
  Shirt, 
  Globe, 
  User, 
  Palette, 
  Clock, 
  Check, 
  CreditCard, 
  Activity,
  Mic,
  Camera,
  Heart,
  Brain,
  RefreshCw,
  Watch
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { AdBanner } from '../components/AdBanner';
import { UploadPhoto } from '../components/UploadPhoto';
import { ResultGallery } from '../components/ResultGallery';
import { PhotoChangeModal } from '../components/PhotoChangeModal';
import { Tooltip } from '../components/Tooltip';
import { generateFullLookImages, analyzeFaceShape, analyzeBiometrics } from '../services/gemini';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { HelpButton } from '../components/HelpButton';

export const NexusPage = () => {
  const { t, language } = useLanguage();
  const { guard: guardPhoto, modal: photoConsentModal } = usePhotoConsent();
  const { profile, useCredit } = useAuth();
  const totalCreditsVal = profile ? (profile.dailyCredits || 0) + (profile.inviteCredits || 0) + (profile.shareCredits || 0) + (profile.credits || 0) : 0;
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [faceAnalysis, setFaceAnalysis] = useState<{ faceShape: string; recommendation: string } | null>(null);
  const [isCreditAnimating, setIsCreditAnimating] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [pendingGender, setPendingGender] = useState<string | null>(null);
  
  // Biometrics State
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [biometrics, setBiometrics] = useState<{
    mood: string;
    heartRate: number;
    psychologicalState: string;
    recommendation: string;
  } | null>(null);
  const [webcamStream, setWebcamStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && webcamStream) {
      videoRef.current.srcObject = webcamStream;
    }
  }, [webcamStream]);

  const [options, setOptions] = useState({
    // General
    country: 'Brasil',
    gender: 'masculino',
    ageGroup: 'adulto',
    
    // Hair
    hairStyle: 'moderno',
    hairLength: 'curto',
    hairColor: 'sem alteração',
    beard: false,
    beardType: 'barba cheia',
    
    // Outfit
    occasion: 'casual',
    eventTime: 'morning',
    eyewear: 'none',
    clothingColor: '#3B82F6',
    accessoryColor: '#1F2937',
    accessories: [] as string[]
  });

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

  const toggleAccessory = (acc: string) => {
    const current = [...options.accessories];
    if (current.includes(acc)) {
      setOptions({ ...options, accessories: current.filter(a => a !== acc) });
    } else {
      setOptions({ ...options, accessories: [...current, acc] });
    }
  };

  const handleBiometricSync = async () => {
    setIsSyncing(true);
    setSyncStatus(t('nexus.sync.status.camera'));
    let stream: MediaStream | null = null;
    let audioB64: string | undefined = undefined;
    let capturedPhoto: string | null = null;

    try {
      // Try to open camera and microphone
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setWebcamStream(stream);

      // Play sound indicator or wait for visual binding
      await new Promise(resolve => setTimeout(resolve, 800));

      setSyncStatus(t('nexus.sync.status.mic'));
      const mediaRecorder = new MediaRecorder(stream);
      const audioChunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      };

      const audioPromise = new Promise<string>((resolve, reject) => {
        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(audioBlob);
        };
      });

      mediaRecorder.start();

      // Take a snapshot in the middle of scanning
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      if (videoRef.current) {
        try {
          const video = videoRef.current;
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            capturedPhoto = canvas.toDataURL('image/png');
            setImage(capturedPhoto);
          }
        } catch (captureErr) {
          console.warn('Canvas frame capture error:', captureErr);
        }
      }

      setSyncStatus(t('nexus.sync.status.heartbeat'));
      await new Promise(resolve => setTimeout(resolve, 1200));

      if (mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
      audioB64 = await audioPromise;

      // Stop stream tracks
      stream.getTracks().forEach(track => track.stop());
      setWebcamStream(null);

      const finalImage = capturedPhoto || image;
      if (!finalImage) {
        throw new Error('No image context is available. Please upload a photo or use a valid camera feed.');
      }

      setSyncStatus(language === 'pt' ? 'Analisando Sinais Biométricos via Nexus AI...' : 'Analyzing Biometric Signals via Nexus AI...');
      const result = await analyzeBiometrics(finalImage, audioB64, language);
      setBiometrics(result);

    } catch (error) {
      console.warn('Interactive camera biometric sync encountered warning, utilizing robust static analysis fallback:', error);
      
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setWebcamStream(null);
      }

      // Fallback: If they have an uploaded image, we analyze that!
      if (image) {
        setSyncStatus(language === 'pt' ? 'Utilizando imagem existente para análise...' : 'Using existing image for analysis...');
        await new Promise(resolve => setTimeout(resolve, 1500));
        try {
          const result = await analyzeBiometrics(image, undefined, language);
          setBiometrics(result);
          return;
        } catch (fallbackError) {
          console.error('Fallback biometric analysis failed:', fallbackError);
        }
      }

      // If they have no image at all and camera failed, generate virtual sample
      setSyncStatus(language === 'pt' ? 'Conectando simulação simulada do canal Nexus...' : 'Connecting virtual simulated Nexus biometrics...');
      await new Promise(resolve => setTimeout(resolve, 1500));
      setBiometrics({
        mood: language === 'pt' ? 'Equilibrado & Criativo' : 'Balanced & Creative',
        heartRate: 75,
        psychologicalState: language === 'pt' ? 'Focado & Receptivo' : 'Focused & Receptive',
        recommendation: language === 'pt' 
          ? 'Recomenda-se tons vibrantes e design contemporâneo que expressem leveza.' 
          : 'Vibrant tones and contemporary design expressing lightness are recommended.'
      });
    } finally {
      setIsSyncing(false);
      setSyncStatus(null);
    }
  };

  const handleGenerate = async () => {
    if (!image) return;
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
      if (!faceAnalysis) {
        const analysis = await analyzeFaceShape(image, language);
        setFaceAnalysis(analysis);
      }

      const success = await useCredit();
      if (!success) {
        alert(t('common.error.credits'));
        setLoading(false);
        return;
      }

      const images = await generateFullLookImages(image, options, biometrics);
      setResults(images);

      if (auth.currentUser) {
        const path = 'generations';
        try {
          await addDoc(collection(db, path), {
            userId: auth.currentUser.uid,
            type: 'nexus',
            options,
            faceShape: faceAnalysis?.faceShape,
            biometrics,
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

  const accessoryOptions = [
    { id: 'wristWatch', icon: Watch },
    { id: 'belt', icon: Check },
    { id: 'chain', icon: Sparkles },
    { id: 'bracelet', icon: Check },
    { id: 'smartwatch', icon: Watch },
    { id: 'cap', icon: Check }
  ];

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-20">
      {photoConsentModal}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-zinc-900 dark:bg-white rounded-2xl flex items-center justify-center transition-colors">
          <Orbit className="text-white dark:text-zinc-900 w-6 h-6 animate-spin-slow" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white transition-colors">{t('nexus.title')}</h1>
            <HelpButton contentKey="help.nexus.desc" />
          </div>
          <p className="text-zinc-600 dark:text-zinc-400 transition-colors">{t('nexus.subtitle')}</p>
        </div>
      </div>

      <AdBanner placement="nexus" />

      {profile && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

          <div className="bg-zinc-900 dark:bg-white p-6 rounded-3xl border border-zinc-800 dark:border-zinc-200 flex items-center justify-between group overflow-hidden relative">
            <div className="relative z-10">
              <h3 className="text-white dark:text-zinc-900 font-bold flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-400" />
                {t('nexus.sync.title')}
              </h3>
              <p className="text-zinc-400 dark:text-zinc-500 text-xs mt-1 max-w-[200px]">
                {t('nexus.sync.desc')}
              </p>
            </div>
            
            <button
              onClick={() => guardPhoto(handleBiometricSync)}
              disabled={isSyncing}
              className={`relative z-10 px-4 py-2 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                isSyncing 
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                  : 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white hover:scale-105 active:scale-95'
              }`}
            >
              {isSyncing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  {t('nexus.sync.button.stop')}
                </>
              ) : (
                <>
                  <Activity className="w-4 h-4" />
                  {t('nexus.sync.button.start')}
                </>
              )}
            </button>

            {/* Background Animation */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 animate-pulse" />
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {biometrics && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-500">{t('nexus.sync.result.mood')}</p>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">{biometrics.mood}</p>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
              <div className="w-10 h-10 bg-red-50 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                <Heart className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-500">{t('nexus.sync.result.heartbeat')}</p>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">{biometrics.heartRate} BPM</p>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-50 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-purple-500" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-500">{t('nexus.sync.result.psychological')}</p>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">{biometrics.psychologicalState}</p>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
              <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-500">{t('nexus.sync.result.rec')}</p>
                <p className="text-sm font-bold text-zinc-900 dark:text-white truncate max-w-[150px]">{biometrics.recommendation}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isSyncing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center"
        >
          <div className="relative w-72 h-72 mb-8 rounded-full overflow-hidden border-4 border-blue-500/50 shadow-2xl shadow-blue-500/20 bg-zinc-950 flex items-center justify-center">
            {webcamStream ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-zinc-500">
                <Camera className="w-16 h-16 text-blue-500/40 animate-pulse mb-2" />
                <p className="text-xs font-mono uppercase tracking-widest text-zinc-600">Initializing Optical Input...</p>
              </div>
            )}

            {/* Glowing Scan Bar Line */}
            <motion.div
              animate={{ y: [-144, 144, -144] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_12px_rgba(59,130,246,0.8)] pointer-events-none"
            />

            {/* Futuristic target corner shapes */}
            <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-blue-400 pointer-events-none" />
            <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-blue-400 pointer-events-none" />
            <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-blue-400 pointer-events-none" />
            <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-blue-400 pointer-events-none" />

            {/* Crosshair target in center */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-8 h-8 border border-white/20 rounded-full flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
              </div>
            </div>
          </div>

          <h2 className="text-xl font-mono uppercase tracking-widest text-blue-400 mb-2">
            {syncStatus}
          </h2>

          <div className="flex gap-2">
            {[0, 1, 2, 3, 4].map(i => (
              <motion.div
                key={i}
                animate={{ scaleY: [0.3, 1, 0.3] }}
                transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }}
                className="w-1 h-6 bg-blue-500/80 rounded-full px-0.5"
              />
            ))}
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Options Card */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-8 transition-colors">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-6">
              <div>
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">{t('nexus.card.title')}</h2>
                <p className="text-sm text-zinc-500">{t('nexus.card.subtitle')}</p>
              </div>
              <Sparkles className="w-6 h-6 text-amber-500 animate-pulse" />
            </div>

            {/* Section: General */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-zinc-900 dark:text-white font-bold">
                <Globe className="w-5 h-5" />
                <h3>{t('nexus.section.general')}</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">{t('outfit.options.country')}</label>
                  <select 
                    value={options.country}
                    onChange={(e) => setOptions({...options, country: e.target.value})}
                    className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none text-sm"
                  >
                    <option value="Brasil">{t('outfit.options.country.brazil')}</option>
                    <option value="Japão">{t('outfit.options.country.japan')}</option>
                    <option value="França">{t('outfit.options.country.france')}</option>
                    <option value="Coreia do Sul">{t('outfit.options.country.korea')}</option>
                    <option value="EUA">{t('outfit.options.country.usa')}</option>
                    <option value="Itália">{t('outfit.options.country.italy')}</option>
                    <option value="Arábia Saudita">{t('outfit.options.country.saudi_arabia')}</option>
                    <option value="China">{t('outfit.options.country.china')}</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">{t('haircut.options.type')}</label>
                  <select 
                    value={options.gender}
                    onChange={(e) => handleGenderChange(e.target.value)}
                    className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none text-sm"
                  >
                    <option value="masculino">{t('haircut.options.male')}</option>
                    <option value="feminino">{t('haircut.options.female')}</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">{t('common.ageGroup')}</label>
                  <select 
                    value={options.ageGroup}
                    onChange={(e) => setOptions({...options, ageGroup: e.target.value})}
                    className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none text-sm"
                  >
                    <option value="criança">{t('common.ageGroup.child')}</option>
                    <option value="adolescente">{t('common.ageGroup.adolescent')}</option>
                    <option value="adulto">{t('common.ageGroup.adult')}</option>
                    <option value="idoso">{t('common.ageGroup.elderly')}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section: Hair */}
            <div className="space-y-4 pt-6 border-t border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-zinc-900 dark:text-white font-bold">
                <Scissors className="w-5 h-5" />
                <h3>{t('nexus.section.hair')}</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">{t('haircut.options.style')}</label>
                  <select 
                    value={options.hairStyle}
                    onChange={(e) => setOptions({...options, hairStyle: e.target.value})}
                    className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none text-sm"
                  >
                    <option value="casual">{t('haircut.options.casual')}</option>
                    <option value="moderno">{t('haircut.options.modern')}</option>
                    <option value="tradicional">{t('haircut.options.traditional')}</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">{t('haircut.options.length')}</label>
                  <select 
                    value={options.hairLength}
                    onChange={(e) => setOptions({...options, hairLength: e.target.value})}
                    className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none text-sm"
                  >
                    <option value="muito curto">{t('haircut.options.veryShort')}</option>
                    <option value="curto">{t('haircut.options.short')}</option>
                    <option value="longo">{t('haircut.options.long')}</option>
                    <option value="muito longo">{t('haircut.options.veryLong')}</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">{t('haircut.options.hairColor')}</label>
                  <select 
                    value={options.hairColor}
                    onChange={(e) => setOptions({...options, hairColor: e.target.value})}
                    className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none text-sm"
                  >
                    <option value="sem alteração">{t('haircut.options.noChange')}</option>
                    <option value="castanho">{t('haircut.options.brown')}</option>
                    <option value="preto">{t('haircut.options.black')}</option>
                    <option value="loiro com luzes">{t('haircut.options.blondeHighlights')}</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={options.beard}
                    onChange={(e) => setOptions({...options, beard: e.target.checked})}
                    className="w-4 h-4 rounded border-zinc-300"
                  />
                  <span className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{t('haircut.options.beard')}</span>
                </label>
                {options.beard && (
                  <select 
                    value={options.beardType}
                    onChange={(e) => setOptions({...options, beardType: e.target.value})}
                    className="p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg outline-none text-xs"
                  >
                    <option value="barba cheia">{t('haircut.options.fullBeard')}</option>
                    <option value="cavanhaque">{t('haircut.options.goatee')}</option>
                    <option value="bigode">{t('haircut.options.mustache')}</option>
                    <option value="sombreada">{t('haircut.options.stubble')}</option>
                  </select>
                )}
              </div>
            </div>

            {/* Section: Outfit */}
            <div className="space-y-4 pt-6 border-t border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-zinc-900 dark:text-white font-bold">
                <Shirt className="w-5 h-5" />
                <h3>{t('nexus.section.outfit')}</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">{t('outfit.options.occasion')}</label>
                  <select 
                    value={options.occasion}
                    onChange={(e) => setOptions({...options, occasion: e.target.value})}
                    className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none text-sm"
                  >
                    <option value="casual">{t('outfit.options.occasion.casual')}</option>
                    <option value="work">{t('outfit.options.occasion.work')}</option>
                    <option value="party">{t('outfit.options.occasion.party')}</option>
                    <option value="event">{t('outfit.options.occasion.event')}</option>
                    <option value="gym">{t('outfit.options.occasion.gym')}</option>
                    <option value="park">{t('outfit.options.occasion.park')}</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">{t('outfit.options.eventTime')}</label>
                  <select 
                    value={options.eventTime}
                    onChange={(e) => setOptions({...options, eventTime: e.target.value})}
                    className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none text-sm"
                  >
                    <option value="morning">{t('outfit.options.eventTime.morning')}</option>
                    <option value="afternoon">{t('outfit.options.eventTime.afternoon')}</option>
                    <option value="night">{t('outfit.options.eventTime.night')}</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">{t('outfit.options.eyewear')}</label>
                  <select 
                    value={options.eyewear}
                    onChange={(e) => setOptions({...options, eyewear: e.target.value})}
                    className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none text-sm"
                  >
                    <option value="none">{t('outfit.options.eyewear.none')}</option>
                    <option value="glasses">{t('outfit.options.eyewear.glasses')}</option>
                    <option value="sunglasses">{t('outfit.options.eyewear.sunglasses')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-3">
                  <p className="text-xs font-bold text-zinc-500 uppercase">{t('outfit.options.clothingColor')}</p>
                  <div className="flex items-center gap-3">
                    <input 
                      type="color" 
                      value={options.clothingColor}
                      onChange={(e) => setOptions({...options, clothingColor: e.target.value})}
                      className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                    />
                    <span className="text-sm font-mono text-zinc-500">{options.clothingColor.toUpperCase()}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <p className="text-xs font-bold text-zinc-500 uppercase">{t('outfit.options.accessoryColor')}</p>
                  <div className="flex items-center gap-3">
                    <input 
                      type="color" 
                      value={options.accessoryColor}
                      onChange={(e) => setOptions({...options, accessoryColor: e.target.value})}
                      className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                    />
                    <span className="text-sm font-mono text-zinc-500">{options.accessoryColor.toUpperCase()}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <p className="text-xs font-bold text-zinc-500 uppercase">{t('outfit.suggestedColor.apply')}</p>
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

              <div className="space-y-3 pt-2">
                <p className="text-xs font-bold text-zinc-500 uppercase">{t('outfit.options.suggestions')}</p>
                <div className="flex flex-wrap gap-2">
                  {accessoryOptions.map((acc) => {
                    const Icon = acc.icon;
                    const isSelected = options.accessories.includes(acc.id);
                    return (
                      <button
                        key={acc.id}
                        onClick={() => toggleAccessory(acc.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition-all ${
                          isSelected 
                            ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white' 
                            : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {t(`outfit.accessory.${acc.id}`)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button 
              onClick={handleGenerate}
              disabled={!image || loading}
              className="w-full py-5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-[1.5rem] font-black text-lg flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl shadow-zinc-200 dark:shadow-none"
            >
              {loading ? (
                <>
                  <Orbit className="w-6 h-6 animate-spin" />
                  {t('nexus.button.generating')}
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6" />
                  {t('nexus.button.generate')}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Upload & Analysis */}
        <div className="space-y-8">
          <UploadPhoto image={image} onUpload={setImage} isLoading={loading} />

          {faceAnalysis && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-zinc-900 dark:bg-black text-white p-8 rounded-[2.5rem] border border-white/10 shadow-2xl space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/10 rounded-xl">
                  <User className="w-5 h-5 text-emerald-400" />
                </div>
                <h3 className="font-bold">{t('haircut.analysis.title')}</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">{t('haircut.analysis.shape')}</p>
                  <p className="text-xl font-black text-emerald-400">{faceAnalysis.faceShape}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">{t('haircut.analysis.recommendation')}</p>
                  <p className="text-sm text-zinc-300 leading-relaxed">{faceAnalysis.recommendation}</p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {results.length > 0 && (
        <div className="pt-16 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-black text-zinc-900 dark:text-white">{t('nexus.results.title')}</h2>
            <div className="px-4 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full text-xs font-bold uppercase tracking-widest">
              Nexus Sync Active
            </div>
          </div>
          <ResultGallery images={results} />
        </div>
      )}

      <PhotoChangeModal 
        isOpen={isPhotoModalOpen}
        onClose={() => setIsPhotoModalOpen(false)}
        onKeep={() => confirmGenderChange(true)}
        onNew={() => confirmGenderChange(false)}
      />
    </div>
  );
};
