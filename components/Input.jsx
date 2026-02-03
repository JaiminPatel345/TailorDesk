import React from 'react';
import {StyleSheet, Text, TextInput, View} from 'react-native';
import theme from '../constants/theme';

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
  icon = null,
  style,
  inputStyle,
  numberOfLines = 1,
}) {
  return (
      <View style={[styles.container, style]}>
        {label && (
            <Text style={styles.label}>
              {label}
              {required && <Text style={styles.required}> *</Text>}
            </Text>
        )}

        <View style={[styles.inputContainer, error && styles.inputError]}>
          {icon && <View style={styles.iconContainer}>{icon}</View>}

          <TextInput
              style={[
                styles.input,
                multiline && styles.multiline,
                !editable && styles.disabled,
                icon && styles.inputWithIcon,
                inputStyle,
              ]}
              value={value}
              onChangeText={onChangeText}
              placeholder={placeholder}
              placeholderTextColor={theme.colors.textLight}
              multiline={multiline}
              numberOfLines={numberOfLines}
              keyboardType={keyboardType}
              editable={editable}
              pointerEvents={editable ? 'auto' : 'none'}
          />
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md,
  },
  label: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.medium,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  required: {
    color: theme.colors.error,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  inputError: {
    borderColor: theme.colors.error,
  },
  iconContainer: {
    paddingLeft: theme.spacing.md,
  },
  input: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    padding: theme.spacing.md,
    minHeight: 48,
  },
  inputWithIcon: {
    paddingLeft: theme.spacing.sm,
  },
  multiline: {
    minHeight: 100,
    textAlignVertical: 'top',
    paddingTop: theme.spacing.md,
  },
  disabled: {
    backgroundColor: theme.colors.surfaceLight,
    color: theme.colors.textLight,
  },
  errorText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.error,
    marginTop: theme.spacing.xs,
  },
});