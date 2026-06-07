import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, FlatList, Platform, Alert } from 'react-native';
import { Text, Chip, Searchbar, FAB, IconButton, Button } from 'react-native-paper';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import VocabCard from '../../src/components/VocabCard';
import { useVocabStore } from '../../src/stores/vocabStore';
import { CATEGORIES } from '../../src/data/categories';
import { VocabItem } from '../../src/types';
import { exportAllData, importVocabFromExcel, importRewritesFromExcel } from '../../src/services/excelService';
import { useRewriteStore } from '../../src/stores/rewriteStore';

export default function VocabListPage() {
  const { customVocab, favorites, loadCustomVocab, loadFavorites, toggleFavorite, getAllVocab, batchImport } = useVocabStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === 'android' ? 150 : 80;

  useFocusEffect(
    useCallback(() => {
      loadCustomVocab();
      loadFavorites();
    }, [])
  );

  const allVocab = getAllVocab();

  const filtered = allVocab.filter(v => {
    const matchCat = selectedCat === 'all' || v.category === selectedCat;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch = !q || (
      v.regular.toLowerCase().includes(q) ||
      v.standard.some(s => s.toLowerCase().includes(q))
    );
    return matchCat && matchSearch;
  });

  const handleImport = async () => {
    setImporting(true);
    try {
      const vocabItems = await importVocabFromExcel();
      const rewriteItems = await importRewritesFromExcel();

      let msg = '';
      if (vocabItems.length > 0) {
        await batchImport(vocabItems);
        msg += `规范词 ${vocabItems.length} 个`;
      }
      if (rewriteItems.length > 0) {
        useRewriteStore.getState().batchImportRewrites(rewriteItems);
        msg += (msg ? '，' : '') + `改写题 ${rewriteItems.length} 个`;
      }

      if (msg) {
        Alert.alert('导入成功', `已导入：${msg}`);
      }
    } finally {
      setImporting(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    await exportAllData();
    setExporting(false);
  };

  const renderItem = ({ item }: { item: VocabItem }) => (
    <VocabCard
      item={item}
      isFavorite={favorites.includes(item.id)}
      isCustom={item.isCustom || false}
      onToggleFavorite={() => toggleFavorite(item.id)}
      onPress={() => router.push(`/vocab/${item.id}`)}
    />
  );

  return (
    <View style={styles.container}>
      {/* 搜索栏 */}
      <Searchbar
        placeholder="搜索规范词或常规表达..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchbar}
        inputStyle={styles.searchInput}
      />

      {/* 导入导出按钮 */}
      <View style={styles.toolRow}>
        <Button
          mode="outlined"
          icon="import"
          onPress={handleImport}
          loading={importing}
          disabled={importing}
          textColor="#2B5A8C"
          style={styles.toolBtn}
          labelStyle={styles.toolBtnLabel}
        >
          导入Excel
        </Button>
        <Button
          mode="contained"
          icon="export"
          onPress={handleExport}
          loading={exporting}
          disabled={exporting}
          buttonColor="#2B5A8C"
          textColor="#FFFFFF"
          style={styles.toolBtn}
          labelStyle={styles.toolBtnLabel}
        >
          导出全部
        </Button>
      </View>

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
            selected={selectedCat === cat.key}
            onPress={() => setSelectedCat(cat.key)}
            style={[styles.chip, selectedCat === cat.key && { backgroundColor: cat.color }]}
            textStyle={[styles.chipText, selectedCat === cat.key && { color: '#FFFFFF' }]}
          >
            {cat.label}
          </Chip>
        ))}
      </ScrollView>

      {/* 列表 */}
      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.listContent, { paddingBottom: bottomPad }]}
        ListEmptyComponent={
          <View style={styles.emptyView}>
            <Text style={styles.emptyText}>
              {searchQuery ? '未找到匹配词条' : '该分类暂无词条'}
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <FAB
        label="+ 添加词条"
        style={[styles.fab, { bottom: insets.bottom + 20 }]}
        color="#FFFFFF"
        onPress={() => router.push('/vocab/add')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF8F5' },
  searchbar: {
    margin: 16, marginBottom: 8,
    backgroundColor: '#FFFFFF', borderRadius: 12,
    elevation: 1,
  },
  searchInput: { fontSize: 14 },
  toolRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 8,
  },
  toolBtn: {
    flex: 1,
    borderRadius: 10,
  },
  toolBtnLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  chipScroll: { marginBottom: 8, minHeight: 48 },
  chipContainer: { paddingHorizontal: 16, paddingVertical: 6, gap: 8 },
  chip: { backgroundColor: '#FFFFFF', borderRadius: 20, elevation: 0, height: 36 },
  chipText: { fontSize: 13, fontWeight: '500' },
  listContent: { paddingBottom: 80, paddingTop: 8 },
  emptyView: { padding: 40, alignItems: 'center' },
  emptyText: { fontSize: 14, color: '#8A8AA0' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    borderRadius: 16,
    backgroundColor: '#2B5A8C',
  },
});
