import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { Platform, Alert } from 'react-native';
import { VocabItem, TrainRecord, RewriteRecord, RewriteItem } from '../types';
import * as storageService from './storageService';
import { getAllVocabItems } from '../data/vocab';
import { BUILTIN_REWRITES } from '../data/rewrite';
import { CATEGORIES } from '../data/categories';

// ===== 导出 =====

export async function exportAllData() {
  try {
    // 收集所有数据
    const customVocab = await storageService.getCustomVocab();
    const builtInVocab = getAllVocabItems();
    const trainRecords = await storageService.getTrainRecords();
    const rewriteRecords = await storageService.getRewriteRecords();

    const wb = XLSX.utils.book_new();

    // Sheet 1: 规范词库
    const vocabData = [
      ['常规表达', '规范词', '分类', '例句', '来源'],
      ...builtInVocab.map(v => [
        v.regular,
        v.standard.join('、'),
        CATEGORIES.find(c => c.key === v.category)?.label || v.category,
        v.example || '',
        '内置',
      ]),
      ...customVocab.map(v => [
        v.regular,
        v.standard.join('、'),
        CATEGORIES.find(c => c.key === v.category)?.label || v.category,
        v.example || '',
        '自定义',
      ]),
    ];
    const vocabSheet = XLSX.utils.aoa_to_sheet(vocabData);
    vocabSheet['!cols'] = [
      { wch: 25 }, // 常规表达
      { wch: 20 }, // 规范词
      { wch: 15 }, // 分类
      { wch: 40 }, // 例句
      { wch: 8 },  // 来源
    ];
    XLSX.utils.book_append_sheet(wb, vocabSheet, '规范词库');

    // Sheet 2: 改写题库
    const customRewrites = await storageService.getCustomRewrites();
    const allRewrites = [...BUILTIN_REWRITES, ...customRewrites];
    const rewriteSheetData = [
      ['原句', '目标规范词', '参考答案', '分类', '来源'],
      ...allRewrites.map(r => [
        r.regularSentence,
        (r.targetWords || []).join('、'),
        r.referenceAnswer,
        CATEGORIES.find(c => c.key === r.category)?.label || r.category,
        customRewrites.some(cr => cr.id === r.id) ? '自定义' : '内置',
      ]),
    ];
    const rewriteSheet = XLSX.utils.aoa_to_sheet(rewriteSheetData);
    rewriteSheet['!cols'] = [
      { wch: 50 },
      { wch: 20 },
      { wch: 50 },
      { wch: 12 },
      { wch: 8 },
    ];
    XLSX.utils.book_append_sheet(wb, rewriteSheet, '改写题库');

    // Sheet 3: 训练记录
    const trainData = [
      ['时间', '题目(常规表达)', '你的答案', 'AI得分', '是否合格', 'AI反馈'],
      ...trainRecords.map(r => [
        new Date(r.timestamp).toLocaleString('zh-CN'),
        r.regular,
        r.userAnswer,
        r.result.score,
        r.result.isCorrect ? '是' : '否',
        r.result.feedback,
      ]),
    ];
    const trainSheet = XLSX.utils.aoa_to_sheet(trainData);
    XLSX.utils.book_append_sheet(wb, trainSheet, '训练记录');

    // Sheet 4: 改写记录
    const rewriteRecordData = [
      ['时间', '原句', '你的改写', 'AI得分', '是否合格', 'AI反馈', '参考答案'],
      ...rewriteRecords.map(r => [
        new Date(r.timestamp).toLocaleString('zh-CN'),
        r.regularSentence,
        r.userAnswer,
        r.result.score,
        r.result.isCorrect ? '是' : '否',
        r.result.feedback,
        r.result.reference || r.referenceAnswer,
      ]),
    ];
    const rewriteRecordSheet = XLSX.utils.aoa_to_sheet(rewriteRecordData);
    XLSX.utils.book_append_sheet(wb, rewriteRecordSheet, '改写记录');

    // 写入文件
    const base64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
    const fileName = `申论规范词_${new Date().toISOString().slice(0, 10)}.xlsx`;
    const filePath = FileSystem.cacheDirectory + fileName;

    await FileSystem.writeAsStringAsync(filePath, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // 分享文件
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(filePath, {
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        dialogTitle: '导出申论规范词数据',
      });
    } else {
      Alert.alert('提示', '文件已保存到: ' + filePath);
    }

    return true;
  } catch (error: any) {
    Alert.alert('导出失败', error.message || '未知错误');
    return false;
  }
}

// ===== 导入 =====

