import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Card, Surface, Button, Chip, Portal, Dialog, TextInput } from 'react-native-paper';
import { useLocalSearchParams, router } from 'expo-router';
import { useVocabStore } from '../../src/stores/vocabStore';
import { CATEGORIES } from '../../src/data/categories';
import { Menu } from 'react-native-paper';
import { VocabItem } from '../../src/types';

export default function VocabDetailPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { customVocab, getVocabById, toggleFavorite, favorites, updateVocab, deleteVocab } = useVocabStore();

  const [item, setItem] = useState<VocabItem | undefined>();
  const [isFav, setIsFav] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  // Edit state
  const [editRegular, setEditRegular] = useState('');
  const [editStandard, setEditStandard] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editExample, setEditExample] = useState('');

  useEffect(() => {
    const found = getVocabById(id);
    setItem(found);
    if (found) {
      setEditRegular(found.regular);
      setEditStandard(found.standard.join(', '));
      setEditCategory(found.category);
      setEditExample(found.example);
    }
  }, [id, customVocab]);

  useEffect(() => {
    setIsFav(favorites.includes(id));
  }, [favorites, id]);

  useEffect(() => {
    const found = getVocabById(id);
    setItem(found);
  }, [customVocab]);

  const handleEdit = async () => {
    if (!item?.isCustom) return;

    const standards = editStandard
      .split(/[,，、]/)
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const updated: VocabItem = {
      ...item,
      regular: editRegular.trim(),
      standard: standards.length > 0 ? standards : [editStandard.trim()],
      category: editCategory,
      example: editExample.trim() || '暂无例句',
    };

    await updateVocab(updated);
    setDialogVisible(false);
    setItem(updated);
    Alert.alert('成功', '词条已更新');
  };

  const handleDelete = async () => {
    if (!item?.isCustom) return;

    Alert.alert('确认删除', '删除后不可恢复，确定要删除这个词条吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除', style: 'destructive',
        onPress: async () => {
          await deleteVocab(item.id);
          router.back();
        },
      },
    ]);
  };

  if (!item) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>词条不存在</Text>
      </View>
    );
  }

  const catInfo = CATEGORIES.find(c => c.key === item.category);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.headerRow}>
            <Text style={styles.regular}>{item.regular}</Text>
            {item.isCustom ? (
              <Chip style={styles.customChip} textStyle={styles.customChipText}>自定义</Chip>
            ) : null}
          </View>

          <Surface style={styles.standardBox}>
            <Text style={styles.standardLabel}>规范词</Text>
            {item.standard.map((s, i) => (
              <Text key={i} style={styles.standardText}>• {s}</Text>
            ))}
          </Surface>

          <View style={styles.metaRow}>
            <Chip icon="tag" style={styles.metaChip} textStyle={styles.metaText}>
              {catInfo?.label || item.category}
            </Chip>
          </View>

          <Text style={styles.exampleLabel}>例句</Text>
          <Text style={styles.example}>{item.example}</Text>
        </Card.Content>

        <Card.Actions>
          <Button
            icon={isFav ? 'heart' : 'heart-outline'}
            onPress={() => toggleFavorite(item.id)}
            textColor={isFav ? '#FF5252' : '#5A5A7A'}
          >
            {isFav ? '已收藏' : '收藏'}
          </Button>

          {item.isCustom ? (
            <Button
              icon="pencil"
              onPress={() => {
                setEditRegular(item.regular);
                setEditStandard(item.standard.join(', '));
                setEditCategory(item.category);
                setEditExample(item.example);
                setDialogVisible(true);
              }}
              textColor="#2B5A8C"
            >
              编辑
            </Button>
          ) : null}

          {item.isCustom ? (
            <Button
              icon="delete-outline"
              onPress={handleDelete}
              textColor="#FF5252"
            >
              删除
            </Button>
          ) : null}
        </Card.Actions>
      </Card>

      {/* 编辑弹窗 */}
      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)} style={styles.dialog}>
          <Dialog.Title>编辑词条</Dialog.Title>
          <Dialog.ScrollArea style={styles.dialogScroll}>
            <Text style={styles.dialogLabel}>常规表达</Text>
            <TextInput
              mode="outlined"
              value={editRegular}
              onChangeText={setEditRegular}
              outlineStyle={styles.outline}
              style={styles.dialogInput}
            />

            <Text style={styles.dialogLabel}>规范词</Text>
            <TextInput
              mode="outlined"
              value={editStandard}
              onChangeText={setEditStandard}
              placeholder="多个用逗号分隔"
              outlineStyle={styles.outline}
              style={styles.dialogInput}
            />

            <Text style={styles.dialogLabel}>分类</Text>
            <View style={styles.catPicker}>
              {CATEGORIES.filter(c => c.key !== 'all').map(cat => (
                <Chip
                  key={cat.key}
                  selected={editCategory === cat.key}
                  onPress={() => setEditCategory(cat.key)}
                  style={[
                    styles.catChip,
                    editCategory === cat.key && { backgroundColor: cat.color },
                  ]}
                  textStyle={[
                    styles.catChipText,
                    editCategory === cat.key && { color: '#FFFFFF' },
                  ]}
                >
                  {cat.label}
                </Chip>
              ))}
            </View>

            <Text style={styles.dialogLabel}>例句</Text>
            <TextInput
              mode="outlined"
              value={editExample}
              onChangeText={setEditExample}
              multiline
              numberOfLines={2}
              outlineStyle={styles.outline}
              style={[styles.dialogInput, styles.dialogMultiline]}
            />
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)} textColor="#5A5A7A">取消</Button>
            <Button onPress={handleEdit} textColor="#2B5A8C">保存</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF8F5' },
  content: { padding: 16 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#8A8AA0' },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 16, elevation: 2,
  },
  headerRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16,
  },
  regular: {
    fontSize: 22, fontWeight: '700', color: '#1A1A2E', flex: 1,
  },
  customChip: { backgroundColor: '#E3F2FD' },
  customChipText: { fontSize: 10, color: '#2196F3' },
  standardBox: {
    backgroundColor: '#F0EDE8', borderRadius: 12,
    padding: 16, marginBottom: 16,
  },
  standardLabel: {
    fontSize: 12, color: '#8A8AA0', marginBottom: 8,
  },
  standardText: {
    fontSize: 18, fontWeight: '600', color: '#1A1A2E',
    lineHeight: 28,
  },
  metaRow: { flexDirection: 'row', marginBottom: 16 },
  metaChip: { backgroundColor: '#F0EDE8' },
  metaText: { fontSize: 12, color: '#5A5A7A' },
  exampleLabel: {
    fontSize: 12, color: '#8A8AA0', marginBottom: 4,
  },
  example: {
    fontSize: 15, color: '#5A5A7A', lineHeight: 24,
  },
  dialog: { borderRadius: 16, backgroundColor: '#FFFFFF' },
  dialogScroll: { maxHeight: 400, paddingHorizontal: 0 },
  dialogLabel: {
    fontSize: 13, fontWeight: '500', color: '#5A5A7A',
    marginTop: 10, marginBottom: 4,
  },
  dialogInput: { backgroundColor: '#F0EDE8' },
  dialogMultiline: { minHeight: 60, textAlignVertical: 'top' },
  outline: { borderRadius: 8 },
  catPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  catChip: { borderRadius: 16 },
  catChipText: { fontSize: 12 },
});
