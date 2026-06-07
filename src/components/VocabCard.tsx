import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { VocabItem } from '../types';

interface VocabCardProps {
  item: VocabItem;
  isFavorite: boolean;
  isCustom: boolean;
  onToggleFavorite: () => void;
  onPress?: () => void;
}

export default function VocabCard({
  item,
  isFavorite,
  isCustom,
  onToggleFavorite,
  onPress,
}: VocabCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <TouchableOpacity
      onPress={() => {
        if (onPress) onPress();
        else setExpanded(!expanded);
      }}
      activeOpacity={0.7}
    >
      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          <View style={styles.topRow}>
            <View style={styles.mainInfo}>
              <View style={styles.expressionRow}>
                <Text style={styles.regular}>{item.regular}</Text>
                {isCustom ? (
                  <View style={styles.customBadge}>
                    <Text style={styles.customText}>自定义</Text>
                  </View>
                ) : null}
              </View>
              <View style={styles.arrow}>
                <Text style={styles.arrowIcon}>→</Text>
              </View>
              <Text style={styles.standard}>{item.standard.join(' / ')}</Text>
            </View>
            <TouchableOpacity onPress={onToggleFavorite} style={styles.favBtn}>
              <Text style={[styles.favIcon, isFavorite && styles.favActive]}>
                {isFavorite ? '♥' : '♡'}
              </Text>
            </TouchableOpacity>
          </View>

          {expanded ? (
            <View style={styles.expandedContent}>
              <View style={styles.divider} />
              <Text style={styles.exampleLabel}>例句</Text>
              <Text style={styles.example}>{item.example}</Text>
              <Text style={styles.categoryLabel}>
                分类：{item.category}
              </Text>
            </View>
          ) : null}
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    elevation: 1,
  },
  content: {
    paddingVertical: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mainInfo: {
    flex: 1,
  },
  expressionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  regular: {
    fontSize: 14,
    color: '#5A5A7A',
  },
  customBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  customText: {
    fontSize: 10,
    color: '#2196F3',
  },
  arrow: {
    marginVertical: 2,
  },
  arrowIcon: {
    fontSize: 16,
    color: '#2B5A8C',
    fontWeight: '600',
  },
  standard: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A2E',
  },
  favBtn: {
    padding: 8,
  },
  favIcon: {
    fontSize: 20,
    color: '#C0C0D0',
  },
  favActive: {
    color: '#FF5252',
  },
  expandedContent: {
    marginTop: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0EDE8',
    marginBottom: 8,
  },
  exampleLabel: {
    fontSize: 12,
    color: '#8A8AA0',
    marginBottom: 4,
  },
  example: {
    fontSize: 13,
    color: '#5A5A7A',
    lineHeight: 20,
  },
  categoryLabel: {
    fontSize: 12,
    color: '#B0B0C0',
    marginTop: 8,
  },
});
