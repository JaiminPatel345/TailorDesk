import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {useLocalSearchParams, useRouter} from 'expo-router';
import {useTranslation} from 'react-i18next';
import {formatPrice} from '../../utils/formatPrice';
import {Portal, Modal, IconButton, Divider, Chip} from 'react-native-paper';
import {format} from 'date-fns';

import {orderService, paymentService} from '../../services/database';
import {Button, Input} from '../../components/paper';
import theme from '../../constants/theme';
import {useDispatch} from 'react-redux';
import {updateOrderStatus} from '../../store/slices/ordersSlice';

export default function OrderDetailsScreen() {
  const dispatch = useDispatch();
  const router = useRouter();
  const {id} = useLocalSearchParams();
  const {t} = useTranslation();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentNote, setPaymentNote] = useState('');

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    setLoading(true);
    const data = await orderService.getById(parseInt(id));
    setOrder(data);
    setLoading(false);
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      await dispatch(updateOrderStatus({
        id: order.id,
        status: newStatus,
      })).unwrap();
      loadOrder();
    } catch (error) {
      Alert.alert(t('error'), error.message);
    }
  };

  const openPaymentModal = () => {
    const pending = order.total_price - (order.paid_amount || 0);
    setPaymentAmount(formatPrice(pending)); // Auto-fill with pending amount
    setPaymentNote('');
    setPaymentModalVisible(true);
  };

  const handlePayment = async () => {
    // Dismiss keyboard first
    Keyboard.dismiss();
    
    // Small delay to ensure keyboard is dismissed before processing
    setTimeout(async () => {
      const amount = parseFloat(paymentAmount);
      const pending = order.total_price - (order.paid_amount || 0);
      
      if (!amount || amount <= 0) {
        Alert.alert(t('error'), t('enterValidAmount'));
        return;
      }

      if (amount > pending) {
        Alert.alert(t('error'), `${t('amount')} cannot exceed pending amount (₹${formatPrice(pending)})`);
        return;
      }

      try {
        await paymentService.addPayment(
            order.customer_id,
            amount,
            paymentNote || 'Payment',
            order.id
        );

        // Auto-mark as delivered if full payment
        if (amount === pending && order.status !== 'delivered') {
          await dispatch(updateOrderStatus({
            id: order.id,
            status: 'delivered',
          })).unwrap();
        }

        setPaymentModalVisible(false);
        setPaymentAmount('');
        setPaymentNote('');
        loadOrder();
        Alert.alert(t('success'), t('savedSuccessfully'));
      } catch (error) {
        Alert.alert(t('error'), error.message);
      }
    }, 100);
  };

  const handleWhatsAppShare = () => {
    if (!order) return;

    const items = order.items.map(item => item.entity_name).join(', ');
    const total = formatPrice(order.total_price);
    const pending = formatPrice(order.total_price - (order.paid_amount || 0));

    let message = `Hello ${order.customer_name}, your order for ${items} is ready. Total amount: ₹${total}.`;
    if ((order.total_price - (order.paid_amount || 0)) > 0) {
        message += ` Pending amount: ₹${pending}.`;
    }
    message += ` Please collect it.`;

    const url = `whatsapp://send?phone=91${order.customer_mobile}&text=${encodeURIComponent(message)}`;

    Linking.openURL(url).catch(() => {
      Alert.alert(t('error'), t('whatsappNotInstalled'));
    });
  };

  if (loading) {
    return (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>{t('loading')}</Text>
        </View>
    );
  }

  if (!order) {
    return (
        <View style={styles.loading}>
          <Text>{t('orderNotFound')}</Text>
        </View>
    );
  }

  const pendingAmount = order.total_price - (order.paid_amount || 0);
  
  // Check if there are any actions available
  const hasActions = 
    order.status === 'new' ||
    order.status === 'in_progress' ||
    order.status === 'completed' ||
    pendingAmount > 0;

  return (
      <View style={styles.container}>
        <ScrollView style={styles.scrollView}>
          {/* Customer Info */}
          <View style={styles.customerSection}>
            <Text style={styles.customerName}>{order.customer_name}</Text>
            <Text style={styles.mobile}>{order.customer_mobile}</Text>
            <Chip
                mode="flat"
                style={[styles.statusChip, {backgroundColor: getStatusColor(order.status)}]}
                textStyle={styles.statusText}
            >
              {t(order.status.replace('_', ''))}
            </Chip>
          </View>

          {/* Items Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('items')}</Text>
            {order.items.map((item, index) => (
                <View key={index} style={styles.itemCard}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemName}>{item.entity_name}</Text>
                    <Text style={styles.itemPrice}>₹{formatPrice(item.price)}</Text>
                  </View>
                  {item.measurements && Object.keys(item.measurements).length > 0 && (
                      <View style={styles.measurements}>
                        <Text style={styles.measurementsTitle}>{t('measurements')}:</Text>
                        {Object.entries(item.measurements).map(([key, value]) => (
                            <Text key={key} style={styles.measurementText}>
                              • {key}: {value}
                            </Text>
                        ))}
                      </View>
                  )}
                </View>
            ))}
          </View>

          {/* Order Info Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('orderInformation')}</Text>
            
            <View style={styles.infoRow}>
              <Text style={styles.label}>{t('expectedDate')}:</Text>
              <Text style={styles.value}>
                {order.expected_date
                    ? format(new Date(order.expected_date), 'dd MMM yyyy')
                    : '-'}
              </Text>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.label}>{t('totalAmount')}:</Text>
              <Text style={styles.valuePrice}>₹{formatPrice(order.total_price)}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>{t('paidAmount')}:</Text>
              <Text style={styles.valueSuccess}>
                ₹{formatPrice(order.paid_amount || 0)}
              </Text>
            </View>

            {pendingAmount > 0 && (
                <View style={styles.infoRow}>
                  <Text style={styles.label}>{t('pendingAmount')}:</Text>
                  <Text style={styles.valueWarning}>₹{formatPrice(pendingAmount)}</Text>
                </View>
            )}
          </View>

          {/* Actions Section - Only show if there are actions */}
          {hasActions && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('actions')}</Text>

                {order.status === 'new' && (
                    <Button
                        title={t('markInProgress')}
                        onPress={() => handleStatusUpdate('in_progress')}
                        mode="contained"
                        buttonColor={theme.colors.statusInProgress}
                        style={styles.actionButton}
                    />
                )}

                {order.status === 'in_progress' && (
                    <Button
                        title={t('markCompleted')}
                        onPress={() => handleStatusUpdate('completed')}
                        mode="contained"
                        buttonColor="#8B5CF6"
                        style={styles.actionButton}
                    />
                )}

                {order.status === 'completed' && (
                    <Button
                        title={t('markDelivered')}
                        onPress={() => handleStatusUpdate('delivered')}
                        mode="contained"
                        buttonColor={theme.colors.statusDelivered}
                        style={styles.actionButton}
                    />
                )}

                {pendingAmount > 0 && (
                    <Button
                        title={`${t('recordPayment')} (₹${formatPrice(pendingAmount)})`}
                        onPress={openPaymentModal}
                        mode="contained"
                        buttonColor={theme.colors.success}
                        icon="currency-inr"
                        style={styles.actionButton}
                    />
                )}

                {(order.status === 'completed' || order.status === 'delivered') && (
                    <Button
                        title={t('shareOnWhatsApp')}
                        onPress={handleWhatsAppShare}
                        mode="contained"
                        buttonColor="#25D366"
                        icon="whatsapp"
                        style={styles.actionButton}
                    />
                )}
              </View>
          )}

          <View style={{height: theme.spacing.xl}} />
        </ScrollView>

        {/* Payment Modal */}
        <Portal>
          <Modal
              visible={paymentModalVisible}
              onDismiss={() => setPaymentModalVisible(false)}
              contentContainerStyle={styles.modalContent}
          >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <View>
                <Text style={styles.modalTitle}>{t('recordPayment')}</Text>

                <Input
                    label={t('amount')}
                    value={paymentAmount}
                    onChangeText={setPaymentAmount}
                    keyboardType="numeric"
                    placeholder={`Max: ₹${formatPrice(pendingAmount)}`}
                    required
                />

                <Input
                    label={t('note')}
                    value={paymentNote}
                    onChangeText={setPaymentNote}
                    multiline
                    placeholder={t('optionalNote')}
                />

                <View style={styles.modalActions}>
                  <Button
                      title={t('cancel')}
                      onPress={() => {
                        Keyboard.dismiss();
                        setPaymentModalVisible(false);
                      }}
                      mode="outlined"
                      style={{flex: 1, marginRight: theme.spacing.sm}}
                  />
                  <Button
                      title={t('save')}
                      onPress={handlePayment}
                      mode="contained"
                      style={{flex: 1}}
                  />
                </View>
              </View>
            </TouchableWithoutFeedback>
          </Modal>
        </Portal>
      </View>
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
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  customerSection: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.lg,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  customerName: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  mobile: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  statusChip: {
    marginTop: theme.spacing.sm,
  },
  statusText: {
    color: '#FFF',
    fontWeight: theme.fontWeight.bold,
  },
  section: {
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  itemCard: {
    backgroundColor: theme.colors.surfaceLight,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  itemName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    flex: 1,
  },
  itemPrice: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.bold,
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
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  measurementText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  divider: {
    marginVertical: theme.spacing.md,
  },
  label: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  value: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
  },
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
  actionButton: {
    marginBottom: theme.spacing.sm,
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    margin: theme.spacing.lg,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: theme.spacing.md,
  },
});