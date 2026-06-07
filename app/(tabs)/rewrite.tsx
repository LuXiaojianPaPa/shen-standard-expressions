import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Platform } from 'react-native';
import { Text, Chip, Button, ActivityIndicator, Card, Surface, SegmentedButtons } from 'react-native-paper';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import InputArea from '../../src/components/InputArea';
import ScoreFeedback from '../../src/components/ScoreFeedback';
import { useRewriteStore } from '../../src/stores/rewriteStore';
import { CATEGORIES } from '../../src/data/categories';
import * as storageService from '../../src/services/storageService';

export default function RewritePage() {
  const {
    mode, category, currentItem, aiQuestion, userAnswer,
    isLoading, error, showResult, judgeResult,
    setMode, setCategory, nextQuestion, generateAIQuestion, setUserAnswer, submitAnswer, submitAIAnswer, resetResult, loadCustomRewrites,
  } = useRewriteStore();

  const [apiKey, setApiKey] = useState('');
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === 'android' ? 70 : 16;

  useFocusEffect(
    useCallback(() => {
      storageService.getApiKey().then(setApiKey);
      loadCustomRewrites();
      if (mode === 'builtin' && !currentItem) {
        useRewriteStore.getState().setCategory('all');
        useRewriteStore.getState().nextQuestion();
      }
    }, [])
  );

  const handleModeChange = (val: string) => {
    setMode(val as 'builtin' | 'ai');
    if (val === 'builtin') nextQuestion();
  };

  const handleGenerateAI = async () => {
    if (!apiKey) {
      useRewriteStore.setState({ error: '请先在首页配置 DeepSeek API Key' });
      return;
    }
    await generateAIQuestion(category, apiKey);
  };

  const handleSubmit = async () => {
    if (!apiKey) {
      useRewriteStore.setState({ error: '请先在首页配置 DeepSeek API Key' });
      return;
    }
    if (!userAnswer.trim()) {
      useRewriteStore.setState({ error: '请输入改写后的句子' });
      return;
    }
    if (mode === 'ai') {
      await submitAIAnswer(apiKey);
    } else {
      await submitAnswer(apiKey);
    }
  };

  const handleNext = () => {
    const currentMode = useRewriteStore.getState().mode;
    resetResult();
    if (currentMode === 'ai') {
      handleGenerateAI();
    } else {
      nextQuestion();
    }
  };

  useEffect(() => {
    if (category && mode === 'builtin') nextQuestion();
  }, [category]);

  const showBuiltin = mode === 'builtin' && currentItem;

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
          { value: 'builtin', label: '📚 题库' },
          { value: 'ai', label: '🤖 AI出题' },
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
            点击下方按钮，AI 将为你在"{CATEGORIES.find(c => c.key === category)?.label}"分类中随机生成一道句子改写题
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

      {/* 原句展示 */}
      {(showBuiltin || aiQuestion) ? (
        <Card style={styles.sentenceCard}>
          <Card.Content>
            <Text style={styles.sentenceLabel}>原句</Text>
            <Text style={styles.sentenceText}>
              {showBuiltin ? currentItem.regularSentence : aiQuestion?.sentence}
            </Text>
          </Card.Content>
        </Card>
      ) : null}

      {/* 规范词提示（仅评判后显示） */}
      {showResult && showBuiltin && currentItem.targetWords.length > 0 ? (
        <Surface style={styles.hintSurface}>
          <Text style={styles.hintLabel}>💡 参考规范词</Text>
          <View style={styles.hintRow}>
            {currentItem.targetWords.map((word, i) => (
              <Chip key={i} style={styles.hintChip} textStyle={styles.hintChipText}>
                {word}
              </Chip>
            ))}
          </View>
        </Surface>
      ) : null}

      {showResult && mode === 'ai' && aiQuestion?.targetWords?.length ? (
        <Surface style={styles.hintSurface}>
          <Text style={styles.hintLabel}>💡 AI 目标规范词</Text>
          <View style={styles.hintRow}>
            {aiQuestion.targetWords.map((word, i) => (
              <Chip key={i} style={styles.hintChip} textStyle={styles.hintChipText}>
                {word}
              </Chip>
            ))}
          </View>
        </Surface>
      ) : null}

      {/* 改写输入区 */}
      {(showBuiltin || aiQuestion) ? (
        <>
          <InputArea
            value={userAnswer}
            onChangeText={setUserAnswer}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            placeholder="请用规范词改写以上句子..."
            multiline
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

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#2B5A8C" />
          <Text style={styles.loadingText}>
            {mode === 'ai' && !aiQuestion ? 'AI 出题中...' : 'AI 评判中...'}
          </Text>
        </View>
      ) : null}

      <ScoreFeedback
        visible={showResult}
        result={judgeResult}
        onNext={handleNext}
        onRetry={() => { resetResult(); if (mode === 'ai') setMode('ai'); }}
      />

      {/* 参考答案对比 */}
      {showResult && judgeResult?.reference ? (
        <Card style={styles.compareCard}>
          <Card.Content>
            <Text style={styles.compareLabel}>原句与参考改写对比</Text>
            <View style={styles.compareRow}>
              <Text style={styles.compareOld}>原句：{showBuiltin ? currentItem.regularSentence : aiQuestion?.sentence}</Text>
            </View>
            <View style={styles.compareRow}>
              <Text style={styles.compareNew}>参考：{judgeResult.reference}</Text>
            </View>
          </Card.Content>
        </Card>
      ) : null}

      <View style={{ height: bottomPad }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF8F5' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAF8F5' },
  emptyText: { marginTop: 12, fontSize: 14, color: '#8A8AA0' },
  segment: { marginHorizontal: 16, marginTop: 12, marginBottom: 8 },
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
  sentenceCard: { marginHorizontal: 16, marginTop: 12, backgroundColor: '#FFFFFF', borderRadius: 16, elevation: 2 },
  sentenceLabel: { fontSize: 12, color: '#8A8AA0', marginBottom: 8 },
  sentenceText: { fontSize: 16, color: '#1A1A2E', lineHeight: 26, fontWeight: '500' },
  hintSurface: { marginHorizontal: 16, marginTop: 12, padding: 12, backgroundColor: '#F0F5FF', borderRadius: 12 },
  hintLabel: { fontSize: 12, color: '#2B5A8C', marginBottom: 8, fontWeight: '500' },
  hintRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  hintChip: { backgroundColor: '#E3EEFF', borderRadius: 16 },
  hintChipText: { fontSize: 12, color: '#2B5A8C' },
  submitContainer: { marginHorizontal: 16, marginTop: 12 },
  submitBtn: { borderRadius: 12 },
  submitBtnContent: { height: 48 },
  submitLabel: { fontSize: 16, fontWeight: '600' },
  errorContainer: { marginHorizontal: 16, marginTop: 12, padding: 12, backgroundColor: '#FFF3F3', borderRadius: 10 },
  errorText: { color: '#FF5252', fontSize: 13, textAlign: 'center' },
  loadingContainer: { marginHorizontal: 16, marginTop: 16, padding: 16, backgroundColor: '#FFFFFF', borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  loadingText: { fontSize: 14, color: '#5A5A7A' },
  compareCard: { marginHorizontal: 16, marginTop: 16, backgroundColor: '#FFFFFF', borderRadius: 12, elevation: 1 },
  compareLabel: { fontSize: 12, color: '#8A8AA0', marginBottom: 12 },
  compareRow: { marginBottom: 8 },
  compareOld: { fontSize: 13, color: '#8A8AA0', lineHeight: 20 },
  compareNew: { fontSize: 14, color: '#4CAF50', lineHeight: 22, fontWeight: '500' },
});
