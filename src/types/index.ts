/** 规范词条目 */
export interface VocabItem {
  id: string;
  regular: string;        // 常规表达
  standard: string[];     // 规范词（支持多个同义表达）
  category: string;       // 分类
  example: string;        // 例句
  isCustom?: boolean;     // 是否为用户自定义
}

/** 句子改写条目 */
export interface RewriteItem {
  id: string;
  regularSentence: string;   // 待改写句子
  targetWords: string[];     // 目标规范词提示
  referenceAnswer: string;   // 参考答案
  category: string;
  isCustom?: boolean;        // 是否为用户自定义
}

/** AI 评判结果 */
export interface JudgeResult {
  score: number;          // 0-100
  isCorrect: boolean;     // >=60 为合格
  feedback: string;       // 点评建议
  reference?: string;     // 参考答案
}

/** 规范词训练记录 */
export interface TrainRecord {
  id: string;
  vocabId: string;
  regular: string;
  userAnswer: string;
  standardAnswers: string[];
  result: JudgeResult;
  timestamp: number;
}

/** 句子改写训练记录 */
export interface RewriteRecord {
  id: string;
  rewriteId: string;
  regularSentence: string;
  userAnswer: string;
  referenceAnswer: string;
  result: JudgeResult;
  timestamp: number;
}

/** 分类定义 */
export interface Category {
  key: string;
  label: string;
  icon: string;
  color: string;
}

/** 学习统计 */
export interface StatsData {
  totalTrains: number;
  totalRewrites: number;
  avgTrainScore: number;
  avgRewriteScore: number;
  todayTrainCorrect: number;
  todayTrainTotal: number;
  streak: number;             // 连续打卡天数
  weeklyScores: { date: string; score: number }[];
  wrongRecords: (TrainRecord | RewriteRecord)[];
}
