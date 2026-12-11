import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { ExternalLink, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Ad {
  id: string;
  type: 'image' | 'banner' | 'video';
  url: string;
  link: string;
  title: string;
  placement: string;
}

interface AdBannerProps {
  placement: string;
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({ placement, className = "" }) => {
  const [ad, setAd] = useState<Ad | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const fetchAd = async () => {
      try {
        // Fetch ads for specific placement or 'all'
        const q = query(
          collection(db, 'marketing'),
          where('placement', 'in', [placement, 'all']),
          limit(5) // Get a few to pick one randomly
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          const ads = snap.docs.map(d => ({ id: d.id, ...d.data() } as Ad));
          const randomAd = ads[Math.floor(Math.random() * ads.length)];
          setAd(randomAd);
        }
      } catch (err) {
        console.error("Error fetching ad:", err);
      }
    };

    fetchAd();
  }, [placement]);

  if (!ad || !isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`relative group ${className}`}
      >
        <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm hover:shadow-md transition-all">
          <button
            onClick={() => setIsVisible(false)}
            className="absolute top-2 right-2 z-10 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X size={12} />
          </button>
          
          <a 
            href={ad.link} 
            target="_blank" 
            rel="noopener noreferrer"
            className="block"
          >
            {ad.type === 'video' ? (
              <div className="aspect-[21/9] bg-zinc-900 flex items-center justify-center">
                <p className="text-white font-black text-xs uppercase tracking-widest">Patrocinado: {ad.title}</p>
              </div>
            ) : (
              <img 
                src={ad.url} 
                alt={ad.title} 
                className="w-full h-auto object-cover max-h-[120px]"
              />
            )}
            
            <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/60 to-transparent flex justify-between items-center">
              <span className="text-[10px] font-black text-white uppercase tracking-wider truncate mr-2">
                {ad.title}
              </span>
              <ExternalLink size={10} className="text-white shrink-0" />
            </div>
          </a>
        </div>
        <div className="absolute -top-2 -left-2 px-2 py-0.5 bg-zinc-900 text-[8px] font-black text-white uppercase rounded-md tracking-tighter">
          AD
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
