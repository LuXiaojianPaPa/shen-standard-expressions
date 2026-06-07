import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Platform } from 'react-native';
import { Text, Button, Surface, IconButton, TextInput } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import ProgressRing from '../../src/components/ProgressRing';
import { useStatsStore } from '../../src/stores/statsStore';
import * as storageService from '../../src/services/storageService';

export default function HomePage() {
  const { stats, loadStats } = useStatsStore();
  const [apiKey, setApiKey] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showApiInput, setShowApiInput] = useState(false);
  const [saving, setSaving] = useState(false);
  const insets = useSafeAreaInsets();

  const handleSaveApiKey = async () => {
    const trimmed = apiKeyInput.trim();
    if (!trimmed) return;
    setSaving(true);
    await storageService.saveApiKey(trimmed);
    setApiKey(trimmed);
    setApiKeyInput('');
    setSaving(false);
    setShowApiInput(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadStats();
      storageService.getApiKey().then(setApiKey);
    }, [])
  );

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 6) return '夜深了';
    if (h < 9) return '早上好';
    if (h < 12) return '上午好';
    if (h < 14) return '中午好';
    if (h < 18) return '下午好';
    return '晚上好';
  };

  const todayPercentage = stats
    ? stats.todayTrainTotal > 0
      ? Math.round((stats.todayTrainCorrect / stats.todayTrainTotal) * 100)
      : 0
    : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === 'android' ? 70 : 24 }]}>
      {/* 问候区 */}
      <Surface style={styles.greetingCard}>
        <View style={styles.greetingBg}>
          <Text style={styles.greetingText}>
            {greeting()}，今天也要加油备考 ✨
          </Text>
          <Text style={styles.dateText}>
            {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
          </Text>
        </View>
      </Surface>

      {/* 数据概览 */}
      <View style={styles.statsContainer}>
        <View style={styles.progressCenter}>
          <ProgressRing
            percentage={todayPercentage}
            size={130}
            strokeWidth={10}
            label="今日正确率"
            color={todayPercentage >= 60 ? '#4CAF50' : '#FF9800'}
          />
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats?.totalTrains || 0}</Text>
            <Text style={styles.statLabel}>训练次数</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats?.avgTrainScore || 0}</Text>
            <Text style={styles.statLabel}>平均分</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats?.streak || 0}</Text>
            <Text style={styles.statLabel}>连续打卡</Text>
          </View>
        </View>
      </View>

      {/* 快捷入口 */}
      <View style={styles.actions}>
        <Button
          mode="contained"
          icon="pencil-outline"
          buttonColor="#1A3A5C"
          textColor="#FFFFFF"
          style={styles.actionBtn}
          contentStyle={styles.actionBtnContent}
          labelStyle={styles.actionLabel}
          onPress={() => router.push('/(tabs)/train')}
        >
          开始训练
        </Button>
        <Button
          mode="contained"
          icon="file-document-edit-outline"
          buttonColor="#2B5A8C"
          textColor="#FFFFFF"
          style={styles.actionBtn}
          contentStyle={styles.actionBtnContent}
          labelStyle={styles.actionLabel}
          onPress={() => router.push('/(tabs)/rewrite')}
        >
          句子改写
        </Button>
        <Button
          mode="outlined"
          icon="book-open-outline"
          textColor="#1A3A5C"
          style={[styles.actionBtn, styles.outlineBtn]}
          contentStyle={styles.actionBtnContent}
          labelStyle={styles.actionLabel}
          onPress={() => router.push('/vocab')}
        >
          规范词库
        </Button>
      </View>

      {/* API Key 设置 */}
      <Surface style={styles.apiCard}>
        <View style={styles.apiRow}>
          <Text style={styles.apiLabel}>
            {apiKey ? 'DeepSeek API 已配置 ✓' : '请先配置 DeepSeek API Key'}
          </Text>
          <IconButton
            icon={apiKey ? 'cog' : 'alert-circle-outline'}
            iconColor={apiKey ? '#4CAF50' : '#FF9800'}
            size={20}
            onPress={() => setShowApiInput(!showApiInput)}
          />
        </View>
        {showApiInput ? (
          <View style={{ marginTop: 12 }}>
            <TextInput
              mode="outlined"
              placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
              value={apiKeyInput}
              onChangeText={setApiKeyInput}
              secureTextEntry
              style={styles.apiInput}
              outlineColor="#E0DCD5"
              activeOutlineColor="#1A3A5C"
              right={<TextInput.Icon icon="key-variant" />}
            />
            <View style={styles.apiBtnRow}>
              <Button
                mode="text"
                textColor="#8A8AA0"
                onPress={() => setShowApiInput(false)}
              >
                取消
              </Button>
              <Button
                mode="contained"
                buttonColor="#1A3A5C"
                loading={saving}
                onPress={handleSaveApiKey}
                disabled={!apiKeyInput.trim()}
              >
                保存
              </Button>
            </View>
          </View>
        ) : null}
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF8F5' },
  scrollContent: { paddingBottom: 24 },
  greetingCard: {
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
  },
  greetingBg: {
    padding: 24,
    backgroundColor: '#1A3A5C',
    backgroundGradient: 'linear-gradient(135deg, #1A3A5C 0%, #2B5A8C 100%)',
  },
  greetingText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dateText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 6,
  },
  statsContainer: {
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    elevation: 1,
  },
  progressCenter: {
    alignItems: 'center',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  statLabel: {
    fontSize: 12,
    color: '#8A8AA0',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#F0EDE8',
  },
  actions: {
    margin: 16,
    gap: 10,
  },
  actionBtn: {
    borderRadius: 12,
  },
  actionBtnContent: {
    height: 52,
  },
  actionLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  outlineBtn: {
    borderColor: '#1A3A5C',
    borderWidth: 1.5,
  },
  apiCard: {
    marginHorizontal: 16,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    elevation: 1,
  },
  apiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  apiLabel: {
    fontSize: 14,
    color: '#1A1A2E',
    fontWeight: '500',
  },
  apiHint: {
    fontSize: 12,
    color: '#8A8AA0',
    marginTop: 8,
    lineHeight: 18,
  },
  apiInput: {
    backgroundColor: '#FAF8F5',
  },
  apiBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 12,
  },
});
