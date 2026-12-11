import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, MessageCircle, Share2, Award, X, Download, Copy, Instagram, Facebook, Mail, Send, Pin, Swords, Trophy, Sparkles, TrendingUp } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot, doc, updateDoc, increment, addDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

interface Post {
  id: string;
  userId: string;
  userName?: string;
  userPhoto?: string;
  imageUrl: string;
  type: string;
  likes: number;
  votes: number;
  createdAt: any;
}

export const StyleFeed = () => {
  const { t } = useLanguage();
  const { user, rewardCredits } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [view, setView] = useState<'feed' | 'battle'>('feed');
  const [battlePair, setBattlePair] = useState<Post[]>([]);
  const [selectedItem, setSelectedItem] = useState<Post | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [winnerId, setWinnerId] = useState<string | null>(null);
  const [showReward, setShowReward] = useState(false);

  // Fetch posts for the feed
  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedPosts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Post[];
      setPosts(fetchedPosts);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'posts');
    });

    return () => unsubscribe();
  }, []);

  // Prepare a battle pair
  useEffect(() => {
    if (view === 'battle' && posts.length >= 2) {
      const shuffled = [...posts].sort(() => 0.5 - Math.random());
      setBattlePair(shuffled.slice(0, 2));
      setWinnerId(null);
    }
  }, [view, posts]);

  const handleVote = async (winner: Post) => {
    if (winnerId) return;
    setWinnerId(winner.id);

    try {
      const postRef = doc(db, 'posts', winner.id);
      await updateDoc(postRef, {
        votes: increment(1)
      });

      // Reward user with a tiny bit of credit for participating
      if (user) {
        await rewardCredits(0.1);
        setShowReward(true);
        setTimeout(() => setShowReward(false), 3000);
      }

      // Wait a bit then show next battle
      setTimeout(() => {
        const shuffled = [...posts].sort(() => 0.5 - Math.random());
        setBattlePair(shuffled.slice(0, 2));
        setWinnerId(null);
      }, 1500);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `posts/${winner.id}`);
    }
  };

  const handleLike = async (post: Post) => {
    try {
      const postRef = doc(db, 'posts', post.id);
      await updateDoc(postRef, {
        likes: increment(1)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `posts/${post.id}`);
    }
  };

  const handleShare = (item: Post) => {
    setSelectedItem(item);
    setShowShareModal(true);
  };

  const shareToWhatsApp = () => {
    if (!selectedItem) return;
    const text = `Confira este estilo incrível no Style AI App: ${selectedItem.imageUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareToFacebook = () => {
    if (!selectedItem) return;
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(selectedItem.imageUrl)}`, '_blank');
  };

  const shareToPinterest = () => {
    if (!selectedItem) return;
    const description = t('viral.share.title');
    window.open(`https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(window.location.href)}&media=${encodeURIComponent(selectedItem.imageUrl)}&description=${encodeURIComponent(description)}`, '_blank');
  };

  const shareToEmail = () => {
    if (!selectedItem) return;
    const subject = t('viral.share.title');
    const body = `Confira este estilo incrível: ${selectedItem.imageUrl}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const saveToDevice = async () => {
    if (!selectedItem) return;
    try {
      const response = await fetch(selectedItem.imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `style-${selectedItem.id}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error saving image:', error);
    }
  };

  const copyLink = () => {
    if (!selectedItem) return;
    navigator.clipboard.writeText(selectedItem.imageUrl);
  };

  return (
    <div className="space-y-8">
      {/* Header & Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-zinc-900 dark:text-white flex items-center gap-3">
            {view === 'feed' ? <TrendingUp className="w-8 h-8 text-amber-500" /> : <Swords className="w-8 h-8 text-red-500" />}
            {view === 'feed' ? t('viral.feed.title') : t('viral.battle.title')}
          </h2>
          <p className="text-sm text-zinc-500">{view === 'feed' ? t('viral.feed.subtitle') : t('viral.battle.subtitle')}</p>
        </div>
        
        <div className="flex p-1 bg-zinc-100 dark:bg-zinc-800 rounded-2xl w-fit">
          <button 
            onClick={() => setView('feed')}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${view === 'feed' ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-700'}`}
          >
            Feed
          </button>
          <button 
            onClick={() => setView('battle')}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${view === 'battle' ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-700'}`}
          >
            {t('viral.battle.title').split(' ')[0]}
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {view === 'feed' ? (
          <motion.div 
            key="feed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {posts.length > 0 ? posts.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="group relative bg-white dark:bg-zinc-900 rounded-[2.5rem] overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-xl transition-all"
              >
                <div className="aspect-[4/5] overflow-hidden relative">
                  <img 
                    src={item.imageUrl} 
                    alt={item.type}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-black/50 backdrop-blur-md text-white text-[10px] font-bold rounded-full uppercase tracking-widest">
                      {item.type}
                    </span>
                  </div>
                  
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <button 
                      onClick={() => handleShare(item)}
                      className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-all transform hover:scale-110"
                    >
                      <Share2 className="w-6 h-6" />
                    </button>
                    <button 
                      onClick={() => {
                        setSelectedItem(item);
                        saveToDevice();
                      }}
                      className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-all transform hover:scale-110"
                    >
                      <Download className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {item.userPhoto ? (
                        <img src={item.userPhoto} alt={item.userName} className="w-8 h-8 rounded-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold uppercase">
                          {item.userName?.[0] || 'U'}
                        </div>
                      )}
                      <span className="text-sm font-bold text-zinc-900 dark:text-white truncate max-w-[100px]">{item.userName || 'Anonymous'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-zinc-400">
                      <button 
                        onClick={() => handleLike(item)}
                        className="hover:text-red-500 transition-colors flex items-center gap-1"
                      >
                        <Heart className={`w-4 h-4 ${item.likes > 0 ? 'fill-red-500 text-red-500' : ''}`} />
                        <span className="text-[10px] font-bold">{item.likes || 0}</span>
                      </button>
                      <div className="flex items-center gap-1">
                        <Trophy className="w-4 h-4 text-amber-500" />
                        <span className="text-[10px] font-bold">{item.votes || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )) : (
              <div className="col-span-full py-20 text-center space-y-4">
                <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto">
                  <Sparkles className="w-10 h-10 text-zinc-300" />
                </div>
                <p className="text-zinc-500 font-medium">Nenhum estilo compartilhado ainda. Seja o primeiro!</p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div 
            key="battle"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-4xl mx-auto"
          >
            {battlePair.length === 2 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden md:flex">
                  <div className="w-16 h-16 bg-white dark:bg-zinc-900 rounded-full border-4 border-zinc-100 dark:border-zinc-800 flex items-center justify-center shadow-2xl">
                    <span className="text-2xl font-black italic text-red-500">VS</span>
                  </div>
                </div>

                {battlePair.map((post, idx) => (
                  <motion.div
                    key={post.id}
                    whileHover={{ y: -10 }}
                    className={`relative group rounded-[3rem] overflow-hidden border-4 transition-all duration-500 cursor-pointer ${winnerId === post.id ? 'border-emerald-500 shadow-[0_0_50px_rgba(16,185,129,0.3)]' : winnerId && winnerId !== post.id ? 'opacity-40 grayscale border-transparent' : 'border-transparent hover:border-amber-500'}`}
                    onClick={() => handleVote(post)}
                  >
                    <div className="aspect-[3/4] relative">
                      <img 
                        src={post.imageUrl} 
                        alt="Battle Style" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                      
                      <div className="absolute bottom-8 left-0 right-0 px-8 flex flex-col items-center text-center space-y-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white text-xs font-bold">
                            {post.userName?.[0] || 'U'}
                          </div>
                          <span className="text-white font-bold text-sm">{post.userName || 'Anonymous'}</span>
                        </div>
                        
                        {!winnerId && (
                          <button className="px-8 py-3 bg-white text-zinc-900 rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 transition-transform shadow-xl">
                            {t('viral.battle.vote')}
                          </button>
                        )}

                        {winnerId === post.id && (
                          <motion.div 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="flex flex-col items-center gap-2"
                          >
                            <Trophy className="w-12 h-12 text-amber-400" />
                            <span className="text-white font-black text-xl uppercase tracking-tighter">{t('viral.battle.winner')}</span>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="py-20 text-center">
                <p className="text-zinc-500">Carregando batalha...</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reward Toast */}
      <AnimatePresence>
        {showReward && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] px-6 py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl shadow-2xl flex items-center gap-3 font-black"
          >
            <Sparkles className="w-6 h-6 text-amber-500 animate-pulse" />
            <span>{t('viral.battle.reward')}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Modal (Same as before but with Post type) */}
      <AnimatePresence>
        {showShareModal && selectedItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-zinc-900 rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black text-zinc-900 dark:text-white">{t('viral.share.title')}</h3>
                  <button 
                    onClick={() => setShowShareModal(false)}
                    className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-zinc-100 dark:border-zinc-800">
                  <img 
                    src={selectedItem.imageUrl} 
                    alt="Share Preview" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
                  <button onClick={shareToWhatsApp} className="flex flex-col items-center gap-2 group">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Send className="w-6 h-6 rotate-[-45deg]" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">WhatsApp</span>
                  </button>
                  <button onClick={shareToFacebook} className="flex flex-col items-center gap-2 group">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Facebook className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Facebook</span>
                  </button>
                  <button onClick={copyLink} className="flex flex-col items-center gap-2 group">
                    <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Instagram className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Instagram</span>
                  </button>
                  <button onClick={shareToPinterest} className="flex flex-col items-center gap-2 group">
                    <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Pin className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Pinterest</span>
                  </button>
                  <button onClick={shareToEmail} className="flex flex-col items-center gap-2 group">
                    <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Mail className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">E-mail</span>
                  </button>
                  <button onClick={copyLink} className="flex flex-col items-center gap-2 group">
                    <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Copy className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">{t('viral.share.copy')}</span>
                  </button>
                </div>

                <button 
                  onClick={saveToDevice}
                  className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <Download className="w-5 h-5" />
                  {t('viral.share.save')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

