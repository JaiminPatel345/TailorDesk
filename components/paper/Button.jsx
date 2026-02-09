import React from 'react';
import { Button as PaperButton } from 'react-native-paper';
import { StyleSheet } from 'react-native';
import theme from '../../constants/theme';

export default function Button({
  title,
  onPress,
  variant = 'contained', // 'contained', 'outlined', 'text', 'elevated'
  mode, // Override variant if needed
  icon,
  loading = false,
  disabled = false,
  style,
  contentStyle,
  labelStyle,
  ...props
}) {
  const buttonMode = mode || variant;

  return (
    <PaperButton
      mode={buttonMode}
      onPress={onPress}
      icon={icon}
      loading={loading}
      disabled={disabled}
      textColor={buttonMode === 'contained' ? theme.colors.white : undefined}
      style={[styles.button, style]}
      contentStyle={[styles.content, contentStyle]}
      labelStyle={[styles.label, labelStyle]}
      {...props}
    >
      {title}
    </PaperButton>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
  },
  content: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
  },
});
