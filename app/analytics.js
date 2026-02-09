import React, {useEffect, useState} from 'react';
import {
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {paymentService} from '../services/database';
import {formatPrice} from '../utils/formatPrice';
import theme from '../constants/theme';
import {
  endOfMonth,
  endOfYear,
  endOfYesterday,
  format,
  startOfMonth,
  startOfToday,
  startOfYear,
  startOfYesterday,
  subMonths,
  subYears,
} from 'date-fns';
import {LineChart} from 'react-native-chart-kit';
import {Ionicons} from '@expo/vector-icons';
import Button from '../components/Button';
import {seedDatabase} from '../services/seeder';

export default function AnalyticsScreen() {
  const {t, i18n} = useTranslation();
  const [selectedPeriod, setSelectedPeriod] = useState('thisMonth');
  const [income, setIncome] = useState(0);
  const [chartData, setChartData] = useState({labels: [], datasets: [{data: [0]}]});
  const [menuVisible, setMenuVisible] = useState(false);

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
    
    // 1. Total Income
    const total = await paymentService.getAnalytics(
        period.start.toISOString(),
        period.end.toISOString(),
    );
    setIncome(total);

    // 2. Chart Data
    const data = await paymentService.getAnalyticsData(
        period.start.toISOString(),
        period.end.toISOString()
    );

    if (data && data.length > 0) {
      // Limit to max 7-10 labels to avoid clutter
      // Or just map all if small range
      const labels = data.map(d => format(new Date(d.date), 'dd/MM'));
      const values = data.map(d => d.amount);
      
      setChartData({
        labels: labels.length > 6 ? [labels[0], labels[Math.floor(labels.length/2)], labels[labels.length-1]] : labels,
        datasets: [{data: values}],
      });
    } else {
      setChartData({
        labels: [t('noData')],
        datasets: [{data: [0]}],
      });
    }
  };

  const renderFilterMenu = () => (
      <Modal
          transparent={true}
          visible={menuVisible}
          animationType="fade"
          onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity 
            style={styles.modalOverlay} 
            activeOpacity={1} 
            onPress={() => setMenuVisible(false)}
        >
          <View style={styles.menuContainer}>
            <Text style={styles.menuTitle}>{t('selectPeriod')}</Text>
            {Object.keys(periods).map(period => (
                <TouchableOpacity
                    key={period}
                    style={[
                      styles.menuItem,
                      selectedPeriod === period && styles.menuItemActive,
                    ]}
                    onPress={() => {
                      setSelectedPeriod(period);
                      setMenuVisible(false);
                    }}
                >
                  <Text style={[
                      styles.menuText, 
                      selectedPeriod === period && styles.menuTextActive
                  ]}>
                    {t(period)}
                  </Text>
                  {selectedPeriod === period && 
                    <Ionicons name="checkmark" size={16} color={theme.colors.primary} />
                  }
                </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
  );

  return (
      <View style={styles.container}>
        <View style={styles.header}>
            <Text style={styles.title}>{t('analytics')}</Text>
            <TouchableOpacity onPress={() => setMenuVisible(true)} style={styles.iconButton}>
                <Ionicons name="ellipsis-vertical" size={24} color={theme.colors.text} />
            </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.periodLabel}>{t(selectedPeriod)}</Text>
          
          <View style={styles.incomeCard}>
            <Text style={styles.incomeLabel}>{t('totalIncome')}</Text>
            <Text style={styles.incomeValue}>₹{formatPrice(income)}</Text>
          </View>

          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>{t('incomeTrend')}</Text>
            {chartData.datasets[0].data.length > 0 && (
                <LineChart
                    data={chartData}
                    width={Dimensions.get('window').width - 32}
                    height={220}
                    yAxisLabel="₹"
                    fromZero={true}
                    chartConfig={{
                      backgroundColor: theme.colors.surface,
                      backgroundGradientFrom: theme.colors.surface,
                      backgroundGradientTo: theme.colors.surface,
                      decimalPlaces: 0,
                      color: (opacity = 1) => theme.colors.primary, 
                      labelColor: (opacity = 1) => theme.colors.textSecondary,
                      style: {
                        borderRadius: 16,
                      },
                      propsForDots: {
                        r: '6',
                        strokeWidth: '2',
                        stroke: theme.colors.secondary,
                      },
                    }}
                    bezier
                    style={styles.chart}
                />
            )}
          </View>

          <View style={{marginTop: theme.spacing.xl, marginBottom: theme.spacing.xl}}>
            <Button
                title={i18n.language === 'en' ? 'Switch to ગુજરાતી' : 'Switch to English'}
                variant="outline"
                onPress={() => {
                  const newLang = i18n.language === 'en' ? 'gu' : 'en';
                  i18n.changeLanguage(newLang);
                }}
                style={{marginBottom: theme.spacing.md}}
            />

            <Button
                title="Generate Sample Templates"
                variant="outline"
                onPress={async () => {
                  try {
                    const {entityService} = await import('../services/database');
                    
                    // Sample templates for tailoring
                    const templates = [
                      {name: 'Shirt', defaultPrice: 500, fields: [{name: 'Collar', type: 'text'}, {name: 'Sleeve Length', type: 'number'}, {name: 'Chest', type: 'number'}]},
                      {name: 'Pant', defaultPrice: 400, fields: [{name: 'Waist', type: 'number'}, {name: 'Length', type: 'number'}, {name: 'Hip', type: 'number'}]},
                      {name: 'Kurta', defaultPrice: 600, fields: [{name: 'Length', type: 'number'}, {name: 'Shoulder', type: 'number'}, {name: 'Chest', type: 'number'}]},
                    ];
                    
                    for (const template of templates) {
                      try {
                        await entityService.create(template.name, template.defaultPrice, template.fields);
                      } catch (e) {
                        // Already exists, skip
                      }
                    }
                    
                    alert('Sample templates generated!');
                  } catch (error) {
                    alert('Error generating templates');
                  }
                }}
            />
          </View>
        </ScrollView>
        
        {renderFilterMenu()}
      </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: theme.colors.background},
  header: {
      flexDirection: 'row', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      padding: theme.spacing.lg,
      backgroundColor: theme.colors.surface,
      ...theme.shadows.sm,
  },
  title: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  iconButton: {
      padding: theme.spacing.sm,
  },
  content: {
      padding: theme.spacing.md,
  },
  periodLabel: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.sm,
      textAlign: 'center',
  },
  incomeCard: {
    padding: theme.spacing.xl,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    ...theme.shadows.md,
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
  chartContainer: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.md,
      alignItems: 'center',
      ...theme.shadows.md,
  },
  chartTitle: {
      fontSize: theme.fontSize.md,
      fontWeight: theme.fontWeight.semibold,
      marginBottom: theme.spacing.md,
      color: theme.colors.text,
      alignSelf: 'flex-start',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
  },
  menuContainer: {
      backgroundColor: theme.colors.surface,
      width: '80%',
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.lg,
      ...theme.shadows.lg,
  },
  menuTitle: {
      fontSize: theme.fontSize.lg,
      fontWeight: theme.fontWeight.bold,
      marginBottom: theme.spacing.md,
      textAlign: 'center',
  },
  menuItem: {
      paddingVertical: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
  },
  menuItemActive: {
      backgroundColor: theme.colors.surfaceLight,
  },
  menuText: {
      fontSize: theme.fontSize.md,
      color: theme.colors.text,
  },
  menuTextActive: {
      color: theme.colors.primary,
      fontWeight: theme.fontWeight.semibold,
  },
});