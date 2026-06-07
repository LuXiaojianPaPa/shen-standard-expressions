import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#FAF8F5' },
        headerTintColor: '#1A1A2E',
        headerTitleStyle: { fontWeight: '600' },
        tabBarActiveTintColor: '#2B5A8C',
        tabBarInactiveTintColor: '#B0B0C0',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#F0EDE8',
          height: Platform.OS === 'android' ? 68 : 60,
          paddingBottom: Platform.OS === 'android' ? 16 : 8,
          paddingTop: 4,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '首页',
          headerTitle: '申论规范词训练',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="train"
        options={{
          title: '训练',
          headerTitle: '规范词训练',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="pencil-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="rewrite"
        options={{
          title: '改写',
          headerTitle: '句子改写',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="file-document-edit-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: '统计',
          headerTitle: '学习统计',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="chart-bar" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
