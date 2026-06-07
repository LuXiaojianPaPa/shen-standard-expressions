export interface Category {
  key: string;
  label: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  { key: 'all', label: '全部', color: '#2B5A8C' },
  { key: 'governance', label: '政府治理', color: '#1A3A5C' },
  { key: 'economy', label: '经济民生', color: '#2E7D32' },
  { key: 'environment', label: '生态环保', color: '#4CAF50' },
  { key: 'society', label: '社会治理', color: '#FF9800' },
  { key: 'culture', label: '文化教育', color: '#9C27B0' },
  { key: 'legal', label: '法治建设', color: '#F44336' },
];
