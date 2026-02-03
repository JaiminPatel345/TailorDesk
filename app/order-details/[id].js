import React, {useEffect, useState} from 'react';
import {Alert, Modal, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useLocalSearchParams, useRouter} from 'expo-router';
import {useTranslation} from 'react-i18next';
import {orderService, paymentService} from '../../services/database';
import Button from '../../components/Button';
import Input from '../../components/Input';
import theme from '../../constants/theme';
import {format} from 'date-fns';

import {useDispatch} from 'react-redux';
import {updateOrderStatus} from '../../store/slices/ordersSlice';

export default function OrderDetailsScreen() {
  const dispatch = useDispatch();
  const router = useRouter();
  const {id} = useLocalSearchParams();
  const {t} = useTranslation();
  const [order, setOrder] = useState(null);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentNote, setPaymentNote] = useState('');

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    const data = await orderService.getById(parseInt(id));
    setOrder(data);
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      await dispatch(updateOrderStatus({
        id: order.id,
        status: newStatus,
      })).unwrap();
      loadOrder(); // Refresh local data
    } catch (error) {
      Alert.alert(t('error'), error.message);
    }
  };

  const handleFullPayment = async () => {
    const pending = order.total_price - (order.paid_amount || 0);
    if (pending <= 0) return;

    try {
      await paymentService.addPayment(order.customer_id,
          pending,
          'Full Payment',
          order.id,
      );
      
      // Auto-mark as delivered if not already
      if (order.status !== 'delivered') {
         await dispatch(updateOrderStatus({
            id: order.id,
            status: 'delivered',
         })).unwrap();
      }

      loadOrder();
    } catch (error) {
      Alert.alert(t('error'), error.message);
    }
  };

  const handlePayment = async () => {
    const amount = parseFloat(paymentAmount);
    if (!amount || amount <= 0) {
      Alert.alert(t('error'), t('enterValidAmount'));
      return;
    }

    try {
      await paymentService.addPayment(order.customer_id,
          amount,
          paymentNote,
          order.id,
      );
      setPaymentModalVisible(false);
      setPaymentAmount('');
      setPaymentNote('');
      loadOrder();
      Alert.alert(t('success'), t('savedSuccessfully'));
    } catch (error) {
      Alert.alert(t('error'), error.message);
    }
  };

  if (!order) {
    return <View style={styles.loading}><Text>Loading...</Text></View>;
  }

  const pendingAmount = order.total_price - (order.paid_amount || 0);

  return (
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.customerName}>{order.customer_name}</Text>
          <Text style={styles.mobile}>{order.customer_mobile}</Text>
          <View style={[
            styles.statusBadge,
            {backgroundColor: getStatusColor(order.status)},
          ]}>
            <Text style={styles.statusText}>{t(order.status.replace('_',
                '',
            ))}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('items')}</Text>
          {order.items.map((item, index) => (
              <View key={index} style={styles.itemCard}>
                <Text style={styles.itemName}>{item.entity_name}</Text>
                <Text style={styles.itemPrice}>₹{item.price.toFixed(2)}</Text>
                {item.measurements && Object.keys(item.measurements).length >
                    0 && (
                        <View style={styles.measurements}>
                          <Text style={styles.measurementsTitle}>{t(
                              'measurements')}:</Text>
                          {Object.entries(item.measurements).
                              map(([key, value]) => (
                                  <Text key={key}
                                        style={styles.measurementText}>
                                    {key}: {value}
                                  </Text>
                              ))}
                        </View>
                    )}
              </View>
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.infoRow}>
            <Text style={styles.label}>{t('expectedDate')}:</Text>
            <Text style={styles.value}>
              {order.expected_date ? format(new Date(order.expected_date),
                  'dd-MM-yyyy',
              ) : '-'}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>{t('totalAmount')}:</Text>
            <Text
                style={styles.valuePrice}>₹{order.total_price.toFixed(2)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>{t('paidAmount')}:</Text>
            <Text style={styles.valueSuccess}>₹{(order.paid_amount ||
                0).toFixed(2)}</Text>
          </View>
          {pendingAmount > 0 && (
              <View style={styles.infoRow}>
                <Text style={styles.label}>{t('pendingAmount')}:</Text>
                <Text
                    style={styles.valueWarning}>₹{pendingAmount.toFixed(2)}</Text>
              </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('actions')}</Text>

          {order.status === 'new' && (
              <Button
                  title={t('markInProgress')}
                  onPress={() => handleStatusUpdate('in_progress')}
                  style={styles.actionButton}
              />
          )}

          {order.status === 'in_progress' && (
              <Button
                  title={t('markCompleted')}
                  onPress={() => handleStatusUpdate('completed')}
                  style={[styles.actionButton, {backgroundColor: theme.colors.statusCompleted}]}
              />
          )}

          {order.status === 'completed' && (
              <Button
                  title={t('markDelivered')}
                  onPress={() => handleStatusUpdate('delivered')}
                  style={[styles.actionButton, {backgroundColor: theme.colors.statusDelivered}]}
              />
          )}

          {pendingAmount > 0 && (
              <>
                <Button
                    title={t('recordPayment')}
                    onPress={() => setPaymentModalVisible(true)}
                    variant="warning"
                    style={styles.actionButton}
                />
                <Button
                    title={`${t('fullPayment')} (₹${pendingAmount.toFixed(2)})`}
                    onPress={handleFullPayment}
                    variant="primary"
                    style={styles.actionButton}
                />
              </>
          )}
        </View>

        <Modal visible={paymentModalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>{t('recordPayment')}</Text>
              <Input
                  label={t('amount')}
                  value={paymentAmount}
                  onChangeText={setPaymentAmount}
                  keyboardType="numeric"
                  placeholder={`Max: ₹${pendingAmount.toFixed(2)}`}
                  required
              />
              <Input
                  label={t('note')}
                  value={paymentNote}
                  onChangeText={setPaymentNote}
                  multiline
              />
              <View style={styles.modalActions}>
                <Button
                    title={t('cancel')}
                    variant="outline"
                    onPress={() => setPaymentModalVisible(false)}
                />
                <Button title={t('save')} onPress={handlePayment}/>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
  );
}

const getStatusColor = (status) => {
  const colors = {
    new: theme.colors.statusNew,
    in_progress: theme.colors.statusInProgress,
    completed: theme.colors.statusCompleted,
    delivered: theme.colors.statusDelivered,
  };
  return colors[status] || theme.colors.primary;
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: theme.colors.background},
  loading: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  header: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.lg,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  customerName: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    marginBottom: theme.spacing.xs,
  },
  mobile: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
  },
  statusText: {color: '#FFF', fontWeight: theme.fontWeight.bold},
  section: {
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    marginBottom: theme.spacing.md,
  },
  itemCard: {
    backgroundColor: theme.colors.surfaceLight,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
  },
  itemName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    marginBottom: theme.spacing.xs,
  },
  itemPrice: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.bold,
    marginBottom: theme.spacing.sm,
  },
  measurements: {
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  measurementsTitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    marginBottom: theme.spacing.xs,
  },
  measurementText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  label: {fontSize: theme.fontSize.md, color: theme.colors.textSecondary},
  value: {fontSize: theme.fontSize.md, fontWeight: theme.fontWeight.semibold},
  valuePrice: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  valueSuccess: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.success,
  },
  valueWarning: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.error,
  },
  actionButton: {marginBottom: theme.spacing.sm},
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    marginBottom: theme.spacing.lg,
  },
  modalActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },
});