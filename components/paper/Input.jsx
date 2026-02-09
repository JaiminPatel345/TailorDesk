import React from 'react';
import { TextInput as PaperTextInput, HelperText } from 'react-native-paper';
import { View, Text, StyleSheet } from 'react-native';
import theme from '../../constants/theme';

export default function Input({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  multiline = false,
  keyboardType = 'default',
  editable = true,
  required = false,
  icon,
  left, // Paper left icon component
  right, // Paper right icon component
  style,
  mode = 'outlined', // 'flat', 'outlined'
  ...props
}) {
  return (
    <View style={[styles.container, style]}>
      <PaperTextInput
        label={required && label ? `${label} *` : label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        keyboardType={keyboardType}
        editable={editable}
        mode={mode}
        error={!!error}
        left={left}
        right={right}
        style={styles.input}
        {...props}
      />
      {error && (
        <HelperText type="error" visible={!!error}>
          {error}
        </HelperText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md,
  },
  input: {
    backgroundColor: theme.colors.surface,
  },
});
