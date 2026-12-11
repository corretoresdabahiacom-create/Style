import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { doc, getDoc, setDoc, onSnapshot, updateDoc, increment, getDocFromServer } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';

interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  credits: number; // Permanent/Purchased credits
  dailyCredits: number; // Resets to 2 every day, doesn't accumulate
  inviteCredits: number; // Resets to 0 every day, can be claimed once (2 credits)
  shareCredits: number; // Resets to 0 every day, can be claimed once (1 credit)
  isUnlimited: boolean;
  plan?: string;
  subscriptionDate?: string;
  lastDailyUpdate?: string;
  lastInviteDate?: string;
  lastShareDate?: string;
  streak: number;
  lastLoginDate?: string;
  role: 'user' | 'admin';
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  useCredit: () => Promise<boolean>;
  claimInviteBonus: () => Promise<boolean>;
  claimShareBonus: () => Promise<boolean>;
  claimDailyBonus: () => Promise<boolean>;
  rewardCredits: (amount: number) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    };
    testConnection();
  }, []);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        
        // Listen for profile changes
        unsubProfile = onSnapshot(userDocRef, (docSnap) => {
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
            setLoading(false);
          } else {
            // Initialize profile if it doesn't exist
            const isSpecial = firebaseUser.email === 'usuario@style.com' || firebaseUser.email === 'admin@style.com' || firebaseUser.email === 'arnaldolima.adv79@gmail.com' || firebaseUser.email === 'arnaldo.lima.adv79@gmail.com';
            const isAdminEmail = firebaseUser.email === 'admin@style.com' || firebaseUser.email === 'arnaldolima.adv79@gmail.com' || firebaseUser.email === 'arnaldo.lima.adv79@gmail.com';
            const today = new Date().toLocaleDateString('en-CA');
            
            const newProfile: UserProfile = {
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName || '',
              email: firebaseUser.email || '',
              credits: isSpecial ? 999999 : 2,
              dailyCredits: 2,
              inviteCredits: 0,
              shareCredits: 0,
              isUnlimited: isSpecial,
              role: isAdminEmail ? 'admin' : 'user',
              subscriptionDate: new Date().toISOString(),
              lastDailyUpdate: today,
              lastLoginDate: today,
              streak: 1,
              lastInviteDate: '',
              lastShareDate: ''
            };
            
            setDoc(userDocRef, newProfile, { merge: true })
              .then(() => {
                setProfile(newProfile);
                setLoading(false);
              })
              .catch(err => {
                handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}`);
                setLoading(false);
              });
          }
        }, (err) => {
          handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
          setLoading(false);
        });
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribe();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  // Handle Daily Login/Streak Logic separately to avoid snapshot loops
  useEffect(() => {
    if (!user || !profile || loading) return;

    const now = new Date();
    const today = now.toLocaleDateString('en-CA'); // YYYY-MM-DD in local time
    
    if (profile.lastLoginDate !== today) {
      const userDocRef = doc(db, 'users', user.uid);
      const lastLogin = profile.lastLoginDate;
      let newStreak = profile.streak || 1;
      
      if (lastLogin) {
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toLocaleDateString('en-CA');
        
        if (lastLogin === yesterdayStr) {
          // Logged in yesterday! Increment the current streak.
          newStreak = (profile.streak || 0) + 1;
        } else {
          // Streak broken: missed a day, reset to 1
          newStreak = 1;
        }
      } else {
        // No last login date, first time login
        newStreak = 1;
      }

      updateDoc(userDocRef, {
        lastLoginDate: today,
        streak: newStreak,
        dailyCredits: 2,     // Reset to 2 daily credits each day
        inviteCredits: 0,    // Reset invite bonus availability/credits for the new day
        shareCredits: 0      // Reset share bonus availability/credits for the new day
      }).catch(err => {
        console.error("Error updating login info:", err);
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      });
    }
  }, [user, profile?.lastLoginDate, loading, profile?.streak]);

  const useCredit = async (): Promise<boolean> => {
    if (!user || !profile) return false;
    if (profile.isUnlimited) return true;
    
    const totalCredits = (profile.dailyCredits || 0) + (profile.inviteCredits || 0) + (profile.shareCredits || 0) + (profile.credits || 0);
    if (totalCredits <= 0) return false;

    try {
      const userDocRef = doc(db, 'users', user.uid);
      
      // Use credits in priority: daily -> invite -> share -> permanent
      if ((profile.dailyCredits || 0) > 0) {
        await updateDoc(userDocRef, { dailyCredits: increment(-1) });
      } else if ((profile.inviteCredits || 0) > 0) {
        await updateDoc(userDocRef, { inviteCredits: increment(-1) });
      } else if ((profile.shareCredits || 0) > 0) {
        await updateDoc(userDocRef, { shareCredits: increment(-1) });
      } else {
        await updateDoc(userDocRef, { credits: increment(-1) });
      }
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'users');
      return false;
    }
  };

  const claimInviteBonus = async (): Promise<boolean> => {
    if (!user || !profile) return false;
    const today = new Date().toLocaleDateString('en-CA');
    
    if (profile.lastInviteDate === today) return false;

    try {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, {
        inviteCredits: 2,
        lastInviteDate: today
      });
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'users');
      return false;
    }
  };

  const claimShareBonus = async (): Promise<boolean> => {
    if (!user || !profile) return false;
    const today = new Date().toLocaleDateString('en-CA');
    
    if (profile.lastShareDate === today) return false;

    try {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, {
        shareCredits: 1,
        lastShareDate: today
      });
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'users');
      return false;
    }
  };

  const claimDailyBonus = async (): Promise<boolean> => {
    if (!user || !profile) return false;
    const today = new Date().toLocaleDateString('en-CA');
    
    // Check if already claimed today
    if (profile.lastDailyUpdate === today) return false;

    try {
      const userDocRef = doc(db, 'users', user.uid);
      
      const currentStreak = profile.streak || 1;
      
      // Bonus based on streak: 2 base + streak bonus (max 5 total)
      const bonusAmount = Math.min(5, 2 + Math.floor(currentStreak / 5));
      
      await updateDoc(userDocRef, {
        dailyCredits: increment(bonusAmount),
        lastDailyUpdate: today
      });
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'users');
      return false;
    }
  };

  const rewardCredits = async (amount: number): Promise<boolean> => {
    if (!user || !profile) return false;
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, {
        credits: increment(amount)
      });
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'users');
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, useCredit, claimInviteBonus, claimShareBonus, claimDailyBonus, rewardCredits }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
