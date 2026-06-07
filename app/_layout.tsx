import { Stack } from 'expo-router';
import { PaperProvider, MD3LightTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#1A3A5C',
    secondary: '#2B5A8C',
    tertiary: '#4A90D9',
    background: '#FAF8F5',
    surface: '#FFFFFF',
    surfaceVariant: '#F0EDE8',
    error: '#FF5252',
    onPrimary: '#FFFFFF',
    onBackground: '#1A1A2E',
    onSurface: '#1A1A2E',
    onSurfaceVariant: '#5A5A7A',
  },
};

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    ...MaterialCommunityIcons.font,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="vocab/index"
          options={{ headerShown: true, headerTitle: '规范词库', headerTintColor: '#1A3A5C' }}
        />
        <Stack.Screen
          name="vocab/add"
          options={{
            headerShown: true,
            headerTitle: '添加词条',
            headerTintColor: '#1A3A5C',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="vocab/[id]"
          options={{
            headerShown: true,
            headerTitle: '词条详情',
            headerTintColor: '#1A3A5C',
          }}
        />
      </Stack>
    </PaperProvider>
    </SafeAreaProvider>
  );
}
