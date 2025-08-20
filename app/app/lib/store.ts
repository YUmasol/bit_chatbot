import create from 'zustand';

export interface Course {
  id: string;
  title: string;
  description: string;
  duration?: string;
  price?: string;
  format?: string;
  city?: string;
  language?: string;
  startDate?: string;
  tags?: string[];
  url: string;
  confidence?: number;
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface TestProfile {
  programming: number;
  data: number;
  devops: number;
  design: number;
  pm: number;
  marketing: number;
  city?: string;
  format?: string;
  priceMax?: number;
  language?: string;
}

interface LeadContact {
  name: string;
  email: string;
  phone: string;
  city?: string;
}

interface StoreState {
  messages: ChatMessage[];
  addMessage: (msg: ChatMessage) => void;
  recommendedCourses: Course[];
  setRecommendedCourses: (courses: Course[]) => void;
  showTest: boolean;
  setShowTest: (flag: boolean) => void;
  testProfile: TestProfile | null;
  setTestProfile: (profile: TestProfile) => void;
  leadSubmitted: boolean;
  setLeadSubmitted: (flag: boolean) => void;
}

export const useStore = create<StoreState>((set) => ({
  messages: [],
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  recommendedCourses: [],
  setRecommendedCourses: (courses) => set(() => ({ recommendedCourses: courses })),
  showTest: false,
  setShowTest: (flag) => set(() => ({ showTest: flag })),
  testProfile: null,
  setTestProfile: (profile) => set(() => ({ testProfile: profile })),
  leadSubmitted: false,
  setLeadSubmitted: (flag) => set(() => ({ leadSubmitted: flag })),
}));
