import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, TextInput, Button, Menu } from 'react-native-paper';
import { router } from 'expo-router';
import { useVocabStore } from '../../src/stores/vocabStore';
import { CATEGORIES } from '../../src/data/categories';
import { generateId } from '../../src/constants/config';
import { VocabItem } from '../../src/types';

export default function AddVocabPage() {
  const { addVocab } = useVocabStore();

  const [regular, setRegular] = useState('');
  const [standard, setStandard] = useState('');
  const [category, setCategory] = useState('governance');
  const [example, setExample] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedCat = CATEGORIES.find(c => c.key === category);

  const handleSave = async () => {
    if (!regular.trim()) {
      Alert.alert('提示', '请输入常规表达');
      return;
    }
    if (!standard.trim()) {
      Alert.alert('提示', '请输入规范词');
      return;
    }

    setSaving(true);
    try {
      const standards = standard
        .split(/[,，、]/)
        .map(s => s.trim())
        .filter(s => s.length > 0);

      const item: VocabItem = {
        id: 'custom_' + generateId(),
        regular: regular.trim(),
        standard: standards.length > 0 ? standards : [standard.trim()],
        category,
        example: example.trim() || '暂无例句',
        isCustom: true,
      };

      await addVocab(item);
      Alert.alert('成功', '词条已添加到词库', [
        { text: '继续添加', style: 'cancel' },
        { text: '返回词库', onPress: () => router.back() },
      ]);

      setRegular('');
      setStandard('');
      setExample('');
      setSaving(false);
    } catch {
      Alert.alert('错误', '保存失败，请重试');
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>添加自定义规范词</Text>

      <Text style={styles.label}>常规表达 *</Text>
      <TextInput
        mode="outlined"
        value={regular}
        onChangeText={setRegular}
        placeholder="例如：建立规章制度"
        outlineStyle={styles.outline}
        activeOutlineColor="#2B5A8C"
        style={styles.input}
      />

      <Text style={styles.label}>规范词 *</Text>
      <TextInput
        mode="outlined"
        value={standard}
        onChangeText={setStandard}
        placeholder="例如：建章立制（多个用逗号分隔）"
        outlineStyle={styles.outline}
        activeOutlineColor="#2B5A8C"
        style={styles.input}
      />

      <Text style={styles.label}>分类</Text>
      <Menu
        visible={menuVisible}
        onDismiss={() => setMenuVisible(false)}
        anchor={
          <Button
            mode="outlined"
            onPress={() => setMenuVisible(true)}
            style={styles.categoryBtn}
            textColor="#1A1A2E"
            icon={selectedCat?.icon}
          >
            {selectedCat?.label || '选择分类'}
          </Button>
        }
      >
        {CATEGORIES.filter(c => c.key !== 'all').map(cat => (
          <Menu.Item
            key={cat.key}
            onPress={() => {
              setCategory(cat.key);
              setMenuVisible(false);
            }}
            title={cat.label}
            leadingIcon={cat.icon}
          />
        ))}
      </Menu>

      <Text style={styles.label}>例句（选填）</Text>
      <TextInput
        mode="outlined"
        value={example}
        onChangeText={setExample}
        placeholder="例如：建章立制是规范行政权力运行的基础性工作。"
        outlineStyle={styles.outline}
        activeOutlineColor="#2B5A8C"
        multiline
        numberOfLines={3}
        style={[styles.input, styles.multiline]}
      />

      <View style={styles.btnRow}>
        <Button
          mode="text"
          onPress={() => router.back()}
          textColor="#5A5A7A"
          style={styles.btn}
        >
          取消
        </Button>
        <Button
          mode="contained"
          onPress={handleSave}
          loading={saving}
          disabled={saving}
          buttonColor="#2B5A8C"
          textColor="#FFFFFF"
          style={[styles.btn, styles.saveBtn]}
        >
          保存词条
        </Button>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF8F5' },
  content: { padding: 16 },
  title: { fontSize: 18, fontWeight: '600', color: '#1A1A2E', marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '500', color: '#5A5A7A', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#FFFFFF' },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  outline: { borderRadius: 10 },
  categoryBtn: {
    borderRadius: 10, borderColor: '#E0DCD5',
    alignSelf: 'flex-start',
  },
  btnRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 24, gap: 12 },
  btn: {},
  saveBtn: { borderRadius: 10 },
});
