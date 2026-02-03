import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import theme from '../constants/theme';

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon = null,
  style,
  textStyle,
}) {
  const getBackgroundColor = () => {
    if (disabled) return theme.colors.border;

    switch (variant) {
      case 'primary':
        return theme.colors.primary;
      case 'secondary':
        return theme.colors.surface;
      case 'success':
        return theme.colors.success;
      case 'warning':
        return theme.colors.warning;
      case 'error':
        return theme.colors.error;
      case 'outline':
        return 'transparent';
      default:
        return theme.colors.primary;
    }
  };

  const getTextColor = () => {
    if (disabled) return theme.colors.textLight;

    switch (variant) {
      case 'primary':
      case 'success':
      case 'error':
        return '#FFFFFF';
      case 'warning':
        return theme.colors.text;
      case 'secondary':
      case 'outline':
        return theme.colors.primary;
      default:
        return '#FFFFFF';
    }
  };

  const getPadding = () => {
    switch (size) {
      case 'sm':
        return {
          paddingVertical: theme.spacing.sm,
          paddingHorizontal: theme.spacing.md,
        };
      case 'md':
        return {
          paddingVertical: theme.spacing.md,
          paddingHorizontal: theme.spacing.lg,
        };
      case 'lg':
        return {
          paddingVertical: theme.spacing.lg,
          paddingHorizontal: theme.spacing.xl,
        };
      default:
        return {
          paddingVertical: theme.spacing.md,
          paddingHorizontal: theme.spacing.lg,
        };
    }
  };

  const getFontSize = () => {
    switch (size) {
      case 'sm':
        return theme.fontSize.sm;
      case 'md':
        return theme.fontSize.md;
      case 'lg':
        return theme.fontSize.lg;
      default:
        return theme.fontSize.md;
    }
  };

  return (
      <TouchableOpacity
          style={[
            styles.button,
            {
              backgroundColor: getBackgroundColor(),
              ...getPadding(),
              borderWidth: variant === 'outline' || variant === 'secondary'
                  ? 1.5
                  : 0,
              borderColor: variant === 'outline' || variant === 'secondary'
                  ? theme.colors.primary
                  : 'transparent',
            },
            disabled && styles.disabled,
            style,
          ]}
          onPress={onPress}
          disabled={disabled || loading}
          activeOpacity={0.7}
      >
        {loading ? (
            <ActivityIndicator color={getTextColor()}/>
        ) : (
            <>
              {icon}
              <Text
                  style={[
                    styles.text,
                    {
                      color: getTextColor(),
                      fontSize: getFontSize(),
                      marginLeft: icon ? theme.spacing.sm : 0,
                    },
                    textStyle,
                  ]}
              >
                {title}
              </Text>
            </>
        )}
      </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  text: {
    fontWeight: theme.fontWeight.semibold,
  },
  disabled: {
    opacity: 0.5,
  },
});