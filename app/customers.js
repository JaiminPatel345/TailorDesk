import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useFocusEffect} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import {formatPrice} from '../utils/formatPrice';
import {
  FAB,
  Portal,
  Modal,
  Card,
  IconButton,
  Chip,
  Divider,
  List,
} from 'react-native-paper';
import {Ionicons} from '@expo/vector-icons';

import {customerService, paymentService} from '../services/database';
import {Button, Input, Searchbar} from '../components/paper';
import theme from '../constants/theme';

export default function CustomersScreen() {
  const {t} = useTranslation();

  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modals
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Form data
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    address: '',
  });

  const [paymentData, setPaymentData] = useState({
    amount: '',
    note: '',
  });

  useFocusEffect(
      useCallback(() => {
        loadCustomers();
      }, [])
  );

  const loadCustomers = async () => {
    try {
      setLoading(true);
      // Add a small delay to ensure database is ready
      await new Promise(resolve => setTimeout(resolve, 100));
      const data = await customerService.getAll();
      setCustomers(data);
      setFilteredCustomers(data);
    } catch (error) {
      console.error('Error loading customers:', error);
      // Retry once after a delay if database not ready
      if (error.message?.includes('Database not initialized')) {
        await new Promise(resolve => setTimeout(resolve, 500));
        try {
          const data = await customerService.getAll();
          setCustomers(data);
          setFilteredCustomers(data);
        } catch (retryError) {
          console.error('Retry failed:', retryError);
          setCustomers([]);
          setFilteredCustomers([]);
        }
      } else {
        setCustomers([]);
        setFilteredCustomers([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadCustomers();
    setRefreshing(false);
  }, []);

  const handleSearch = (text) => {
    setSearchQuery(text);
    if (text.trim() === '') {
      setFilteredCustomers(customers);
    } else {
      const filtered = customers.filter(
          (c) =>
              c.name.toLowerCase().includes(text.toLowerCase()) ||
              c.mobile.includes(text)
      );
      setFilteredCustomers(filtered);
    }
  };

  const openAddModal = () => {
    setEditingCustomer(null);
    setFormData({name: '', mobile: '', address: ''});
    setModalVisible(true);
  };

  const openEditModal = (customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      mobile: customer.mobile,
      address: customer.address || '',
    });
    setModalVisible(true);
  };

  const handleSaveCustomer = async () => {
    if (!formData.name || !formData.mobile) {
      Alert.alert(t('error'), t('fillRequired'));
      return;
    }

    if (formData.mobile.length !== 10) {
      Alert.alert(t('error'), t('invalidMobile'));
      return;
    }

    try {
      // Check if mobile exists (for new customers or editing to different mobile)
      if (!editingCustomer || editingCustomer.mobile !== formData.mobile) {
        const existing = await customerService.getByMobile(formData.mobile);
        if (existing) {
          Alert.alert(t('error'), t('mobileExists'));
          return;
        }
      }

      if (editingCustomer) {
        await customerService.update(
            editingCustomer.id,
            formData.name,
            formData.mobile,
            formData.address
        );
      } else {
        await customerService.create(
            formData.name,
            formData.mobile,
            formData.address
        );
      }

      setModalVisible(false);
      loadCustomers();
    } catch (error) {
      Alert.alert(t('error'), error.message);
    }
  };

  const handleDeleteCustomer = (customer) => {
    Alert.alert(
        t('deleteCustomer'),
        t('confirmDelete'),
        [
          {text: t('cancel'), style: 'cancel'},
          {
            text: t('delete'),
            style: 'destructive',
            onPress: async () => {
              try {
                await customerService.delete(customer.id);
                loadCustomers();
              } catch (error) {
                Alert.alert(t('error'), error.message);
              }
            },
          },
        ]
    );
  };

  const openPaymentModal = (customer) => {
    setSelectedCustomer(customer);
    setPaymentData({amount: '', note: ''});
    setPaymentModalVisible(true);
  };

  const handleRecordPayment = async () => {
    if (!paymentData.amount || parseFloat(paymentData.amount) <= 0) {
      Alert.alert(t('error'), t('enterValidAmount'));
      return;
    }

    try {
      await paymentService.recordCustomerPayment(
          selectedCustomer.id,
          parseFloat(paymentData.amount),
          paymentData.note
      );

      setPaymentModalVisible(false);
      loadCustomers();
      Alert.alert(t('success'), t('savedSuccessfully'));
    } catch (error) {
      Alert.alert(t('error'), error.message);
    }
  };

  const getBalanceColor = (balance) => {
    if (balance > 0) return theme.colors.error;
    if (balance < 0) return theme.colors.success;
    return theme.colors.textSecondary;
  };

  const renderCustomerCard = ({item}) => (
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.cardHeader}>
            <View style={{flex: 1}}>
              <Text style={styles.customerName}>{item.name}</Text>
              <Text style={styles.customerMobile}>{item.mobile}</Text>
              {item.address && (
                  <Text style={styles.customerAddress}>{item.address}</Text>
              )}
            </View>

            <View style={styles.cardActions}>
              <IconButton
                  icon="pencil"
                  size={20}
                  onPress={() => openEditModal(item)}
              />
              <IconButton
                  icon="delete"
                  size={20}
                  iconColor={theme.colors.error}
                  onPress={() => handleDeleteCustomer(item)}
              />
            </View>
          </View>

          <Divider style={{marginVertical: theme.spacing.md}} />

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>{t('customerOrders')}</Text>
              <Text style={styles.statValue}>{item.total_orders || 0}</Text>
            </View>

            <View style={styles.statItem}>
              <Text style={styles.statLabel}>{t('customerBalance')}</Text>
              <Text style={[styles.statValue, {color: getBalanceColor(item.pending_amount || 0)}]}>
                ₹{formatPrice(Math.abs(item.pending_amount || 0))}
              </Text>
            </View>
          </View>

          {item.pending_amount > 0 && (
              <Button
                  title={t('recordPayment')}
                  onPress={() => openPaymentModal(item)}
                  mode="contained"
                  buttonColor={theme.colors.success}
                  icon="currency-inr"
                  style={styles.paymentButton}
              />
          )}
        </Card.Content>
      </Card>
  );

  const renderEmptyState = () => (
      <View style={styles.emptyState}>
        <Ionicons
            name="people-outline"
            size={80}
            color={theme.colors.textLight}
            style={{marginBottom: theme.spacing.lg}}
        />
        <Text style={styles.emptyTitle}>{t('noCustomers')}</Text>
        <Text style={styles.emptyDescription}>{t('addFirstCustomer')}</Text>
        <Button
            title={t('addCustomer')}
            onPress={openAddModal}
            mode="contained"
            style={styles.emptyButton}
            icon="account-plus"
        />
      </View>
  );

  const renderLoadingState = () => (
      <View style={styles.loadingState}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>{t('loading')}</Text>
      </View>
  );

  return (
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t('customers')}</Text>
          <Chip mode="flat" style={styles.countChip}>
            {filteredCustomers.length}
          </Chip>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Searchbar
              placeholder={t('searchCustomer')}
              value={searchQuery}
              onChangeText={handleSearch}
          />
        </View>

        {/* Customer List */}
        {loading ? (
            renderLoadingState()
        ) : (
            <FlatList
                data={filteredCustomers}
                renderItem={renderCustomerCard}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={
                  filteredCustomers.length === 0
                      ? styles.emptyContainer
                      : styles.list
                }
                ListEmptyComponent={renderEmptyState}
                refreshControl={
                  <RefreshControl
                      refreshing={refreshing}
                      onRefresh={onRefresh}
                      colors={[theme.colors.primary]}
                      tintColor={theme.colors.primary}
                  />
                }
            />
        )}

        {/* FAB */}
        <FAB
            icon="plus"
            style={styles.fab}
            onPress={openAddModal}
            label={t('addCustomer')}
            color="#FFFFFF"
        />

        {/* Add/Edit Customer Modal */}
        <Portal>
          <Modal
              visible={modalVisible}
              onDismiss={() => setModalVisible(false)}
              contentContainerStyle={styles.modalContent}
          >
            <Text style={styles.modalTitle}>
              {editingCustomer ? t('editCustomer') : t('addCustomer')}
            </Text>

            <Input
                label={t('customerName')}
                value={formData.name}
                onChangeText={(text) => setFormData({...formData, name: text})}
                required
            />

            <Input
                label={t('mobileNumber')}
                value={formData.mobile}
                onChangeText={(text) => setFormData({...formData, mobile: text})}
                keyboardType="phone-pad"
                maxLength={10}
                required
            />

            <Input
                label={t('address')}
                value={formData.address}
                onChangeText={(text) => setFormData({...formData, address: text})}
                multiline
            />

            <View style={styles.modalActions}>
              <Button
                  title={t('cancel')}
                  onPress={() => setModalVisible(false)}
                  mode="outlined"
                  style={{flex: 1, marginRight: theme.spacing.sm}}
              />
              <Button
                  title={t('save')}
                  onPress={handleSaveCustomer}
                  mode="contained"
                  style={{flex: 1}}
              />
            </View>
          </Modal>
        </Portal>

        {/* Record Payment Modal */}
        <Portal>
          <Modal
              visible={paymentModalVisible}
              onDismiss={() => setPaymentModalVisible(false)}
              contentContainerStyle={styles.modalContent}
          >
            <Text style={styles.modalTitle}>{t('recordPayment')}</Text>

            {selectedCustomer && (
                <Card style={styles.customerInfoCard}>
                  <Card.Content>
                    <Text style={styles.customerInfoName}>{selectedCustomer.name}</Text>
                    <Text style={styles.customerInfoBalance}>
                      {t('pendingAmount')}: ₹{formatPrice(selectedCustomer.pending_amount || 0)}
                    </Text>
                  </Card.Content>
                </Card>
            )}

            <Input
                label={t('amount')}
                value={paymentData.amount}
                onChangeText={(text) =>
                    setPaymentData({...paymentData, amount: text})
                }
                keyboardType="numeric"
                required
            />

            <Input
                label={t('note')}
                value={paymentData.note}
                onChangeText={(text) => setPaymentData({...paymentData, note: text})}
                multiline
            />

            <View style={styles.modalActions}>
              <Button
                  title={t('cancel')}
                  onPress={() => setPaymentModalVisible(false)}
                  mode="outlined"
                  style={{flex: 1, marginRight: theme.spacing.sm}}
              />
              <Button
                  title={t('recordPayment')}
                  onPress={handleRecordPayment}
                  mode="contained"
                  style={{flex: 1}}
              />
            </View>
          </Modal>
        </Portal>
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  headerTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  countChip: {
    backgroundColor: theme.colors.primary + '20',
  },
  searchContainer: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  list: {
    padding: theme.spacing.sm,
    paddingBottom: theme.spacing.xl * 2,
  },
  emptyContainer: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
  },
  emptyTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  emptyDescription: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  emptyButton: {
    paddingHorizontal: theme.spacing.xl,
  },
  loadingState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.xl * 3,
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  card: {
    marginHorizontal: theme.spacing.md,
    marginVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardActions: {
    flexDirection: 'row',
  },
  customerName: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  customerMobile: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  customerAddress: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  statValue: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  paymentButton: {
    marginTop: theme.spacing.sm,
  },
  fab: {
    position: 'absolute',
    margin: theme.spacing.md,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.primary,
    color: theme.colors.white,
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    margin: theme.spacing.lg,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    maxHeight: '80%',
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
  customerInfoCard: {
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surfaceLight,
  },
  customerInfoName: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  customerInfoBalance: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.error,
  },
});
