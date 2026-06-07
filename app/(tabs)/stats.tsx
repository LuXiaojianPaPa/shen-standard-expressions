import React from 'react';
import { View, StyleSheet, ScrollView, Platform } from 'react-native';
import { Text, Surface, Card, Button, Divider } from 'react-native-paper';
import { useFocusEffect, router } from 'expo-router';
import { useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ProgressRing from '../../src/components/ProgressRing';
import { useStatsStore } from '../../src/stores/statsStore';

export default function StatsPage() {
  const { stats, loadStats } = useStatsStore();
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === 'android' ? 70 : 24;

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  if (!stats) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>暂无学习数据</Text>
        <Text style={styles.emptyHint}>开始训练后这里将显示你的学习统计</Text>
      </View>
    );
  }

  const totalCorrect = (
    (stats.totalTrains * stats.avgTrainScore + stats.totalRewrites * stats.avgRewriteScore) /
    (stats.totalTrains + stats.totalRewrites || 1)
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]}>
      {/* 总正确率 */}
      <View style={styles.progressCenter}>
        <ProgressRing
          percentage={Math.round(totalCorrect)}
          size={150}
          strokeWidth={12}
          label="总体得分率"
          color={totalCorrect >= 60 ? '#4CAF50' : '#FF9800'}
        />
      </View>

      {/* 数据概览 */}
      <View style={styles.statsRow}>
        <Surface style={styles.statBox}>
          <Text style={styles.statVal}>{stats.totalTrains + stats.totalRewrites}</Text>
          <Text style={styles.statName}>总题数</Text>
        </Surface>
        <Surface style={styles.statBox}>
          <Text style={styles.statVal}>
            {stats.totalTrains + stats.totalRewrites > 0
              ? Math.round((stats.totalTrains * stats.avgTrainScore + stats.totalRewrites * stats.avgRewriteScore) / (stats.totalTrains + stats.totalRewrites))
              : 0}
          </Text>
          <Text style={styles.statName}>平均分</Text>
        </Surface>
        <Surface style={styles.statBox}>
          <Text style={styles.statVal}>{stats.streak}</Text>
          <Text style={styles.statName}>连续打卡</Text>
        </Surface>
      </View>

      {/* 分项统计 */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>训练统计</Text>
          <View style={styles.splitRow}>
            <Text style={styles.splitLabel}>规范词训练</Text>
            <Text style={styles.splitValue}>
              {stats.totalTrains}题 · 均分{stats.avgTrainScore}
            </Text>
          </View>
          <View style={styles.splitRow}>
            <Text style={styles.splitLabel}>句子改写</Text>
            <Text style={styles.splitValue}>
              {stats.totalRewrites}题 · 均分{stats.avgRewriteScore}
            </Text>
          </View>
        </Card.Content>
      </Card>

      {/* 趋势 */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>近7日趋势</Text>
          <View style={styles.trendRow}>
            {stats.weeklyScores.map((day, i) => (
              <View key={i} style={styles.trendBar}>
                <View style={[
                  styles.barFill,
                  {
                    height: Math.max(4, day.score * 0.6),
                    backgroundColor: day.score >= 60 ? '#4CAF50' : day.score > 0 ? '#FF9800' : '#E0DCD5',
                  },
                ]} />
                <Text style={styles.barDate}>{day.date}</Text>
                <Text style={styles.barScore}>{day.score || '-'}</Text>
              </View>
            ))}
          </View>
        </Card.Content>
      </Card>

      {/* 错题 */}
      {stats.wrongRecords.length > 0 ? (
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>错题回顾 ({stats.wrongRecords.length})</Text>
            {stats.wrongRecords.slice(0, 10).map((record, i) => (
              <View key={i}>
                {i > 0 ? <Divider style={styles.divider} /> : null}
                <View style={styles.wrongItem}>
                  <Text style={styles.wrongQ} numberOfLines={1}>
                    {'regular' in record ? record.regular : record.regularSentence}
                  </Text>
                  <View style={styles.wrongInfo}>
                    <Text style={styles.wrongA} numberOfLines={1}>
                      你的答案：{record.userAnswer}
                    </Text>
                    <Text style={styles.wrongScore}>
                      {record.result.score}分
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>
      ) : null}

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF8F5' },
  scrollContent: { paddingBottom: 24 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAF8F5', padding: 32 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#1A1A2E', marginBottom: 8 },
  emptyHint: { fontSize: 14, color: '#8A8AA0', textAlign: 'center' },
  progressCenter: { alignItems: 'center', marginVertical: 20 },
  statsRow: { flexDirection: 'row', marginHorizontal: 16, gap: 8 },
  statBox: {
    flex: 1, alignItems: 'center', padding: 16,
    backgroundColor: '#FFFFFF', borderRadius: 12, elevation: 1,
  },
  statVal: { fontSize: 22, fontWeight: '700', color: '#1A1A2E' },
  statName: { fontSize: 12, color: '#8A8AA0', marginTop: 4 },
  card: {
    marginHorizontal: 16, marginTop: 14,
    backgroundColor: '#FFFFFF', borderRadius: 12, elevation: 1,
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#1A1A2E', marginBottom: 12 },
  splitRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 8,
  },
  splitLabel: { fontSize: 14, color: '#5A5A7A' },
  splitValue: { fontSize: 14, color: '#1A1A2E', fontWeight: '500' },
  trendRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-end', height: 80, marginTop: 8,
  },
  trendBar: { alignItems: 'center', flex: 1 },
  barFill: {
    width: 16, borderRadius: 8, minHeight: 4,
  },
  barDate: { fontSize: 10, color: '#8A8AA0', marginTop: 4 },
  barScore: { fontSize: 10, color: '#5A5A7A', marginTop: 2 },
  divider: { backgroundColor: '#F0EDE8', marginVertical: 8 },
  wrongItem: {},
  wrongQ: { fontSize: 14, color: '#1A1A2E', fontWeight: '500' },
  wrongInfo: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: 4,
  },
  wrongA: { fontSize: 12, color: '#8A8AA0', flex: 1 },
  wrongScore: { fontSize: 12, color: '#FF5252', fontWeight: '600' },
});
