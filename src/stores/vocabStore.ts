import { create } from 'zustand';
import { VocabItem } from '../types';
import * as storageService from '../services/storageService';
import { BUILTIN_VOCAB } from '../data/vocab';
import { BUILTIN_REWRITES } from '../data/rewrite';

interface VocabState {
  customVocab: VocabItem[];
  favorites: string[];
  isLoading: boolean;

  loadCustomVocab: () => Promise<void>;
  loadFavorites: () => Promise<void>;
  addVocab: (item: VocabItem) => Promise<void>;
  updateVocab: (item: VocabItem) => Promise<void>;
  deleteVocab: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  batchImport: (items: VocabItem[]) => Promise<void>;
  getAllVocab: () => VocabItem[];
  getVocabById: (id: string) => VocabItem | undefined;
  getRewriteById: (id: string) => (typeof BUILTIN_REWRITES)[0] | undefined;
}

export const useVocabStore = create<VocabState>((set, get) => ({
  customVocab: [],
  favorites: [],
  isLoading: false,

  loadCustomVocab: async () => {
    const vocab = await storageService.getCustomVocab();
    set({ customVocab: vocab });
  },

  loadFavorites: async () => {
    const favs = await storageService.getFavorites();
    set({ favorites: favs });
  },

  addVocab: async (item) => {
    await storageService.addCustomVocabItem(item);
    const vocab = await storageService.getCustomVocab();
    set({ customVocab: vocab });
  },

  updateVocab: async (item) => {
    await storageService.updateCustomVocabItem(item);
    const vocab = await storageService.getCustomVocab();
    set({ customVocab: vocab });
  },

  deleteVocab: async (id) => {
    await storageService.deleteCustomVocabItem(id);
    const vocab = await storageService.getCustomVocab();
    set({ customVocab: vocab });
  },

  toggleFavorite: async (id) => {
    const favs = await storageService.toggleFavorite(id);
    set({ favorites: favs });
  },

  batchImport: async (items) => {
    const existing = await storageService.getCustomVocab();

    // 收集所有要导入词条的 regular（用于覆盖判断）
    const importRegulars = new Set(items.map(v => v.regular));

    // 保留未被导入覆盖的旧自定义词条
    const kept = existing.filter(v => !importRegulars.has(v.regular));

    // 导入的词条全部标记为自定义（包括覆盖内置词的）
    const finalItems = [...items.map(v => ({ ...v, isCustom: true })), ...kept];

    await storageService.saveCustomVocab(finalItems);
    set({ customVocab: finalItems });
  },

  getAllVocab: () => {
    const { customVocab } = get();
    const customRegulars = new Set(customVocab.map(v => v.regular));
    // 自定义词条覆盖同名内置词条
    const activeBuiltIn = BUILTIN_VOCAB.filter(v => !customRegulars.has(v.regular));
    return [...activeBuiltIn, ...customVocab];
  },

  getVocabById: (id) => {
    return get().getAllVocab().find(v => v.id === id);
  },

  getRewriteById: (id) => {
    return BUILTIN_REWRITES.find(r => r.id === id);
  },
}));
