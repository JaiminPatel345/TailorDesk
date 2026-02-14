import React from 'react';
import { Card as PaperCard, Chip, Text, Divider, IconButton } from 'react-native-paper';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import theme from '../../constants/theme';

export default function OrderCard({ order, onPress }) {
  const { t } = useTranslation();

  const getStatusColor = (status) => {
    const colors = {
      new: theme.colors.statusNew,
      in_progress: theme.colors.statusInProgress,
      completed: theme.colors.statusCompleted,
      delivered: theme.colors.statusDelivered,
    };
    return colors[status] || theme.colors.primary;
  };

  const getStatusLabel = (status) => {
    const labels = {
      new: t('new'),
      in_progress: t('inProgress'),
      completed: t('completed'),
      delivered: t('delivered'),
    };
    return labels[status] || status;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return format(date, 'dd MMM yyyy');
    } catch (e) {
      return dateString;
    }
  };

  const isOverdue = () => {
    if (!order.expected_date) return false;
    const expectedDate = new Date(order.expected_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return expectedDate < today && order.status !== 'delivered' && order.status !== 'completed';
  };

  const formatCurrency = (amount) => {
    const value = typeof amount === 'number' && !isNaN(amount)
      ? amount
      : parseFloat(amount) || 0;
    return value.toFixed(2);
  };

  return (
    <PaperCard style={styles.card} onPress={onPress} mode="elevated">
      <View style={styles.cardInner}>
        {/* Header: Customer Name & Status */}
        <View style={styles.header}>
          <View style={styles.customerInfo}>
             <View style={styles.avatarContainer}>
                <Ionicons name="person" size={20} color={theme.colors.primary} />
             </View>
             <View>
                <Text style={styles.customerName} numberOfLines={1}>{order.customer_name}</Text>
                <Text style={styles.mobile}>{order.customer_mobile}</Text>
             </View>
          </View>
          <Chip
            mode="flat"
            style={[styles.statusChip, { backgroundColor: getStatusColor(order.status) + '20' }]}
            textStyle={{ color: getStatusColor(order.status), fontWeight: '700', fontSize: 11 }}
            compact
          >
            {getStatusLabel(order.status).toUpperCase()}
          </Chip>
        </View>

        <Divider style={styles.divider} />

        {/* Date Section */}
        <View style={styles.row}>
            <View style={styles.infoItem}>
                <Ionicons name="calendar-outline" size={16} color={theme.colors.textSecondary} style={{marginRight: 4}} />
                <Text style={styles.label}>{t('expectedDate')}: </Text>
                <Text style={[styles.value, isOverdue() && styles.overdueText]}>
                  {order.expected_date ? formatDate(order.expected_date) : '-'}
                </Text>
            </View>

            {isOverdue() && (
              <View style={styles.overdueBadge}>
                <Ionicons name="alert-circle" size={14} color={theme.colors.error} />
                <Text style={styles.overdueTextBadge}>{t('overdue')}</Text>
              </View>
            )}
        </View>

        {/* Price Section */}
        <View style={styles.footer}>
          <View style={styles.priceColumn}>
            <Text style={styles.priceLabel}>{t('totalAmount')}</Text>
            <Text style={styles.priceValue}>₹{formatCurrency(order.total_price)}</Text>
          </View>

          <View style={[styles.priceColumn, { alignItems: 'flex-end' }]}>
            <Text style={styles.priceLabel}>{t('pendingAmount')}</Text>
             <Text style={[
                styles.priceValue,
                order.pending_amount > 0 ? { color: theme.colors.error } : { color: theme.colors.success }
             ]}>
              ₹{formatCurrency(order.pending_amount)}
            </Text>
          </View>
        </View>
      </View>
    </PaperCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: theme.spacing.md,
    marginVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.surface,
    elevation: 3,
  },
  cardInner: {
    padding: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.sm,
  },
  customerName: {
    fontSize: theme.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  mobile: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  statusChip: {
    height: 28,
    alignItems: 'center',
  },
  divider: {
    marginVertical: theme.spacing.sm,
    backgroundColor: theme.colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  value: {
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
    color: theme.colors.text,
  },
  overdueText: {
    color: theme.colors.error,
    fontWeight: 'bold',
  },
  overdueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.errorLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  overdueTextBadge: {
    fontSize: 12,
    color: theme.colors.error,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surfaceLight,
    marginHorizontal: -theme.spacing.md,
    marginBottom: -theme.spacing.md,
    padding: theme.spacing.md,
    borderBottomLeftRadius: theme.borderRadius.lg,
    borderBottomRightRadius: theme.borderRadius.lg,
    marginTop: theme.spacing.xs,
  },
  priceColumn: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    marginBottom: 2,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
});
