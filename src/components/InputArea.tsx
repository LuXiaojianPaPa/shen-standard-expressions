import React from 'react';
import { View, StyleSheet, TextInput as RNTextInput } from 'react-native';
import { Text, TextInput } from 'react-native-paper';

interface InputAreaProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  placeholder?: string;
  multiline?: boolean;
}

export default function InputArea({
  value,
  onChangeText,
  onSubmit,
  isLoading,
  placeholder = '请输入你的答案...',
  multiline = false,
}: InputAreaProps) {
  return (
    <View style={styles.container}>
      <TextInput
        mode="outlined"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        numberOfLines={multiline ? 5 : 1}
        style={[styles.input, multiline && styles.multiline]}
        outlineStyle={styles.outline}
        activeOutlineColor="#2B5A8C"
        outlineColor="#E0DCD5"
        textColor="#1A1A2E"
        placeholderTextColor="#B0B0C0"
        editable={!isLoading}
        onSubmitEditing={onSubmit}
        render={multiline ? undefined : (props) => (
          <RNTextInput {...props} returnKeyType="done" />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#FFFFFF',
  },
  multiline: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  outline: {
    borderRadius: 12,
  },
});
