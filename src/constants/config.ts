/** DeepSeek API 配置 */
export const AI_CONFIG = {
  // DeepSeek API 地址
  apiUrl: 'https://api.deepseek.com/v1/chat/completions',
  // 模型名称
  model: 'deepseek-chat',
  // 请求超时(ms)
  timeout: 8000,
  // Temperature - 评判需要客观稳定
  temperature: 0.3,
  // 最大 Token
  maxTokens: 1024,
};

/** 存储键 */
export const STORAGE_KEYS = {
  trainRecords: '@shenlun_train_records',
  rewriteRecords: '@shenlun_rewrite_records',
  customRewrites: '@shenlun_custom_rewrites',
  customVocab: '@shenlun_custom_vocab',
  favorites: '@shenlun_favorites',
  apiKey: '@shenlun_api_key',
  streak: '@shenlun_streak',
};

/** 本地生成唯一 ID */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}
