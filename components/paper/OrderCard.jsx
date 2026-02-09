import React from 'react';
import { Card as PaperCard, Chip } from 'react-native-paper';
import { StyleSheet, View, Text } from 'react-native';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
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
    return expectedDate < today && order.status !== 'delivered' && order.status !== 'completed';
  };

  return (
    <PaperCard style={styles.card} onPress={onPress} mode="elevated">
      <PaperCard.Content>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.customerName}>{order.customer_name}</Text>
            <Text style={styles.mobile}>{order.customer_mobile}</Text>
          </View>
          <Chip
            mode="flat"
            style={[styles.statusChip, { backgroundColor: getStatusColor(order.status) + '20' }]}
            textStyle={{ color: getStatusColor(order.status), fontWeight: '600' }}
          >
            {getStatusLabel(order.status)}
          </Chip>
        </View>

        {order.expected_date && (
          <View style={styles.dateRow}>
            <Text style={styles.dateLabel}>{t('expectedDate')}: </Text>
            <Text style={[styles.dateValue, isOverdue() && styles.overdueText]}>
              {formatDate(order.expected_date)}
            </Text>
            {isOverdue() && (
              <Chip
                mode="flat"
                compact
                style={styles.overdueChip}
                textStyle={styles.overdueChipText}
              >
                {t('overdue')}
              </Chip>
            )}
          </View>
        )}

        <View style={styles.footer}>
          <View style={styles.priceSection}>
            <Text style={styles.totalLabel}>{t('totalAmount')}: </Text>
            <Text style={styles.totalAmount}>
              ₹{(typeof order.total_price === 'number' && !isNaN(order.total_price)) 
                  ? order.total_price.toFixed(2) 
                  : (parseFloat(order.total_price) || 0).toFixed(2)}
            </Text>
          </View>
          {order.pending_amount > 0 && (
            <View style={styles.pendingSection}>
              <Text style={styles.pendingLabel}>{t('pendingAmount')}: </Text>
              <Text style={styles.pendingAmount}>
                ₹{(typeof order.pending_amount === 'number' && !isNaN(order.pending_amount)) 
                    ? order.pending_amount.toFixed(2) 
                    : (parseFloat(order.pending_amount) || 0).toFixed(2)}
              </Text>
            </View>
          )}
        </View>
      </PaperCard.Content>
    </PaperCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: theme.spacing.md,
    marginVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  headerLeft: {
    flex: 1,
  },
  customerName: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  mobile: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  statusChip: {
    marginLeft: theme.spacing.sm,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  dateLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  dateValue: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
  },
  overdueText: {
    color: theme.colors.error,
  },
  overdueChip: {
    marginLeft: theme.spacing.sm,
    backgroundColor: theme.colors.errorLight,
  },
  overdueChipText: {
    color: theme.colors.error,
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.md,
  },
  priceSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  totalAmount: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
  pendingSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pendingLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  pendingAmount: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.error,
  },
});
