import React, {useEffect, useState} from 'react';
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {customerService, paymentService} from '../services/database';
import Button from '../components/Button';
import {Ionicons} from '@expo/vector-icons';
import Input from '../components/Input';
import theme from '../constants/theme';

export default function CustomersScreen() {
  const {t} = useTranslation();
  const [customers, setCustomers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formData, setFormData] = useState({name: '', mobile: '', address: ''});
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    const data = await customerService.getAll();
    setCustomers(data);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.mobile) {
      Alert.alert(t('error'), t('fillRequired'));
      return;
    }

    try {
      if (editingCustomer) {
        await customerService.update(editingCustomer.id,
            formData.name,
            formData.mobile,
            formData.address,
        );
      } else {
        await customerService.create(formData.name,
            formData.mobile,
            formData.address,
        );
      }
      setModalVisible(false);
      setFormData({name: '', mobile: '', address: ''});
      setEditingCustomer(null);
      loadCustomers();
    } catch (error) {
      Alert.alert(t('error'), error.message);
    }
  };

  const handleDelete = (customer) => {
    Alert.alert(
        t('deleteCustomer'),
        t('confirmDelete'),
        [
          {text: t('no'), style: 'cancel'},
          {
            text: t('yes'),
            style: 'destructive',
            onPress: async () => {
              await customerService.delete(customer.id);
              loadCustomers();
            },
          },
        ],
    );
  };

  const handleRecordPayment = async () => {
    const amount = parseFloat(paymentAmount);
    if (!amount || amount <= 0) {
      Alert.alert(t('error'), t('enterValidAmount'));
      return;
    }

    try {
      await paymentService.addPayment(
          selectedCustomer.id,
          amount,
          'Payment from customer list',
          null // null orderId means distribute across pending orders
      );
      setPaymentModalVisible(false);
      setPaymentAmount('');
      setSelectedCustomer(null);
      loadCustomers();
    } catch (error) {
      Alert.alert(t('error'), error.message);
    }
  };

  const handleClearBalance = async (customer) => {
    if (customer.pending_amount <= 0) return;

    try {
      await paymentService.addPayment(
          customer.id,
          customer.pending_amount,
          'Balance cleared',
          null
      );
      loadCustomers();
    } catch (error) {
      Alert.alert(t('error'), error.message);
    }
  };

  const filteredCustomers = customers.filter(c =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.mobile.includes(searchQuery),
  );

  return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TextInput
              style={styles.searchInput}
              placeholder={t('search')}
              value={searchQuery}
              onChangeText={setSearchQuery}
          />
          <Button
              title={t('addCustomer')}
              onPress={() => {
                setEditingCustomer(null);
                setFormData({name: '', mobile: '', address: ''});
                setModalVisible(true);
              }}
          />
        </View>

        <FlatList
            data={filteredCustomers}
            keyExtractor={item => item.id.toString()}
            renderItem={({item}) => (
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View>
                      <Text style={styles.name}>{item.name}</Text>
                      <Text style={styles.mobile}>{item.mobile}</Text>
                      {item.address &&
                          <Text style={styles.address}>{item.address}</Text>}
                    </View>
                    {item.pending_amount > 0 && (
                        <Text style={{
                          color: theme.colors.error,
                          fontWeight: theme.fontWeight.bold,
                        }}>
                          ₹{item.pending_amount.toFixed(2)}
                        </Text>
                    )}
                  </View>
                  <View style={styles.cardActions}>
                    {item.pending_amount > 0 && (
                        <TouchableOpacity 
                            onPress={() => {
                              setSelectedCustomer(item);
                              setPaymentModalVisible(true);
                            }}
                            style={styles.actionBtn}
                        >
                          <Ionicons name="cash-outline" size={20} color={theme.colors.success} />
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity onPress={() => {
                      setEditingCustomer(item);
                      setFormData({
                        name: item.name,
                        mobile: item.mobile,
                        address: item.address || '',
                      });
                      setModalVisible(true);
                    }} style={styles.actionBtn}>
                      <Ionicons name="create-outline" size={20} color={theme.colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDelete(item)} style={styles.actionBtn}>
                      <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
                    </TouchableOpacity>
                  </View>
                </View>
            )}
        />

        <Modal visible={modalVisible} animationType="slide">
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>
              {editingCustomer ? t('editCustomer') : t('addCustomer')}
            </Text>
            <Input
                label={t('customerName')}
                value={formData.name}
                onChangeText={text => setFormData(prev => ({
                  ...prev,
                  name: text,
                }))}
                required
            />
            <Input
                label={t('mobileNumber')}
                value={formData.mobile}
                onChangeText={text => setFormData(prev => ({
                  ...prev,
                  mobile: text,
                }))}
                keyboardType="phone-pad"
                required
            />
            <Input
                label={t('address')}
                value={formData.address}
                onChangeText={text => setFormData(prev => ({
                  ...prev,
                  address: text,
                }))}
                multiline
            />
            <View style={styles.modalActions}>
              <Button title={t('cancel')} onPress={() => setModalVisible(false)}
                      variant="outline"/>
              <Button title={t('save')} onPress={handleSave}/>
            </View>
          </View>
        </Modal>

        {/* Payment Modal */}
        <Modal visible={paymentModalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.paymentModal}>
              <Text style={styles.modalTitle}>{t('recordPayment')}</Text>
              {selectedCustomer && (
                  <>
                    <Text style={styles.customerInfo}>
                      {selectedCustomer.name} - {selectedCustomer.mobile}
                    </Text>
                    <Text style={styles.pendingInfo}>
                      {t('pendingAmount')}: ₹{selectedCustomer.pending_amount.toFixed(2)}
                    </Text>
                  </>
              )}
              <Input
                  label={t('amount')}
                  value={paymentAmount}
                  onChangeText={setPaymentAmount}
                  keyboardType="numeric"
                  placeholder="0.00"
              />
              
              {selectedCustomer && (
                <View style={styles.calcRow}>
                  <Text style={styles.calcTextRed}>
                    ₹{selectedCustomer.pending_amount.toFixed(2)}
                  </Text>
                  <Text style={styles.calcText}> - </Text>
                  <Text style={styles.calcText}>
                    ₹{(parseFloat(paymentAmount) || 0).toFixed(2)}
                  </Text>
                  <Text style={styles.calcText}> = </Text>
                  <Text style={[
                    styles.calcText,
                    {
                      color: (selectedCustomer.pending_amount - (parseFloat(paymentAmount) || 0)) <= 0.01 
                        ? theme.colors.success 
                        : theme.colors.error,
                      fontWeight: 'bold'
                    }
                  ]}>
                    ₹{(selectedCustomer.pending_amount - (parseFloat(paymentAmount) || 0)).toFixed(2)}
                  </Text>
                </View>
              )}
              <View style={styles.modalActions}>
                <Button 
                    title={t('cancel')} 
                    variant="outline"
                    onPress={() => {
                      setPaymentModalVisible(false);
                      setPaymentAmount('');
                      setSelectedCustomer(null);
                    }}
                />
                {selectedCustomer && selectedCustomer.pending_amount > 0 && (
                    <Button 
                        title={t('clearBalance')}
                        variant="warning"
                        onPress={() => {
                          handleClearBalance(selectedCustomer);
                          setPaymentModalVisible(false);
                          setPaymentAmount('');
                          setSelectedCustomer(null);
                        }}
                    />
                )}
                <Button title={t('save')} onPress={handleRecordPayment}/>
              </View>
            </View>
          </View>
        </Modal>
      </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: theme.colors.background},
  header: {padding: theme.spacing.md, backgroundColor: theme.colors.surface},
  searchInput: {
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
    fontSize: theme.fontSize.md,
  },
  card: {
    backgroundColor: theme.colors.surface,
    margin: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg, ...theme.shadows.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  name: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  mobile: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  address: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
    marginTop: theme.spacing.xs,
  },
  pendingBadge: {
    backgroundColor: theme.colors.warningLight,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
  pendingText: {color: theme.colors.warning, fontWeight: theme.fontWeight.bold},
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.md,
    gap: theme.spacing.md,
  },
  actionText: {
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.semibold,
  },
  deleteText: {color: theme.colors.error},
  actionBtn: {
    padding: theme.spacing.xs,
  },
  modal: {
    flex: 1,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.background,
  },
  modalTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    marginBottom: theme.spacing.lg,
  },
  modalActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paymentModal: {
    backgroundColor: theme.colors.surface,
    width: '90%',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
  },
  customerInfo: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    marginBottom: theme.spacing.sm,
    color: theme.colors.text,
  },
  pendingInfo: {
    fontSize: theme.fontSize.md,
    color: theme.colors.error,
    fontWeight: theme.fontWeight.bold,
    marginBottom: theme.spacing.md,
  },
  calcRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surfaceLight,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
  },
  calcText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.text,
  },
  calcTextRed: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.error,
    fontWeight: theme.fontWeight.bold,
  },
});
