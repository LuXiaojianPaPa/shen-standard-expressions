import { create } from 'zustand';
import { StatsData, TrainRecord, RewriteRecord } from '../types';
import * as storageService from '../services/storageService';

interface StatsState {
  stats: StatsData | null;
  isLoading: boolean;

  loadStats: () => Promise<void>;
  getWrongRecords: () => Promise<(TrainRecord | RewriteRecord)[]>;
}

export const useStatsStore = create<StatsState>((set) => ({
  stats: null,
  isLoading: false,

  loadStats: async () => {
    set({ isLoading: true });
    try {
      const [trainRecords, rewriteRecords, streak] = await Promise.all([
        storageService.getTrainRecords(),
        storageService.getRewriteRecords(),
        storageService.getStreak(),
      ]);

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayTs = todayStart.getTime();

      const todayTrains = trainRecords.filter(r => r.timestamp >= todayTs);
      const todayTrainCorrect = todayTrains.filter(r => r.result.isCorrect).length;

      // 近7天趋势
      const weeklyScores: { date: string; score: number }[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400000);
        const dayStart = new Date(d);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(d);
        dayEnd.setHours(23, 59, 59, 999);

        const dayRecords = [
          ...trainRecords.filter(r => r.timestamp >= dayStart.getTime() && r.timestamp <= dayEnd.getTime()),
          ...rewriteRecords.filter(r => r.timestamp >= dayStart.getTime() && r.timestamp <= dayEnd.getTime()),
        ];

        const avg = dayRecords.length > 0
          ? Math.round(dayRecords.reduce((s, r) => s + r.result.score, 0) / dayRecords.length)
          : 0;

        weeklyScores.push({
          date: `${d.getMonth() + 1}/${d.getDate()}`,
          score: avg,
        });
      }

      // 错题
      const wrongRecords = [
        ...trainRecords.filter(r => !r.result.isCorrect).slice(0, 20),
        ...rewriteRecords.filter(r => !r.result.isCorrect).slice(0, 20),
      ].sort((a, b) => b.timestamp - a.timestamp);

      const stats: StatsData = {
        totalTrains: trainRecords.length,
        totalRewrites: rewriteRecords.length,
        avgTrainScore: trainRecords.length > 0
          ? Math.round(trainRecords.reduce((s, r) => s + r.result.score, 0) / trainRecords.length)
          : 0,
        avgRewriteScore: rewriteRecords.length > 0
          ? Math.round(rewriteRecords.reduce((s, r) => s + r.result.score, 0) / rewriteRecords.length)
          : 0,
        todayTrainCorrect,
        todayTrainTotal: todayTrains.length,
        streak: streak.count,
        weeklyScores,
        wrongRecords,
      };

      set({ stats, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  getWrongRecords: async () => {
    const [trainRecords, rewriteRecords] = await Promise.all([
      storageService.getTrainRecords(),
      storageService.getRewriteRecords(),
    ]);
    return [
      ...trainRecords.filter(r => !r.result.isCorrect),
      ...rewriteRecords.filter(r => !r.result.isCorrect),
    ].sort((a, b) => b.timestamp - a.timestamp);
  },
}));
