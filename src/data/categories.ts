export interface Category {
  key: string;
  label: string;
  icon: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  { key: 'all', label: '全部', icon: 'view-grid-outline', color: '#2B5A8C' },
  { key: 'governance', label: '政府治理', icon: 'domain', color: '#1A3A5C' },
  { key: 'economy', label: '经济民生', icon: 'chart-line', color: '#2E7D32' },
  { key: 'environment', label: '生态环保', icon: 'leaf', color: '#4CAF50' },
  { key: 'society', label: '社会治理', icon: 'account-group', color: '#FF9800' },
  { key: 'culture', label: '文化教育', icon: 'school', color: '#9C27B0' },
  { key: 'legal', label: '法治建设', icon: 'gavel', color: '#F44336' },
];
