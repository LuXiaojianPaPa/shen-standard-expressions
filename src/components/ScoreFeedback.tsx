import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { Card, Text, Surface, Button } from 'react-native-paper';
import { JudgeResult } from '../types';

interface ScoreFeedbackProps {
  visible: boolean;
  result: JudgeResult | null;
  onNext: () => void;
  onRetry: () => void;
}

export default function ScoreFeedback({ visible, result, onNext, onRetry }: ScoreFeedbackProps) {
  const slideAnim = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 50,
        friction: 8,
      }).start();
    } else {
      slideAnim.setValue(300);
    }
  }, [visible]);

  if (!visible || !result) return null;

  const { score, isCorrect, feedback, reference } = result;

  const getScoreColor = () => {
    if (score >= 80) return '#4CAF50';
    if (score >= 60) return '#FFC107';
    return '#FF5252';
  };

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY: slideAnim }] }]}>
      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          <View style={styles.scoreRow}>
            <View style={[styles.scoreRing, { borderColor: getScoreColor() }]}>
              <Text style={[styles.scoreText, { color: getScoreColor() }]}>{score}</Text>
              <Text style={styles.scoreUnit}>分</Text>
            </View>
            <View style={styles.resultInfo}>
              <Text style={[styles.resultLabel, { color: isCorrect ? '#4CAF50' : '#FF5252' }]}>
                {isCorrect ? '✓ 合格' : '✗ 未达标'}
              </Text>
              <Text style={styles.feedback}>{feedback}</Text>
            </View>
          </View>

          {reference ? (
            <Surface style={styles.referenceBox}>
              <Text style={styles.refLabel}>参考答案</Text>
              <Text style={styles.refText}>{reference}</Text>
            </Surface>
          ) : null}
        </Card.Content>

        <Card.Actions style={styles.actions}>
          <Button mode="text" onPress={onRetry} textColor="#5A5A7A">
            再试一次
          </Button>
          <Button mode="contained" onPress={onNext} buttonColor="#2B5A8C" textColor="#FFFFFF">
            下一题
          </Button>
        </Card.Actions>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    elevation: 3,
    shadowColor: '#1A3A5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  content: {
    paddingVertical: 16,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  scoreText: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 32,
  },
  scoreUnit: {
    fontSize: 12,
    color: '#8A8AA0',
  },
  resultInfo: {
    flex: 1,
  },
  resultLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  feedback: {
    fontSize: 14,
    color: '#5A5A7A',
    lineHeight: 20,
  },
  referenceBox: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#F0EDE8',
    borderRadius: 10,
  },
  refLabel: {
    fontSize: 12,
    color: '#8A8AA0',
    marginBottom: 4,
  },
  refText: {
    fontSize: 15,
    color: '#1A1A2E',
    fontWeight: '500',
    lineHeight: 22,
  },
  actions: {
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
});
