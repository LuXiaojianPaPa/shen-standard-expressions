import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Platform } from 'react-native';
import { Text, Chip, Button, ActivityIndicator, SegmentedButtons } from 'react-native-paper';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import QuestionCard from '../../src/components/QuestionCard';
import InputArea from '../../src/components/InputArea';
import ScoreFeedback from '../../src/components/ScoreFeedback';
import { useTrainStore } from '../../src/stores/trainStore';
import { useVocabStore } from '../../src/stores/vocabStore';
import { CATEGORIES } from '../../src/data/categories';
import * as storageService from '../../src/services/storageService';

export default function TrainPage() {
  const {
    mode, category, currentItem, aiQuestion, userAnswer,
    isLoading, error, showResult, judgeResult,
    setMode, setCategory, nextQuestion, generateAIQuestion, setUserAnswer, submitAnswer, submitAIAnswer, resetResult,
  } = useTrainStore();

  const { customVocab, loadCustomVocab } = useVocabStore();
  const [apiKey, setApiKey] = useState('');
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === 'android' ? 70 : 16;

  useFocusEffect(
    useCallback(() => {
      loadCustomVocab();
      storageService.getApiKey().then(k => setApiKey(k));
    }, [])
  );

  const handleModeChange = (val: string) => {
    setMode(val as 'builtin' | 'ai');
    if (val === 'builtin') {
      nextQuestion(customVocab);
    }
  };

  const handleGenerateAI = async () => {
    if (!apiKey) {
      useTrainStore.setState({ error: '请先在首页配置 DeepSeek API Key' });
      return;
    }
    await generateAIQuestion(category, apiKey);
  };

  const handleSubmit = async () => {
    if (!apiKey) {
      useTrainStore.setState({ error: '请先在首页配置 DeepSeek API Key' });
      return;
    }
    if (!userAnswer.trim()) {
      useTrainStore.setState({ error: '请输入你的答案' });
      return;
    }
    if (mode === 'ai') {
      await submitAIAnswer(apiKey);
    } else {
      await submitAnswer(apiKey);
    }
  };

  const handleNext = () => {
    const currentMode = useTrainStore.getState().mode;
    resetResult();
    if (currentMode === 'ai') {
      // AI模式自动生成下一题
      handleGenerateAI();
    } else {
      nextQuestion(customVocab);
    }
  };

  // 首次加载时初始化
  useEffect(() => {
    if (mode === 'builtin' && !currentItem) {
      nextQuestion(customVocab);
    }
  }, [category, mode]);

  useEffect(() => {
    if (category && mode === 'builtin') {
      nextQuestion(customVocab);
    }
  }, [category]);

  const showQuestion = mode === 'builtin' ? currentItem : null;
  const questionText = mode === 'builtin'
    ? currentItem?.regular || ''
    : aiQuestion || '';

  if (mode === 'builtin' && !currentItem) {
    return (
      <View style={styles.emptyContainer}>
        <ActivityIndicator size="large" color="#2B5A8C" />
        <Text style={styles.emptyText}>加载题目中...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {/* 模式切换 */}
      <SegmentedButtons
        value={mode}
        onValueChange={handleModeChange}
        buttons={[
          { value: 'builtin', label: '📚 题库', style: styles.segmentBtn },
          { value: 'ai', label: '🤖 AI出题', style: styles.segmentBtn },
        ]}
        style={styles.segment}
      />

      {/* 分类筛选 */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chipContainer}
      >
        {CATEGORIES.map(cat => (
          <Chip
            key={cat.key}
            selected={category === cat.key}
            onPress={() => setCategory(cat.key)}
            style={[styles.chip, category === cat.key && { backgroundColor: cat.color }]}
            textStyle={[styles.chipText, category === cat.key && { color: '#FFFFFF' }]}
          >
            {cat.label}
          </Chip>
        ))}
      </ScrollView>

      {/* AI出题按钮 */}
      {mode === 'ai' && !aiQuestion ? (
        <View style={styles.aiGenContainer}>
          <Text style={styles.aiGenHint}>
            点击下方按钮，AI 将为你在"{CATEGORIES.find(c => c.key === category)?.label}"分类中随机生成一道题目
          </Text>
          <Button
            mode="contained"
            icon="robot"
            onPress={handleGenerateAI}
            loading={isLoading}
            disabled={isLoading}
            buttonColor="#9C27B0"
            textColor="#FFFFFF"
            style={styles.aiGenBtn}
            contentStyle={styles.aiGenBtnContent}
          >
            AI 生成题目
          </Button>
        </View>
      ) : null}

      {/* 题目 */}
      {questionText ? (
        mode === 'builtin' && showQuestion ? (
          <QuestionCard regular={showQuestion.regular} example={showQuestion.example} showExample={showResult} />
        ) : (
          <QuestionCard regular={questionText} showExample={false} />
        )
      ) : null}

      {/* 输入区 */}
      {questionText ? (
        <>
          <InputArea
            value={userAnswer}
            onChangeText={setUserAnswer}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            placeholder="请输入对应的规范词..."
          />

          <View style={styles.submitContainer}>
            <Button
              mode="contained"
              onPress={handleSubmit}
              loading={isLoading}
              disabled={isLoading || !userAnswer.trim()}
              buttonColor="#2B5A8C"
              textColor="#FFFFFF"
              style={styles.submitBtn}
              contentStyle={styles.submitBtnContent}
              labelStyle={styles.submitLabel}
            >
              提交评判
            </Button>
          </View>
        </>
      ) : null}

      {/* 错误提示 */}
      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {/* 加载中 */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#2B5A8C" />
          <Text style={styles.loadingText}>{mode === 'ai' && !aiQuestion ? 'AI 出题中...' : 'AI 评判中...'}</Text>
        </View>
      ) : null}

      {/* 反馈面板 */}
      <ScoreFeedback
        visible={showResult}
        result={judgeResult}
        onNext={handleNext}
        onRetry={() => { resetResult(); if (mode === 'ai') useTrainStore.setState({ aiQuestion: '' }); }}
      />

      <View style={{ height: bottomPad }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF8F5' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAF8F5' },
  emptyText: { marginTop: 12, fontSize: 14, color: '#8A8AA0' },
  segment: { marginHorizontal: 16, marginTop: 12, marginBottom: 8 },
  segmentBtn: {},
  chipScroll: { minHeight: 48 },
  chipContainer: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  chip: { backgroundColor: '#FFFFFF', borderRadius: 20, elevation: 0 },
  chipText: { fontSize: 13, fontWeight: '500' },
  aiGenContainer: {
    marginHorizontal: 16, marginTop: 16, padding: 20,
    backgroundColor: '#F5F0FF', borderRadius: 16, alignItems: 'center',
  },
  aiGenHint: {
    fontSize: 13, color: '#7B5EA7', textAlign: 'center', marginBottom: 16, lineHeight: 20,
  },
  aiGenBtn: { borderRadius: 12 },
  aiGenBtnContent: { height: 48, paddingHorizontal: 24 },
  submitContainer: { marginHorizontal: 16, marginTop: 12 },
  submitBtn: { borderRadius: 12 },
  submitBtnContent: { height: 48 },
  submitLabel: { fontSize: 16, fontWeight: '600' },
  errorContainer: {
    marginHorizontal: 16, marginTop: 12, padding: 12,
    backgroundColor: '#FFF3F3', borderRadius: 10,
  },
  errorText: { color: '#FF5252', fontSize: 13, textAlign: 'center' },
  loadingContainer: {
    marginHorizontal: 16, marginTop: 16, padding: 16,
    backgroundColor: '#FFFFFF', borderRadius: 12,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  loadingText: { fontSize: 14, color: '#5A5A7A' },
});
