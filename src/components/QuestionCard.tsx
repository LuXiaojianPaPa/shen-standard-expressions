import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text } from 'react-native-paper';

interface QuestionCardProps {
  regular: string;
  example?: string;
  showExample?: boolean;
}

export default function QuestionCard({ regular, example, showExample = true }: QuestionCardProps) {
  return (
    <Card style={styles.card}>
      <Card.Content style={styles.content}>
        <Text style={styles.label}>请将以下表达改写为规范词：</Text>
        <View style={styles.questionBox}>
          <Text style={styles.questionText}>{regular}</Text>
        </View>
        {showExample && example ? (
          <Text style={styles.example}>💡 例句：{example}</Text>
        ) : null}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#1A3A5C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  content: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  label: {
    fontSize: 14,
    color: '#8A8AA0',
    marginBottom: 16,
  },
  questionBox: {
    backgroundColor: '#F0EDE8',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 20,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8E5E0',
  },
  questionText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A2E',
    textAlign: 'center',
    lineHeight: 28,
  },
  example: {
    fontSize: 13,
    color: '#5A5A7A',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 4,
    fontStyle: 'italic',
  },
});
