import React, { createContext, useContext, useState, useEffect } from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { useColorScheme } from 'react-native';
import theme from '../constants/theme';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [themeMode, setThemeMode] = useState('system'); // 'light', 'dark', 'system'

  useEffect(() => {
    if (themeMode === 'system') {
      setIsDarkMode(systemColorScheme === 'dark');
    }
  }, [systemColorScheme, themeMode]);

  const toggleTheme = () => {
    if (themeMode === 'system') {
      setThemeMode('light');
      setIsDarkMode(false);
    } else if (themeMode === 'light') {
      setThemeMode('dark');
      setIsDarkMode(true);
    } else {
      setThemeMode('system');
      setIsDarkMode(systemColorScheme === 'dark');
    }
  };

  const setThemeModeManual = (mode) => {
    setThemeMode(mode);
    if (mode === 'light') {
      setIsDarkMode(false);
    } else if (mode === 'dark') {
      setIsDarkMode(true);
    } else {
      setIsDarkMode(systemColorScheme === 'dark');
    }
  };

  const currentPaperTheme = isDarkMode ? theme.paperDark : theme.paper;

  return (
    <ThemeContext.Provider
      value={{
        isDarkMode,
        themeMode,
        toggleTheme,
        setThemeMode: setThemeModeManual,
        theme: currentPaperTheme,
      }}
    >
      <PaperProvider theme={currentPaperTheme}>
        {children}
      </PaperProvider>
    </ThemeContext.Provider>
  );
};

export const useAppTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within ThemeProvider');
  }
  return context;
};