export async function importVocabFromExcel(): Promise<VocabItem[]> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets?.length) {
      return [];
    }

    const fileUri = result.assets[0].uri;

    // 读取文件
    let base64: string;
    if (Platform.OS === 'android') {
      base64 = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
    } else {
      // iOS: read content and encode
      const content = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      base64 = content;
    }

    // 解析 Excel
    const wb = XLSX.read(base64, { type: 'base64' });

    const importedItems: VocabItem[] = [];

    // 首先读取"规范词库"sheet
    const sheetName = wb.SheetNames.find(
      n => n === '规范词库' || n.toLowerCase().includes('vocab') || n.toLowerCase().includes('词库')
    );

    if (sheetName) {
      const sheet = wb.Sheets[sheetName];
      const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

      // 跳过表头（第一行），逐行解析
      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || !row[0] || !row[1]) continue; // 跳过空行

        const regular = String(row[0]).trim();
        const standardRaw = String(row[1]).trim();
        const categoryLabel = row[2] ? String(row[2]).trim() : '';
        const example = row[3] ? String(row[3]).trim() : '';
        const source = row[4] ? String(row[4]).trim() : '';

        if (!regular || !standardRaw) continue;

        // 解析规范词（用、或逗号分隔）
        const standard = standardRaw
          .split(/[,，、]/)
          .map(s => s.trim())
          .filter(s => s.length > 0);

        if (standard.length === 0) continue;

        // 匹配分类
        let categoryKey = 'other';
        for (const cat of CATEGORIES.filter(c => c.key !== 'all')) {
          if (categoryLabel.includes(cat.label) || cat.label.includes(categoryLabel)) {
            categoryKey = cat.key;
            break;
          }
        }

        importedItems.push({
          id: 'import_' + Date.now().toString(36) + '_' + i,
          regular,
          standard,
          category: categoryKey,
          example: example || '暂无例句',
          isCustom: source === '自定义',
        });
      }
    }

    // 也尝试读取其他sheet中的词库数据
    for (const sn of wb.SheetNames) {
      if (sn === sheetName) continue;
      const sheet = wb.Sheets[sn];
      const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });
      if (!rows.length || !rows[0]) continue;

      // 检查是否包含"常规表达"列
      const header = rows[0].map((h: any) => String(h || ''));
      const regularCol = header.findIndex((h: string) => h.includes('常规表达') || h.includes('表达'));
      const standardCol = header.findIndex((h: string) => h.includes('规范词'));

      if (regularCol === -1 || standardCol === -1) continue;

      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row) continue;
        const regular = String(row[regularCol] || '').trim();
        const standardRaw = String(row[standardCol] || '').trim();
        if (!regular || !standardRaw) continue;

        const standard = standardRaw
          .split(/[,，、]/)
          .map((s: string) => s.trim())
          .filter((s: string) => s.length > 0);

        if (standard.length === 0) continue;

        importedItems.push({
          id: 'import_' + Date.now().toString(36) + '_' + sn + '_' + i,
          regular,
          standard,
          category: 'other',
          example: '暂无例句',
          isCustom: true,
        });
      }
    }

    return importedItems;
  } catch (error: any) {
    if (error?.message?.includes('cancel')) return [];
    Alert.alert('导入失败', error.message || '未知错误');
    return [];
  }
}

/** 从 Excel 导入改写题库 */
export async function importRewritesFromExcel(): Promise<RewriteItem[]> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets?.length) return [];

    const base64 = await FileSystem.readAsStringAsync(result.assets[0].uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const wb = XLSX.read(base64, { type: 'base64' });
    const items: RewriteItem[] = [];

    const sheetName = wb.SheetNames.find(
      n => n === '改写题库' || n.includes('改写')
    );
    if (!sheetName) return [];

    const sheet = wb.Sheets[sheetName];
    const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row || !row[0] || !row[2]) continue;

      const regularSentence = String(row[0]).trim();
      const targetWordsRaw = row[1] ? String(row[1]).trim() : '';
      const referenceAnswer = String(row[2]).trim();
      const categoryLabel = row[3] ? String(row[3]).trim() : '';

      const targetWords = targetWordsRaw
        .split(/[,，、]/)
        .map(s => s.trim())
        .filter(s => s.length > 0);

      let categoryKey = 'governance';
      for (const cat of CATEGORIES.filter(c => c.key !== 'all')) {
        if (categoryLabel.includes(cat.label) || cat.label.includes(categoryLabel)) {
          categoryKey = cat.key;
          break;
        }
      }

      items.push({
        id: 'cr_' + Date.now().toString(36) + '_' + i,
        regularSentence,
        targetWords,
        referenceAnswer,
        category: categoryKey,
        isCustom: true,
      });
    }

    return items;
  } catch (error: any) {
    if (error?.message?.includes('cancel')) return [];
    Alert.alert('导入失败', error.message || '未知错误');
    return [];
  }
}
