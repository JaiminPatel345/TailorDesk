import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {format, isPast, isToday, isTomorrow} from 'date-fns';
import theme from '../constants/theme';
import {useTranslation} from 'react-i18next';

export default function OrderCard({order, onPress}) {
  const {t} = useTranslation();

  const getStatusColor = () => {
    switch (order.status) {
      case 'new':
        return theme.colors.statusNew;
      case 'in_progress':
        return theme.colors.statusInProgress;
      case 'completed':
        return theme.colors.statusCompleted;
      case 'delivered':
        return theme.colors.statusDelivered;
      default:
        return theme.colors.primary;
    }
  };

  const getStatusText = () => {
    switch (order.status) {
      case 'new':
        return t('new');
      case 'in_progress':
        return t('inProgress');
      case 'completed':
        return t('completed');
      case 'delivered':
        return t('delivered');
      default:
        return order.status;
    }
  };

  const getDateStyle = () => {
    if (!order.expected_date) return null;

    const expectedDate = new Date(order.expected_date);

    if (order.status === 'delivered') {
      return styles.dateDelivered;
    }

    if (isToday(expectedDate)) {
      return styles.dateToday;
    }

    if (isPast(expectedDate) && order.status !== 'completed' && order.status !==
        'delivered') {
      return styles.dateOverdue;
    }

    if (isTomorrow(expectedDate)) {
      return styles.dateTomorrow;
    }

    return styles.dateNormal;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return format(date, 'dd-MM-yyyy');
  };

  const getItemsText = () => {
    if (!order.items || order.items.length === 0) return '';
    return order.items.map(item => item.entity_name).join(', ');
  };

  return (
      <TouchableOpacity
          style={styles.card}
          onPress={onPress}
          activeOpacity={0.7}
      >
        <View style={styles.header}>
          <View style={styles.customerInfo}>
            <Text style={styles.customerName}>{order.customer_name}</Text>
            <Text style={styles.mobile}>{order.customer_mobile}</Text>
          </View>

          <View style={[
            styles.statusBadge,
            {backgroundColor: `${getStatusColor()}20`},
          ]}>
            <Text style={[styles.statusText, {color: getStatusColor()}]}>
              {getStatusText()}
            </Text>
          </View>
        </View>

        {order.items && order.items.length > 0 && (
            <Text style={styles.items} numberOfLines={1}>
              {getItemsText()}
            </Text>
        )}

        <View style={styles.footer}>
          <View style={styles.dateContainer}>
            <Text style={styles.label}>{t('expectedDate')}:</Text>
            <View style={[styles.dateBadge, getDateStyle()]}>
              <Text style={[styles.dateText, getDateStyle()]}>
                {formatDate(order.expected_date)}
              </Text>
            </View>
          </View>

          <View style={styles.amountContainer}>
            <View style={styles.amountRow}>
              <Text style={styles.amountLabel}>{t('totalAmount')}:</Text>
              <Text
                  style={styles.amountValue}>₹{order.total_price?.toFixed(2) ||
                  '0.00'}</Text>
            </View>

            {order.pending_amount > 0 && (
                <Text style={{
                  color: theme.colors.error,
                  fontWeight: theme.fontWeight.bold,
                  fontSize: theme.fontSize.sm,
                }}>
                  ₹{formatPrice(order.pending_amount)} {t('pendingAmount')}
                </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  mobile: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    marginLeft: theme.spacing.sm,
  },
  statusText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
  },
  items: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
    fontStyle: 'italic',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.md,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  label: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginRight: theme.spacing.sm,
  },
  dateBadge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  dateText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
  },
  dateNormal: {
    backgroundColor: theme.colors.surfaceLight,
    color: theme.colors.text,
  },
  dateToday: {
    backgroundColor: `${theme.colors.error}20`,
    color: theme.colors.error,
  },
  dateOverdue: {
    backgroundColor: `${theme.colors.error}30`,
    color: theme.colors.error,
    fontWeight: theme.fontWeight.bold,
  },
  dateTomorrow: {
    backgroundColor: `${theme.colors.warning}20`,
    color: theme.colors.warning,
  },
  dateDelivered: {
    backgroundColor: `${theme.colors.success}20`,
    color: theme.colors.success,
  },
  amountContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginRight: theme.spacing.sm,
  },
  amountValue: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  pendingBadge: {
    backgroundColor: `${theme.colors.warning}20`,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  pendingText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.warning,
    fontWeight: theme.fontWeight.semibold,
  },
});