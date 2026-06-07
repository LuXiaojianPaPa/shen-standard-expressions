import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants/config';
import { DEFAULT_API_KEY } from '../constants/apikey';
import { TrainRecord, RewriteRecord, VocabItem, RewriteItem } from '../types';

const tryCatch = async <T>(fn: () => Promise<T>, fallback: T): Promise<T> => {
  try {
    return await fn();
  } catch {
    return fallback;
  }
};

// ===== API Key =====
export async function getApiKey(): Promise<string> {
  return tryCatch(async () => {
    const val = await AsyncStorage.getItem(STORAGE_KEYS.apiKey);
    return val || DEFAULT_API_KEY;
  }, DEFAULT_API_KEY);
}

export async function saveApiKey(key: string): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.apiKey, key);
}

// ===== 训练记录 =====
export async function getTrainRecords(): Promise<TrainRecord[]> {
  return tryCatch(async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.trainRecords);
    return raw ? JSON.parse(raw) : [];
  }, []);
}

export async function addTrainRecord(record: TrainRecord): Promise<void> {
  const records = await getTrainRecords();
  records.unshift(record);
  await AsyncStorage.setItem(STORAGE_KEYS.trainRecords, JSON.stringify(records.slice(0, 500)));
}

// ===== 改写记录 =====
export async function getRewriteRecords(): Promise<RewriteRecord[]> {
  return tryCatch(async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.rewriteRecords);
    return raw ? JSON.parse(raw) : [];
  }, []);
}

export async function addRewriteRecord(record: RewriteRecord): Promise<void> {
  const records = await getRewriteRecords();
  records.unshift(record);
  await AsyncStorage.setItem(STORAGE_KEYS.rewriteRecords, JSON.stringify(records.slice(0, 500)));
}

// ===== 自定义词库 =====
export async function getCustomVocab(): Promise<VocabItem[]> {
  return tryCatch(async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.customVocab);
    return raw ? JSON.parse(raw) : [];
  }, []);
}

export async function saveCustomVocab(vocab: VocabItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.customVocab, JSON.stringify(vocab));
}

export async function addCustomVocabItem(item: VocabItem): Promise<void> {
  const vocab = await getCustomVocab();
  vocab.unshift(item);
  await saveCustomVocab(vocab);
}

export async function updateCustomVocabItem(updated: VocabItem): Promise<void> {
  const vocab = await getCustomVocab();
  const idx = vocab.findIndex(v => v.id === updated.id);
  if (idx !== -1) {
    vocab[idx] = updated;
    await saveCustomVocab(vocab);
  }
}

export async function deleteCustomVocabItem(id: string): Promise<void> {
  const vocab = await getCustomVocab();
  await saveCustomVocab(vocab.filter(v => v.id !== id));
}

// ===== 收藏 =====
export async function getFavorites(): Promise<string[]> {
  return tryCatch(async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.favorites);
    return raw ? JSON.parse(raw) : [];
  }, []);
}

export async function toggleFavorite(id: string): Promise<string[]> {
  const favs = await getFavorites();
  const idx = favs.indexOf(id);
  if (idx !== -1) {
    favs.splice(idx, 1);
  } else {
    favs.push(id);
  }
  await AsyncStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favs));
  return favs;
}

// ===== 连续打卡 =====
export async function getStreak(): Promise<{ count: number; lastDate: string }> {
  return tryCatch(async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.streak);
    return raw ? JSON.parse(raw) : { count: 0, lastDate: '' };
  }, { count: 0, lastDate: '' });
}

export async function updateStreak(): Promise<number> {
  const today = new Date().toISOString().slice(0, 10);
  const streak = await getStreak();
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  if (streak.lastDate === today) return streak.count;

  let newCount: number;
  if (streak.lastDate === yesterday || streak.lastDate === '') {
    newCount = streak.count + 1;
  } else {
    newCount = 1;
  }
  await AsyncStorage.setItem(STORAGE_KEYS.streak, JSON.stringify({ count: newCount, lastDate: today }));
  return newCount;
}

// ===== 自定义改写题库 =====
export async function getCustomRewrites(): Promise<RewriteItem[]> {
  return tryCatch(async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.customRewrites);
    return raw ? JSON.parse(raw) : [];
  }, []);
}

export async function saveCustomRewrites(items: RewriteItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.customRewrites, JSON.stringify(items));
}

export async function addCustomRewrites(newItems: RewriteItem[]): Promise<void> {
  const existing = await getCustomRewrites();
  const existingIds = new Set(existing.map(e => e.id));
  const unique = newItems.filter(n => !existingIds.has(n.id));
  await saveCustomRewrites([...unique, ...existing]);
}

export async function deleteCustomRewrite(id: string): Promise<void> {
  const items = await getCustomRewrites();
  await saveCustomRewrites(items.filter(r => r.id !== id));
}
