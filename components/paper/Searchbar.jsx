import React from 'react';
import { Searchbar as PaperSearchbar } from 'react-native-paper';
import { StyleSheet } from 'react-native';
import theme from '../../constants/theme';

export default function Searchbar({
  placeholder,
  value,
  onChangeText,
  onClearIconPress,
  style,
  ...props
}) {
  return (
    <PaperSearchbar
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      onClearIconPress={onClearIconPress}
      style={[styles.searchbar, style]}
      inputStyle={styles.input}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  searchbar: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    elevation: 0,
    shadowOpacity: 0,
  },
  input: {
    fontSize: theme.fontSize.md,
  },
});
