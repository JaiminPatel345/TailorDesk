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
import {customerService} from '../services/database';
import Button from '../components/Button';
import Input from '../components/Input';
import theme from '../constants/theme';

export default function CustomersScreen() {
  const {t} = useTranslation();
  const [customers, setCustomers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formData, setFormData] = useState({name: '', mobile: '', address: ''});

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
                    <TouchableOpacity onPress={() => {
                      setEditingCustomer(item);
                      setFormData({
                        name: item.name,
                        mobile: item.mobile,
                        address: item.address || '',
                      });
                      setModalVisible(true);
                    }}>
                      <Text style={styles.actionText}>{t('edit')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDelete(item)}>
                      <Text style={[styles.actionText, styles.deleteText]}>{t(
                          'delete')}</Text>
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
});