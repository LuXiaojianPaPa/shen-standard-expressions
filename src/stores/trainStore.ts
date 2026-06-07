import { create } from 'zustand';
import { VocabItem, TrainRecord, JudgeResult } from '../types';
import { BUILTIN_VOCAB } from '../data/vocab';
import { generateId } from '../constants/config';
import { judgeVocabAnswer, generateVocabQuestion } from '../services/aiService';
import * as storageService from '../services/storageService';

interface TrainState {
  mode: 'builtin' | 'ai';
  category: string;
  currentItem: VocabItem | null;
  aiQuestion: string;
  userAnswer: string;
  judgeResult: JudgeResult | null;
  isLoading: boolean;
  error: string | null;
  showResult: boolean;

  setMode: (mode: 'builtin' | 'ai') => void;
  setCategory: (cat: string) => void;
  nextQuestion: (customVocab: VocabItem[]) => void;
  generateAIQuestion: (category: string, apiKey: string) => Promise<void>;
  setUserAnswer: (ans: string) => void;
  submitAnswer: (apiKey: string) => Promise<void>;
  submitAIAnswer: (apiKey: string) => Promise<void>;
  resetResult: () => void;
}

export const useTrainStore = create<TrainState>((set, get) => ({
  mode: 'builtin',
  category: 'all',
  currentItem: null,
  aiQuestion: '',
  userAnswer: '',
  judgeResult: null,
  isLoading: false,
  error: null,
  showResult: false,

  setMode: (mode) => {
    set({ mode, currentItem: null, aiQuestion: '', userAnswer: '', judgeResult: null, showResult: false, error: null });
  },

  setCategory: (cat) => {
    set({ category: cat, currentItem: null, aiQuestion: '', userAnswer: '', judgeResult: null, showResult: false, error: null });
  },

  nextQuestion: (customVocab) => {
    const { category } = get();
    const allVocab = [...BUILTIN_VOCAB, ...customVocab];
    const pool = category === 'all' ? allVocab : allVocab.filter(v => v.category === category);
    if (pool.length === 0) {
      set({ error: '该分类暂无词条' });
      return;
    }
    const idx = Math.floor(Math.random() * pool.length);
    set({
      currentItem: pool[idx],
      aiQuestion: '',
      userAnswer: '',
      judgeResult: null,
      showResult: false,
      error: null,
    });
  },

  generateAIQuestion: async (category, apiKey) => {
    set({ isLoading: true, error: null, aiQuestion: '', currentItem: null, userAnswer: '', showResult: false });
    try {
      const question = await generateVocabQuestion(category, apiKey);
      set({ aiQuestion: question, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'AI出题失败', isLoading: false });
    }
  },

  setUserAnswer: (ans) => set({ userAnswer: ans }),

  submitAnswer: async (apiKey) => {
    const { currentItem, userAnswer } = get();
    if (!currentItem || !userAnswer.trim()) return;
    set({ isLoading: true, error: null });

    try {
      const result = await judgeVocabAnswer(
        currentItem.regular,
        userAnswer.trim(),
        currentItem.standard,
        apiKey
      );

      const record: TrainRecord = {
        id: generateId(),
        vocabId: currentItem.id,
        regular: currentItem.regular,
        userAnswer: userAnswer.trim(),
        standardAnswers: currentItem.standard,
        result,
        timestamp: Date.now(),
      };

      await storageService.addTrainRecord(record);
      await storageService.updateStreak();
      set({ judgeResult: result, showResult: true, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || '评判失败', isLoading: false });
    }
  },

  submitAIAnswer: async (apiKey) => {
    const { aiQuestion, userAnswer } = get();
    if (!aiQuestion || !userAnswer.trim()) return;
    set({ isLoading: true, error: null });

    try {
      // AI出题没有预设标准答案，让AI自行评判
      const result = await judgeVocabAnswer(
        aiQuestion,
        userAnswer.trim(),
        [], // 不传参考答案，AI自由评判
        apiKey
      );

      const record: TrainRecord = {
        id: generateId(),
        vocabId: 'ai_' + Date.now().toString(36),
        regular: aiQuestion,
        userAnswer: userAnswer.trim(),
        standardAnswers: [],
        result,
        timestamp: Date.now(),
      };

      await storageService.addTrainRecord(record);
      await storageService.updateStreak();
      set({ judgeResult: result, showResult: true, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || '评判失败', isLoading: false });
    }
  },

  resetResult: () => set({ judgeResult: null, showResult: false, userAnswer: '', error: null }),
}));
