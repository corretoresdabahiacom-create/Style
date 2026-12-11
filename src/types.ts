export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: 'user' | 'admin';
  subscription: 'free' | 'starter' | 'pro' | 'business';
  createdAt: any;
}

export interface GenerationLog {
  id: string;
  userId: string;
  type: 'haircut' | 'outfit';
  prompt: string;
  options: any;
  createdAt: any;
}

export interface HaircutOptions {
  country: string;
  style: 'casual' | 'modern' | 'traditional';
  gender: 'masculino' | 'feminino';
  length: 'longo' | 'curto';
  beard: boolean;
  beardType?: string;
}

export interface OutfitOptions {
  country: string;
  occasion: 'casual' | 'trabalho' | 'evento';
  workType?: string;
  eventType?: 'casamento' | 'festa' | 'formal' | 'gala';
}
