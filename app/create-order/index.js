import React, {useEffect, useState} from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {useRouter} from 'expo-router';
import {useTranslation} from 'react-i18next';
import {formatPrice} from '../../utils/formatPrice';
import {
  Portal,
  Modal,
  Card,
  List,
  Chip,
  IconButton,
  Divider,
  ProgressBar,
} from 'react-native-paper';
import {format} from 'date-fns';
import {
  customerService,
  entityService,
  measurementService,
  orderService,
} from '../../services/database';
import {notificationService} from '../../services/notification';
import {Button, Input, Searchbar} from '../../components/paper';
import theme from '../../constants/theme';
import {useDispatch} from 'react-redux';
import {createOrder} from '../../store/slices/ordersSlice';

export default function CreateOrderScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const {t} = useTranslation();

  // Multi-step state
  const [currentStep, setCurrentStep] = useState(1); // 1: Customer, 2: Items, 3: Review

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
  
  // Time selection
  const [timeMode, setTimeMode] = useState(''); // 'approx' or 'specific' or ''
  const [approxTime, setApproxTime] = useState(''); // 'morning', 'afternoon', 'evening', 'night'
  const [specificTime, setSpecificTime] = useState('');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [timeObject, setTimeObject] = useState(new Date());
  const [orderItems, setOrderItems] = useState([]);

  // Entity/Item selection
  const [entities, setEntities] = useState([]);
  const [showEntityModal, setShowEntityModal] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [measurements, setMeasurements] = useState({});
  const [itemPrice, setItemPrice] = useState('');
  const [showMeasurementModal, setShowMeasurementModal] = useState(false);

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
    setCustomerSearch('');
    setSearchResults([]);
  };

  const handleCreateCustomer = async () => {
    if (!newCustomerData.name || !newCustomerData.mobile) {
      Alert.alert(t('error'), t('fillRequired'));
      return;
    }

    if (newCustomerData.mobile.length !== 10) {
      Alert.alert(t('error'), t('invalidMobile'));
      return;
    }

    try {
      const existing = await customerService.getByMobile(newCustomerData.mobile);
      if (existing) {
        Alert.alert(t('error'), t('mobileExists'));
        return;
      }

      const id = await customerService.create(
          newCustomerData.name,
          newCustomerData.mobile,
          newCustomerData.address
      );
      const customer = await customerService.getById(id);
      setSelectedCustomer(customer);
      setShowCustomerModal(false);
      setNewCustomerData({name: '', mobile: '', address: ''});
    } catch (error) {
      Alert.alert(t('error'), error.message);
    }
  };

  const selectEntityForItem = async (entity) => {
    setSelectedEntity(entity);
    setItemPrice(entity.default_price?.toString() || '');

    // Check for previous measurements
    if (selectedCustomer) {
      const prevMeasurements = await measurementService.get(
          selectedCustomer.id,
          entity.id
      );
      if (prevMeasurements) {
        setMeasurements(prevMeasurements);
      } else {
        // Initialize empty measurements
        const emptyMeasurements = {};
        entity.fields.forEach((field) => {
          emptyMeasurements[field.field_name] = '';
        });
        setMeasurements(emptyMeasurements);
      }
    }

    setShowEntityModal(false);
    setShowMeasurementModal(true);
  };

  const addItemToOrder = async () => {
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
      await measurementService.save(
          selectedCustomer.id,
          selectedEntity.id,
          measurements
      );
    }

    // Reset
    setSelectedEntity(null);
    setMeasurements({});
    setItemPrice('');
    setShowMeasurementModal(false);
  };

  const removeItem = (index) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    return orderItems.reduce((sum, item) => sum + item.price, 0);
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDateObject(selectedDate);
      setExpectedDate(format(selectedDate, 'dd MMM yyyy'));
    }
  };

  const handleTimeChange = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) {
      setTimeObject(selectedTime);
      setSpecificTime(format(selectedTime, 'hh:mm a'));
    }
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

      const orderId = await orderService.create(
          selectedCustomer.id,
          totalPrice,
          dbDate
      );

      // Dispatch to Redux
      dispatch(createOrder({
        id: orderId,
        customer_id: selectedCustomer.id,
        customer_name: selectedCustomer.name,
        customer_mobile: selectedCustomer.mobile,
        total_price: totalPrice,
        pending_amount: totalPrice,
        status: 'new',
        expected_date: dbDate,
        created_at: new Date().toISOString(),
      }));

      // Schedule notification if expected date is set
      if (dbDate) {
        await notificationService.scheduleOrderReminder(orderId, dbDate);
      }

      Alert.alert(t('success'), t('savedSuccessfully'), [
        {
          text: t('close'),
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.error('Create order error:', error);
      Alert.alert(t('error'), error.message);
    }
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!selectedCustomer) {
        Alert.alert(t('error'), t('selectCustomer'));
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (orderItems.length === 0) {
        Alert.alert(t('error'), t('selectAtLeastOne'));
        return;
      }
      setCurrentStep(3);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      router.back();
    }
  };

  // Render Step 1: Customer Selection
  const renderCustomerStep = () => (
      <View style={styles.stepContainer}>
        <Text style={styles.stepTitle}>{t('selectCustomer')}</Text>

        {selectedCustomer ? (
            <Card style={styles.selectedCard}>
              <Card.Content>
                <View style={styles.selectedHeader}>
                  <View style={{flex: 1}}>
                    <Text style={styles.selectedName}>{selectedCustomer.name}</Text>
                    <Text style={styles.selectedMobile}>{selectedCustomer.mobile}</Text>
                    {selectedCustomer.address && (
                        <Text style={styles.selectedAddress}>{selectedCustomer.address}</Text>
                    )}
                  </View>
                  <IconButton
                      icon="close"
                      onPress={() => setSelectedCustomer(null)}
                  />
                </View>
              </Card.Content>
            </Card>
        ) : (
            <>
              <Searchbar
                  placeholder={t('searchCustomer')}
                  value={customerSearch}
                  onChangeText={setCustomerSearch}
                  style={styles.searchbar}
              />

              {searchResults.length > 0 && (
                  <Card style={styles.resultsCard}>
                    <FlatList
                        data={searchResults}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({item}) => (
                            <List.Item
                                title={item.name}
                                description={item.mobile}
                                onPress={() => selectCustomer(item)}
                                left={(props) => <List.Icon {...props} icon="account" />}
                            />
                        )}
                        ItemSeparatorComponent={() => <Divider />}
                        scrollEnabled={false}
                        style={{maxHeight: 300}}
                    />
                  </Card>
              )}

              <Button
                  title={t('createNewCustomer')}
                  onPress={() => setShowCustomerModal(true)}
                  mode="outlined"
                  icon="account-plus"
                  style={styles.createButton}
              />
            </>
        )}

        {selectedCustomer && (
            <>
              <TouchableOpacity onPress={() => setShowDatePicker(true)} activeOpacity={0.7}>
                <Input
                    label={t('expectedDate')}
                    value={expectedDate}
                    placeholder={t('expectedDate')}
                    editable={false}
                    pointerEvents="none"
                    right={
                      <IconButton
                          icon="calendar"
                          onPress={() => setShowDatePicker(true)}
                      />
                    }
                />
              </TouchableOpacity>

              {showDatePicker && (
                  <DateTimePicker
                      value={dateObject}
                      mode="date"
                      display="default"
                      minimumDate={new Date()}
                      onChange={handleDateChange}
                  />
              )}
              
              {/* Time Selection (Optional) */}
              <Text style={styles.sectionTitle}>{t('expectedTime')} ({t('optional')})</Text>
              
              {/* Time Mode Selector */}
              <View style={styles.timeModeContainer}>
                <TouchableOpacity
                    style={[styles.timeModeButton, timeMode === '' && styles.timeModeActive]}
                    onPress={() => {
                      setTimeMode('');
                      setApproxTime('');
                      setSpecificTime('');
                    }}
                >
                  <Text style={[styles.timeModeText, timeMode === '' && styles.timeModeTextActive]}>None</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.timeModeButton, timeMode === 'approx' && styles.timeModeActive]}
                    onPress={() => {
                      setTimeMode('approx');
                      setSpecificTime('');
                    }}
                >
                  <Text style={[styles.timeModeText, timeMode === 'approx' && styles.timeModeTextActive]}>Approx</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.timeModeButton, timeMode === 'specific' && styles.timeModeActive]}
                    onPress={() => {
                      setTimeMode('specific');
                      setApproxTime('');
                    }}
                >
                  <Text style={[styles.timeModeText, timeMode === 'specific' && styles.timeModeTextActive]}>Specific</Text>
                </TouchableOpacity>
              </View>

              {/* Approx Time Options */}
              {timeMode === 'approx' && (
                  <View style={styles.approxTimeContainer}>
                    {['morning', 'afternoon', 'evening', 'night'].map((slot) => (
                        <Chip
                            key={slot}
                            selected={approxTime === slot}
                            onPress={() => setApproxTime(slot)}
                            style={styles.timeChip}
                            mode={approxTime === slot ? 'flat' : 'outlined'}
                        >
                          {slot.charAt(0).toUpperCase() + slot.slice(1)}
                        </Chip>
                    ))}
                  </View>
              )}

              {/* Specific Time Picker */}
              {timeMode === 'specific' && (
                  <>
                    <TouchableOpacity onPress={() => setShowTimePicker(true)} activeOpacity={0.7}>
                      <Input
                          label={t('specificTime')}
                          value={specificTime}
                          placeholder="Select time"
                          editable={false}
                          pointerEvents="none"
                          right={
                            <IconButton
                                icon="clock-outline"
                                onPress={() => setShowTimePicker(true)}
                            />
                          }
                      />
                    </TouchableOpacity>
                    {showTimePicker && (
                        <DateTimePicker
                            value={timeObject}
                            mode="time"
                            display="default"
                            onChange={handleTimeChange}
                        />
                    )}
                  </>
              )}
            </>
        )}
      </View>
  );

  // Render Step 2: Items Selection
  const renderItemsStep = () => (
      <View style={styles.stepContainer}>
        <Text style={styles.stepTitle}>{t('addItems')}</Text>

        {orderItems.length > 0 && (
            <View style={styles.itemsList}>
              {orderItems.map((item, index) => (
                  <Card key={index} style={styles.itemCard}>
                    <Card.Content>
                      <View style={styles.itemHeader}>
                        <View style={{flex: 1}}>
                          <Text style={styles.itemName}>{item.entityName}</Text>
                          <Text style={styles.itemPrice}>₹{formatPrice(item.price)}</Text>
                        </View>
                        <IconButton
                            icon="delete"
                            iconColor={theme.colors.error}
                            onPress={() => removeItem(index)}
                        />
                      </View>
                    </Card.Content>
                  </Card>
              ))}
            </View>
        )}

        <Button
            title={t('selectEntity')}
            onPress={() => setShowEntityModal(true)}
            mode="contained"
            icon="plus"
        />
      </View>
  );

  // Render Step 3: Review
  const renderReviewStep = () => (
      <View style={styles.stepContainer}>
        <Text style={styles.stepTitle}>{t('orderSummary')}</Text>

        <Card style={styles.summaryCard}>
          <Card.Content>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('customer')}:</Text>
              <Text style={styles.summaryValue}>{selectedCustomer?.name}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('mobile')}:</Text>
              <Text style={styles.summaryValue}>{selectedCustomer?.mobile}</Text>
            </View>
            {expectedDate && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{t('expectedDate')}:</Text>
                  <Text style={styles.summaryValue}>{expectedDate}</Text>
                </View>
            )}
            <Divider style={{marginVertical: theme.spacing.md}} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('items')}:</Text>
              <Text style={styles.summaryValue}>{orderItems.length}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>{t('totalAmount')}:</Text>
              <Text style={styles.totalValue}>₹{formatPrice(calculateTotal())}</Text>
            </View>
          </Card.Content>
        </Card>

        <Text style={styles.itemsTitle}>{t('items')}:</Text>
        {orderItems.map((item, index) => (
            <Card key={index} style={styles.itemCard}>
              <Card.Content>
                <Text style={styles.itemName}>{item.entityName}</Text>
                <Text style={styles.itemPrice}>₹{formatPrice(item.price)}</Text>
              </Card.Content>
            </Card>
        ))}
      </View>
  );

  return (
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <IconButton icon="arrow-left" onPress={handleBack} />
          <Text style={styles.headerTitle}>{t('createOrder')}</Text>
          <View style={{width: 40}} />
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <ProgressBar progress={currentStep / 3} color={theme.colors.primary} />
          <View style={styles.stepsIndicator}>
            <Chip
                mode={currentStep === 1 ? 'flat' : 'outlined'}
                selected={currentStep === 1}
                compact
            >
              1. {t('customer')}
            </Chip>
            <Chip
                mode={currentStep === 2 ? 'flat' : 'outlined'}
                selected={currentStep === 2}
                compact
            >
              2. {t('items')}
            </Chip>
            <Chip
                mode={currentStep === 3 ? 'flat' : 'outlined'}
                selected={currentStep === 3}
                compact
            >
              3. {t('orderSummary')}
            </Chip>
          </View>
        </View>

        {/* Content */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {currentStep === 1 && renderCustomerStep()}
          {currentStep === 2 && renderItemsStep()}
          {currentStep === 3 && renderReviewStep()}
        </ScrollView>

        {/* Footer Actions */}
        <View style={styles.footer}>
          <Button
              title={currentStep === 1 ? t('cancel') : t('back')}
              onPress={handleBack}
              mode="outlined"
              style={{flex: 1, marginRight: theme.spacing.sm}}
          />
          <Button
              title={currentStep === 3 ? t('create') : t('next')}
              onPress={currentStep === 3 ? handleCreateOrder : handleNext}
              mode="contained"
              style={{flex: 1}}
          />
        </View>

        {/* Customer Modal */}
        <Portal>
          <Modal
              visible={showCustomerModal}
              onDismiss={() => setShowCustomerModal(false)}
              contentContainerStyle={styles.modalContent}
          >
            <Text style={styles.modalTitle}>{t('createNewCustomer')}</Text>
            <Input
                label={t('customerName')}
                value={newCustomerData.name}
                onChangeText={(text) =>
                    setNewCustomerData({...newCustomerData, name: text})
                }
                required
            />
            <Input
                label={t('mobileNumber')}
                value={newCustomerData.mobile}
                onChangeText={(text) =>
                    setNewCustomerData({...newCustomerData, mobile: text})
                }
                keyboardType="phone-pad"
                maxLength={10}
                required
            />
            <Input
                label={t('address')}
                value={newCustomerData.address}
                onChangeText={(text) =>
                    setNewCustomerData({...newCustomerData, address: text})
                }
                multiline
            />
            <View style={styles.modalActions}>
              <Button
                  title={t('cancel')}
                  onPress={() => setShowCustomerModal(false)}
                  mode="outlined"
                  style={{flex: 1, marginRight: theme.spacing.sm}}
              />
              <Button
                  title={t('save')}
                  onPress={handleCreateCustomer}
                  mode="contained"
                  style={{flex: 1}}
              />
            </View>
          </Modal>
        </Portal>

        {/* Entity Selection Modal */}
        <Portal>
          <Modal
              visible={showEntityModal}
              onDismiss={() => setShowEntityModal(false)}
              contentContainerStyle={styles.modalContent}
          >
            <Text style={styles.modalTitle}>{t('selectEntity')}</Text>
            <FlatList
                data={entities}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({item}) => (
                    <List.Item
                        title={item.name}
                        description={item.default_price ? `₹${item.default_price}` : ''}
                        onPress={() => selectEntityForItem(item)}
                        left={(props) => <List.Icon {...props} icon="apps" />}
                    />
                )}
                ItemSeparatorComponent={() => <Divider />}
            />
            <Button
                title={t('close')}
                onPress={() => setShowEntityModal(false)}
                mode="outlined"
                style={{marginTop: theme.spacing.md}}
            />
          </Modal>
        </Portal>

        {/* Measurement Modal */}
        <Portal>
          <Modal
              visible={showMeasurementModal}
              onDismiss={() => setShowMeasurementModal(false)}
              contentContainerStyle={styles.modalContent}
          >
            <Text style={styles.modalTitle}>{selectedEntity?.name}</Text>
            <ScrollView style={{maxHeight: 400}}>
              <Input
                  label={t('price')}
                  value={itemPrice}
                  onChangeText={setItemPrice}
                  keyboardType="numeric"
                  required
              />

              <Text style={styles.measurementsTitle}>{t('measurements')}</Text>
              {selectedEntity?.fields.map((field, index) => (
                  <Input
                      key={index}
                      label={field.field_name}
                      value={measurements[field.field_name] || ''}
                      onChangeText={(text) =>
                          setMeasurements({...measurements, [field.field_name]: text})
                      }
                      keyboardType={field.field_type === 'number' ? 'numeric' : 'default'}
                  />
              ))}
            </ScrollView>

            <View style={styles.modalActions}>
              <Button
                  title={t('cancel')}
                  onPress={() => setShowMeasurementModal(false)}
                  mode="outlined"
                  style={{flex: 1, marginRight: theme.spacing.sm}}
              />
              <Button
                  title={t('addItems')}
                  onPress={addItemToOrder}
                  mode="contained"
                  style={{flex: 1}}
              />
            </View>
          </Modal>
        </Portal>
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  progressContainer: {
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  stepsIndicator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  content: {
    flex: 1,
    padding: theme.spacing.md,
  },
  stepContainer: {
    flex: 1,
  },
  stepTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  searchbar: {
    marginBottom: theme.spacing.md,
  },
  resultsCard: {
    marginBottom: theme.spacing.md,
    maxHeight: 300,
  },
  createButton: {
    marginTop: theme.spacing.sm,
  },
  selectedCard: {
    marginBottom: theme.spacing.md,
  },
  selectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedName: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  selectedMobile: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  selectedAddress: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
    marginTop: theme.spacing.xs,
  },
  itemsList: {
    marginBottom: theme.spacing.md,
  },
  itemCard: {
    marginBottom: theme.spacing.sm,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
  },
  itemPrice: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
    marginTop: theme.spacing.xs,
  },
  summaryCard: {
    marginBottom: theme.spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  summaryLabel: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  summaryValue: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
  },
  totalLabel: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  totalValue: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
  itemsTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    ...theme.shadows.lg,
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
  measurementsTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: theme.spacing.md,
  },
  searchbar: {
    marginBottom: theme.spacing.md,
  },
  timeModeContainer: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  timeModeButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
  },
  timeModeActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  timeModeText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.text,
    fontWeight: theme.fontWeight.medium,
  },
  timeModeTextActive: {
    color: '#FFFFFF',
    fontWeight: theme.fontWeight.bold,
  },
  approxTimeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  timeChip: {
    marginRight: 0,
  },
  sectionTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
});