import React, {useEffect, useState} from 'react';
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {useRouter} from 'expo-router';
import {useTranslation} from 'react-i18next';
import {
  customerService,
  entityService,
  measurementService,
  orderService,
} from '../../services/database';
import {notificationService} from '../../services/notification';
import Button from '../../components/Button';
import Input from '../../components/Input';
import theme from '../../constants/theme';
import {useDispatch} from 'react-redux';
import {createOrder} from '../../store/slices/ordersSlice';

export default function CreateOrderScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const {t} = useTranslation();

  // Customer selection
  const [customerSearch, setCustomerSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [newCustomerData, setNewCustomerData] = useState({
    name: '',
    mobile: '',
    address: '',
  });

  // Order details
  const [expectedDate, setExpectedDate] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateObject, setDateObject] = useState(new Date());
  const [orderItems, setOrderItems] = useState([]);

  // Entity selection
  const [entities, setEntities] = useState([]);
  const [showEntityModal, setShowEntityModal] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [measurements, setMeasurements] = useState({});
  const [itemPrice, setItemPrice] = useState('');
  const [editingPrice, setEditingPrice] = useState(false);

  useEffect(() => {
    loadEntities();
  }, []);

  useEffect(() => {
    if (customerSearch.length > 0) {
      searchCustomers();
    } else {
      setSearchResults([]);
    }
  }, [customerSearch]);

  const loadEntities = async () => {
    const data = await entityService.getAll();
    setEntities(data);
  };

  const searchCustomers = async () => {
    const results = await customerService.search(customerSearch);
    setSearchResults(results);
  };

  const selectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setCustomerSearch(customer.name);
    setSearchResults([]);
  };

  const handleCreateCustomer = async () => {
    if (!newCustomerData.name || !newCustomerData.mobile) {
      Alert.alert(t('error'), t('fillRequired'));
      return;
    }

    try {
      const existing = await customerService.getByMobile(newCustomerData.mobile);
      if (existing) {
        Alert.alert(t('error'), t('mobileExists'));
        return;
      }

      const id = await customerService.create(newCustomerData.name,
          newCustomerData.mobile,
          newCustomerData.address,
      );
      const customer = await customerService.getById(id);
      setSelectedCustomer(customer);
      setCustomerSearch(customer.name);
      setShowCustomerModal(false);
      setNewCustomerData({name: '', mobile: '', address: ''});
    } catch (error) {
      Alert.alert(t('error'), error.message);
    }
  };

  const openEntitySelection = () => {
    setShowEntityModal(true);
  };

  const selectEntityForItem = async (entity) => {
    setSelectedEntity(entity);
    setItemPrice(entity.default_price?.toString() || '');

    // Check for previous measurements
    if (selectedCustomer) {
      const prevMeasurements = await measurementService.get(selectedCustomer.id,
          entity.id,
      );
      if (prevMeasurements) {
        setMeasurements(prevMeasurements);
      } else {
        // Initialize empty measurements
        const emptyMeasurements = {};
        entity.fields.forEach(field => {
          emptyMeasurements[field.field_name] = '';
        });
        setMeasurements(emptyMeasurements);
      }
    }
  };

  const addItemToOrder = () => {
    if (!selectedEntity) return;
    if (!itemPrice || parseFloat(itemPrice) <= 0) {
      Alert.alert(t('error'), t('enterValidAmount'));
      return;
    }

    const newItem = {
      entityId: selectedEntity.id,
      entityName: selectedEntity.name,
      price: parseFloat(itemPrice),
      measurements: {...measurements},
    };

    setOrderItems([...orderItems, newItem]);

    // Save measurements for this customer
    if (selectedCustomer) {
      measurementService.save(selectedCustomer.id,
          selectedEntity.id,
          measurements,
      );
    }

    // Reset
    setSelectedEntity(null);
    setMeasurements({});
    setItemPrice('');
    setShowEntityModal(false);
  };

  const removeItem = (index) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    return orderItems.reduce((sum, item) => sum + item.price, 0);
  };

  const handleCreateOrder = async () => {
    if (!selectedCustomer) {
      Alert.alert(t('error'), t('selectCustomer'));
      return;
    }

    if (orderItems.length === 0) {
      Alert.alert(t('error'), t('selectAtLeastOne'));
      return;
    }

    try {
      const totalPrice = calculateTotal();
      
      // Format date for database (YYYY-MM-DD)
      let dbDate = null;
      if (expectedDate && dateObject) {
        const day = String(dateObject.getDate()).padStart(2, '0');
        const month = String(dateObject.getMonth() + 1).padStart(2, '0');
        const year = dateObject.getFullYear();
        dbDate = `${year}-${month}-${day}`;
      }

      const result = await dispatch(createOrder({
        customerId: selectedCustomer.id,
        totalPrice,
        expectedDate: dbDate,
        items: orderItems,
      })).unwrap();
      
      const orderId = result.id;

      // Schedule notifications
      if (expectedDate) {
        const itemNames = orderItems.map(i => i.entityName).join(', ');
        await notificationService.scheduleOrderReminder(orderId,
            selectedCustomer.name,
            dateObject, // Use actual Date object
            itemNames,
        );
        await notificationService.scheduleDayOfReminder(orderId,
            selectedCustomer.name,
            dateObject, // Use actual Date object
            itemNames,
        );
      }

      Alert.alert(t('success'), t('savedSuccessfully'), [
        {text: t('close'), onPress: () => router.back()},
      ]);
    } catch (error) {
      Alert.alert(t('error'), error.message);
    }
  };

  return (
      <ScrollView style={styles.container}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('selectCustomer')}</Text>
          <TextInput
              style={styles.searchInput}
              placeholder={t('searchCustomer')}
              value={customerSearch}
              onChangeText={setCustomerSearch}
          />

          {searchResults.length > 0 && (
              <View style={styles.searchResults}>
                {searchResults.map(customer => (
                    <TouchableOpacity
                        key={customer.id}
                        style={styles.searchResult}
                        onPress={() => selectCustomer(customer)}
                    >
                      <Text style={styles.resultName}>{customer.name}</Text>
                      <Text style={styles.resultMobile}>{customer.mobile}</Text>
                    </TouchableOpacity>
                ))}
              </View>
          )}

          {!selectedCustomer && searchResults.length === 0 &&
              customerSearch.length > 0 && (
                  <Button
                      title={t('createNewCustomer')}
                      variant="outline"
                      onPress={() => {
                        setNewCustomerData({
                          ...newCustomerData,
                          name: customerSearch,
                        });
                        setShowCustomerModal(true);
                      }}
                  />
              )}

          {selectedCustomer && (
              <View style={styles.selectedCustomer}>
                <Text style={styles.customerName}>{selectedCustomer.name}</Text>
                <Text
                    style={styles.customerMobile}>{selectedCustomer.mobile}</Text>
              </View>
          )}
        </View>

        <View style={styles.section}>
          <TouchableOpacity onPress={() => setShowDatePicker(true)}>
            <View pointerEvents="none">
              <Input
                  label={t('expectedDate')}
                  value={expectedDate}
                  placeholder="DD-MM-YYYY"
                  editable={false}
              />
            </View>
          </TouchableOpacity>
          {showDatePicker && (
              <DateTimePicker
                  value={dateObject}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(event, selectedDate) => {
                    if (event.type === 'set') {
                      const currentDate = selectedDate || dateObject;
                      setShowDatePicker(Platform.OS === 'ios');
                      setDateObject(currentDate);

                      // Format DD-MM-YYYY
                      const day = String(currentDate.getDate()).padStart(2, '0');
                      const month = String(currentDate.getMonth() + 1).padStart(2, '0');
                      const year = currentDate.getFullYear();
                      setExpectedDate(`${day}-${month}-${year}`);
                    } else {
                      setShowDatePicker(false);
                    }
                  }}
                  minimumDate={new Date()}
              />
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('items')}</Text>
          {orderItems.map((item, index) => (
              <View key={index} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemName}>{item.entityName}</Text>
                  <Text style={styles.itemPrice}>₹{item.price.toFixed(2)}</Text>
                </View>
                <TouchableOpacity onPress={() => removeItem(index)}>
                  <Text style={styles.removeButton}>{t('delete')}</Text>
                </TouchableOpacity>
              </View>
          ))}

          <Button
              title={t('addItems')}
              variant="outline"
              onPress={openEntitySelection}
          />

          {orderItems.length > 0 && (
              <View style={styles.totalCard}>
                <Text style={styles.totalLabel}>{t('totalAmount')}</Text>
                <Text style={styles.totalValue}>₹{calculateTotal().
                    toFixed(2)}</Text>
              </View>
          )}
        </View>

        <View style={styles.actions}>
          <Button title={t('cancel')} variant="outline"
                  onPress={() => router.back()}/>
          <Button title={t('create')} onPress={handleCreateOrder}/>
        </View>

        {/* New Customer Modal */}
        <Modal visible={showCustomerModal} animationType="slide">
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{t('createNewCustomer')}</Text>
            <Input
                label={t('customerName')}
                value={newCustomerData.name}
                onChangeText={text => setNewCustomerData(prev => ({
                  ...prev,
                  name: text,
                }))}
                required
            />
            <Input
                label={t('mobileNumber')}
                value={newCustomerData.mobile}
                onChangeText={text => setNewCustomerData(prev => ({
                  ...prev,
                  mobile: text,
                }))}
                keyboardType="phone-pad"
                required
            />
            <Input
                label={t('address')}
                value={newCustomerData.address}
                onChangeText={text => setNewCustomerData(prev => ({
                  ...prev,
                  address: text,
                }))}
                multiline
            />
            <View style={styles.modalActions}>
              <Button title={t('cancel')} variant="outline"
                      onPress={() => setShowCustomerModal(false)}/>
              <Button title={t('save')} onPress={handleCreateCustomer}/>
            </View>
          </View>
        </Modal>

        {/* Entity Selection Modal */}
        <Modal visible={showEntityModal} animationType="slide">
          <ScrollView style={styles.modal}>
            <Text style={styles.modalTitle}>{selectedEntity ? t(
                'enterMeasurements') : t('selectEntity')}</Text>

            {!selectedEntity ? (
                <>
                  {entities.map(entity => (
                      <TouchableOpacity
                          key={entity.id}
                          style={styles.entityCard}
                          onPress={() => selectEntityForItem(entity)}
                      >
                        <Text style={styles.entityName}>{entity.name}</Text>
                        {entity.default_price && <Text
                            style={styles.entityPrice}>₹{entity.default_price}</Text>}
                      </TouchableOpacity>
                  ))}
                  
                  <View style={styles.modalActions}>
                    <Button 
                      title={t('close')} 
                      variant="outline"
                      onPress={() => setShowEntityModal(false)}
                    />
                  </View>
                </>
            ) : (
                <View>
                  <View style={styles.priceSection}>
                    <Text style={styles.label}>{t('price')}</Text>
                    {!editingPrice ? (
                        <View style={styles.priceDisplay}>
                          <Text style={styles.priceText}>₹{itemPrice}</Text>
                          <Button title={t('editPrice')} size="sm"
                                  variant="outline"
                                  onPress={() => setEditingPrice(true)}/>
                        </View>
                    ) : (
                        <View style={styles.priceEdit}>
                          <Input
                              value={itemPrice}
                              onChangeText={setItemPrice}
                              keyboardType="numeric"
                          />
                          <Button title={t('updatePrice')} size="sm"
                                  onPress={() => setEditingPrice(false)}/>
                        </View>
                    )}
                  </View>

                  {selectedEntity.fields.map(field => (
                      <View key={field.id} style={styles.measurementField}>
                        {field.field_type === 'dropdown' ? (
                            <View>
                              <Text
                                  style={styles.label}>{field.field_name}</Text>
                              {field.field_options?.split(',').map(option => (
                                  <TouchableOpacity
                                      key={option}
                                      style={[
                                        styles.dropdownOption,
                                        measurements[field.field_name] ===
                                        option.trim() &&
                                        styles.dropdownOptionActive,
                                      ]}
                                      onPress={() => setMeasurements(prev => ({
                                        ...prev,
                                        [field.field_name]: option.trim(),
                                      }))}
                                  >
                                    <Text>{option.trim()}</Text>
                                  </TouchableOpacity>
                              ))}
                            </View>
                        ) : (
                            <Input
                                label={field.field_name}
                                value={measurements[field.field_name] || ''}
                                onChangeText={text => setMeasurements(prev => ({
                                  ...prev,
                                  [field.field_name]: text,
                                }))}
                                keyboardType={field.field_type === 'number'
                                    ? 'numeric'
                                    : 'default'}
                            />
                        )}
                      </View>
                  ))}

                  <View style={styles.modalActions}>
                    <Button title={t('cancel')} variant="outline"
                            onPress={() => {
                              setSelectedEntity(null);
                              setShowEntityModal(false);
                            }}/>
                    <Button title={t('addItems')} onPress={addItemToOrder}/>
                  </View>
                </View>
            )}
          </ScrollView>
        </Modal>
      </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: theme.colors.background},
  section: {padding: theme.spacing.md, marginBottom: theme.spacing.md},
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    marginBottom: theme.spacing.md,
  },
  searchInput: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    fontSize: theme.fontSize.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  searchResults: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.sm, ...theme.shadows.md,
  },
  searchResult: {
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  resultName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  resultMobile: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  selectedCustomer: {
    backgroundColor: theme.colors.surfaceLight,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.md,
  },
  customerName: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
  },
  customerMobile: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  itemCard: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm, ...theme.shadows.sm,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  itemName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  itemPrice: {
    fontSize: theme.fontSize.md,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.bold,
  },
  removeButton: {
    color: theme.colors.error,
    fontWeight: theme.fontWeight.semibold,
  },
  totalCard: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.md,
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: theme.fontSize.md,
    color: '#FFF',
    marginBottom: theme.spacing.sm,
  },
  totalValue: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.bold,
    color: '#FFF',
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    padding: theme.spacing.md,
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
    marginVertical: theme.spacing.xl,
  },
  entityCard: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between', ...theme.shadows.sm,
  },
  entityName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  entityPrice: {
    fontSize: theme.fontSize.md,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.bold,
  },
  priceSection: {marginBottom: theme.spacing.lg},
  label: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    marginBottom: theme.spacing.sm,
  },
  priceDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  priceText: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
  priceEdit: {gap: theme.spacing.md},
  measurementField: {marginBottom: theme.spacing.md},
  dropdownOption: {
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.xs,
  },
  dropdownOptionActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
});