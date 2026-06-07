import { create } from 'zustand';
import { RewriteItem, RewriteRecord, JudgeResult } from '../types';
import { BUILTIN_REWRITES } from '../data/rewrite';
import { generateId } from '../constants/config';
import { judgeRewriteAnswer, generateRewriteQuestion } from '../services/aiService';
import * as storageService from '../services/storageService';

interface RewriteState {
  mode: 'builtin' | 'ai';
  category: string;
  currentItem: RewriteItem | null;
  aiQuestion: { sentence: string; targetWords: string[] } | null;
  userAnswer: string;
  judgeResult: JudgeResult | null;
  isLoading: boolean;
  error: string | null;
  showResult: boolean;
  customRewrites: RewriteItem[];

  setMode: (mode: 'builtin' | 'ai') => void;
  setCategory: (cat: string) => void;
  nextQuestion: () => void;
  generateAIQuestion: (category: string, apiKey: string) => Promise<void>;
  setUserAnswer: (ans: string) => void;
  submitAnswer: (apiKey: string) => Promise<void>;
  submitAIAnswer: (apiKey: string) => Promise<void>;
  resetResult: () => void;
  loadCustomRewrites: () => Promise<void>;
  batchImportRewrites: (items: RewriteItem[]) => Promise<void>;
}

export const useRewriteStore = create<RewriteState>((set, get) => ({
  mode: 'builtin',
  category: 'all',
  currentItem: null,
  aiQuestion: null,
  userAnswer: '',
  judgeResult: null,
  isLoading: false,
  error: null,
  showResult: false,
  customRewrites: [],

  setMode: (mode) => {
    set({ mode, currentItem: null, aiQuestion: null, userAnswer: '', judgeResult: null, showResult: false, error: null });
  },

  setCategory: (cat) => {
    set({ category: cat, currentItem: null, aiQuestion: null, userAnswer: '', judgeResult: null, showResult: false, error: null });
  },

  loadCustomRewrites: async () => {
    const items = await storageService.getCustomRewrites();
    set({ customRewrites: items });
  },

  batchImportRewrites: async (items) => {
    await storageService.addCustomRewrites(items);
    const all = await storageService.getCustomRewrites();
    set({ customRewrites: all });
  },

  nextQuestion: () => {
    const { category, customRewrites } = get();
    const fullPool = [...BUILTIN_REWRITES, ...customRewrites];
    const pool = category === 'all' ? fullPool : fullPool.filter(r => r.category === category);
    if (pool.length === 0) {
      set({ error: '该分类暂无题目' });
      return;
    }
    const idx = Math.floor(Math.random() * pool.length);
    set({
      currentItem: pool[idx],
      aiQuestion: null,
      userAnswer: '',
      judgeResult: null,
      showResult: false,
      error: null,
    });
  },

  generateAIQuestion: async (category, apiKey) => {
    set({ isLoading: true, error: null, aiQuestion: null, currentItem: null, userAnswer: '', showResult: false });
    try {
      const q = await generateRewriteQuestion(category, apiKey);
      set({ aiQuestion: q, isLoading: false });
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
      const result = await judgeRewriteAnswer(
        currentItem.regularSentence, userAnswer.trim(), currentItem.referenceAnswer, apiKey
      );

      const record: RewriteRecord = {
        id: generateId(),
        rewriteId: currentItem.id,
        regularSentence: currentItem.regularSentence,
        userAnswer: userAnswer.trim(),
        referenceAnswer: currentItem.referenceAnswer,
        result,
        timestamp: Date.now(),
      };

      await storageService.addRewriteRecord(record);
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
      const referenceHint = aiQuestion.targetWords.length > 0
        ? `参考答案提示：应使用以下规范词：${aiQuestion.targetWords.join('、')}`
        : '';
      const result = await judgeRewriteAnswer(
        aiQuestion.sentence, userAnswer.trim(),
        referenceHint,
        apiKey
      );

      const record: RewriteRecord = {
        id: generateId(),
        rewriteId: 'ai_' + Date.now().toString(36),
        regularSentence: aiQuestion.sentence,
        userAnswer: userAnswer.trim(),
        referenceAnswer: '',
        result,
        timestamp: Date.now(),
      };

      await storageService.addRewriteRecord(record);
      await storageService.updateStreak();
      set({ judgeResult: result, showResult: true, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || '评判失败', isLoading: false });
    }
  },

  resetResult: () => set({ judgeResult: null, showResult: false, userAnswer: '', error: null }),
}));
