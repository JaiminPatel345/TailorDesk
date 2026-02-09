import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { IconButton } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import theme from '../../constants/theme';

export default function LanguageSwitcher({ style }) {
  const { i18n } = useTranslation();
  const currentLang = i18n.language;

  const switchLanguage = () => {
    const newLang = currentLang === 'en' ? 'gu' : 'en';
    i18n.changeLanguage(newLang);
  };

  const getLanguageLabel = () => {
    return currentLang === 'en' ? 'EN' : 'ગુ';
  };

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={switchLanguage}
      activeOpacity={0.7}
    >
      <IconButton
        icon="translate"
        size={20}
        iconColor={theme.colors.white}
        style={styles.icon}
      />
      <Text style={styles.text}>{getLanguageLabel()}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.md,
  },
  icon: {
    margin: 0,
    padding: 0,
  },
  text: {
    color: theme.colors.white,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    marginLeft: -theme.spacing.sm,
  },
});
