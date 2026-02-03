import React, {useEffect, useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {paymentService} from '../services/database';
import theme from '../constants/theme';
import {
  endOfMonth,
  endOfYear,
  endOfYesterday,
  startOfMonth,
  startOfToday,
  startOfYear,
  startOfYesterday,
  subMonths,
  subYears,
} from 'date-fns';

export default function AnalyticsScreen() {
  const {t} = useTranslation();
  const [selectedPeriod, setSelectedPeriod] = useState('thisMonth');
  const [income, setIncome] = useState(0);

  const periods = {
    today: {start: startOfToday(), end: new Date()},
    yesterday: {start: startOfYesterday(), end: endOfYesterday()},
    thisMonth: {start: startOfMonth(new Date()), end: endOfMonth(new Date())},
    lastMonth: {
      start: startOfMonth(subMonths(new Date(), 1)),
      end: endOfMonth(subMonths(new Date(), 1)),
    },
    thisYear: {start: startOfYear(new Date()), end: endOfYear(new Date())},
    lastYear: {
      start: startOfYear(subYears(new Date(), 1)),
      end: endOfYear(subYears(new Date(), 1)),
    },
  };

  useEffect(() => {
    loadAnalytics();
  }, [selectedPeriod]);

  const loadAnalytics = async () => {
    const period = periods[selectedPeriod];
    const total = await paymentService.getAnalytics(period.start.toISOString(),
        period.end.toISOString(),
    );
    setIncome(total);
  };

  return (
      <View style={styles.container}>
        <ScrollView>
          <Text style={styles.title}>{t('selectPeriod')}</Text>
          <View style={styles.periodSelector}>
            {Object.keys(periods).map(period => (
                <TouchableOpacity
                    key={period}
                    style={[
                      styles.periodButton,
                      selectedPeriod === period && styles.periodButtonActive,
                    ]}
                    onPress={() => setSelectedPeriod(period)}
                >
                  <Text style={[
                    styles.periodText,
                    selectedPeriod === period && styles.periodTextActive,
                  ]}>
                    {t(period)}
                  </Text>
                </TouchableOpacity>
            ))}
          </View>

          <View style={styles.incomeCard}>
            <Text style={styles.incomeLabel}>{t('totalIncome')}</Text>
            <Text style={styles.incomeValue}>₹{income.toFixed(2)}</Text>
          </View>
        </ScrollView>
      </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: theme.colors.background},
  title: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    padding: theme.spacing.lg,
  },
  periodSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  periodButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  periodButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  periodText: {color: theme.colors.text},
  periodTextActive: {color: '#FFF', fontWeight: theme.fontWeight.bold},
  incomeCard: {
    margin: theme.spacing.lg,
    padding: theme.spacing.xl,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center', ...theme.shadows.lg,
  },
  incomeLabel: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  incomeValue: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
});