import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTranslation} from 'react-i18next';
import {entityService} from '../services/database';
import Button from '../components/Button';
import Input from '../components/Input';
import theme from '../constants/theme';
import {Ionicons} from '@expo/vector-icons';

export default function EntitiesScreen() {
  const {t} = useTranslation();
  const [entities, setEntities] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEntity, setEditingEntity] = useState(null);
  const [formData, setFormData] = useState({name: '', defaultPrice: ''});
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEntities();
  }, []);

  const loadEntities = async () => {
    setLoading(true);
    const data = await entityService.getAll();
    setEntities(data);
    setLoading(false);
  };

  const handleSave = async () => {
    if (!formData.name) {
      Alert.alert(t('error'), t('fillRequired'));
      return;
    }

    try {
      const price = formData.defaultPrice
          ? parseFloat(formData.defaultPrice)
          : null;
      if (editingEntity) {
        await entityService.update(editingEntity.id, formData.name, price);
        await entityService.updateFields(editingEntity.id, fields);
      } else {
        const entityId = await entityService.create(formData.name, price);
        for (let i = 0; i < fields.length; i++) {
          await entityService.addField(entityId,
              fields[i].name,
              fields[i].type,
              fields[i].options,
              i,
          );
        }
      }
      setModalVisible(false);
      resetForm();
      loadEntities();
    } catch (error) {
      Alert.alert(t('error'), error.message);
    }
  };

  const resetForm = () => {
    setFormData({name: '', defaultPrice: ''});
    setFields([]);
    setEditingEntity(null);
  };

  const addField = () => {
    setFields([...fields, {name: '', type: 'text', options: ''}]);
  };

  const updateField = (index, key, value) => {
    const newFields = [...fields];
    newFields[index][key] = value;
    setFields(newFields);
  };

  const removeField = (index) => {
    setFields(fields.filter((_, i) => i !== index));
  };

  return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
            <Text style={styles.screenTitle}>{t('templates')}</Text>
            <TouchableOpacity 
                style={styles.addButton}
                onPress={() => {
                    resetForm();
                    setModalVisible(true);
                }}
            >
                <Ionicons name="add" size={24} color="#FFF" />
            </TouchableOpacity>
        </View>

        {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={styles.loadingText}>{t('loading')}</Text>
            </View>
        ) : (
            <FlatList
                data={entities}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={{padding: theme.spacing.md}}
                renderItem={({item}) => (
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.name}>{item.name}</Text>
                    {item.default_price &&
                        <Text style={styles.price}>₹{item.default_price}</Text>}
                  </View>
                  <Text style={styles.fieldsCount}>{item.fields?.length || 0} fields</Text>
                  
                  <View style={styles.cardActions}>
                    <TouchableOpacity onPress={() => {
                        setEditingEntity(item);
                        setFormData({
                            name: item.name,
                            defaultPrice: item.default_price?.toString() || '',
                        });
                        setFields(item.fields.map(f => ({
                            name: f.field_name,
                            type: f.field_type,
                            options: f.field_options || '',
                        })));
                        setModalVisible(true);
                    }} style={styles.actionBtn}>
                        <Ionicons name="create-outline" size={20} color={theme.colors.primary} />
                    </TouchableOpacity>
                    
                    <TouchableOpacity onPress={() => {
                      Alert.alert(t('delete'), t('confirmDelete'), [
                        {text: t('no')},
                        {
                          text: t('yes'),
                          onPress: async () => {
                            await entityService.delete(item.id);
                            loadEntities();
                          },
                        },
                      ]);
                    }} style={styles.actionBtn}>
                        <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
                    </TouchableOpacity>
                  </View>
                </View>
                )}
            />
        )}

        <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
            <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>{editingEntity ? t('editTemplate') : t('newTemplate')}</Text>
                    <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
                        <Ionicons name="close" size={24} color={theme.colors.text} />
                    </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalContent} contentContainerStyle={styles.modalScrollContent}>
                    <Input 
                        label={t('templateName')} 
                        value={formData.name}
                        onChangeText={text => setFormData(prev => ({...prev, name: text}))}
                        required
                    />
                    <Input 
                        label={t('defaultPriceOptional')} 
                        value={formData.defaultPrice}
                        onChangeText={text => setFormData(prev => ({...prev, defaultPrice: text}))}
                        keyboardType="numeric"
                    />

                    <View style={styles.divider} />

                    <View style={styles.fieldsSectionHeader}>
                        <Text style={styles.sectionTitle}>{t('fields')}</Text>
                        <TouchableOpacity onPress={addField} style={styles.addFieldButton}>
                            <Ionicons name="add-circle" size={24} color={theme.colors.primary} />
                            <Text style={styles.addFieldText}>{t('addField')}</Text>
                        </TouchableOpacity>
                    </View>

                    {fields.map((field, index) => (
                        <View key={index} style={styles.fieldRow}>
                            <View style={styles.fieldHeader}>
                                <Input 
                                    placeholder={t('fieldName')} 
                                    value={field.name}
                                    onChangeText={text => updateField(index, 'name', text)}
                                    style={{flex: 1, marginBottom: 0}}
                                    inputStyle={{backgroundColor: '#FFF'}}
                                />
                                <TouchableOpacity onPress={() => removeField(index)} style={styles.deleteFieldBtn}>
                                    <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
                                </TouchableOpacity>
                            </View>
                            
                            <View style={styles.typeSelector}>
                                {['text', 'number', 'dropdown'].map(type => (
                                    <TouchableOpacity 
                                        key={type} 
                                        style={[
                                            styles.typeChip,
                                            field.type === type && styles.typeChipActive,
                                        ]} 
                                        onPress={() => updateField(index, 'type', type)}
                                    >
                                        <Text style={[
                                            styles.typeChipText,
                                            field.type === type && styles.typeChipTextActive,
                                        ]}>{t(type)}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {field.type === 'dropdown' && (
                                <Input 
                                    placeholder={t('optionsCommaSeparated')} 
                                    value={field.options}
                                    onChangeText={text => updateField(index, 'options', text)}
                                    style={{marginTop: theme.spacing.sm}}
                                />
                            )}
                        </View>
                    ))}
                    
                    <View style={{height: 40}} /> 
                </ScrollView>

                <View style={styles.modalFooter}>
                    <Button title={t('saveTemplate')} onPress={handleSave} size="lg" />
                </View>
            </View>
        </Modal>
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: theme.colors.background},
  header: {
      padding: theme.spacing.md, 
      backgroundColor: theme.colors.surface,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      ...theme.shadows.sm,
      zIndex: 1,
  },
  screenTitle: {
      fontSize: theme.fontSize.xl,
      fontWeight: theme.fontWeight.bold,
      color: theme.colors.text,
  },
  addButton: {
      backgroundColor: theme.colors.primary,
      padding: theme.spacing.sm,
      borderRadius: theme.borderRadius.full,
  },
  card: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md, 
    ...theme.shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  name: {fontSize: theme.fontSize.lg, fontWeight: theme.fontWeight.bold, color: theme.colors.text},
  price: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.bold,
  },
  fieldsCount: {fontSize: theme.fontSize.sm, color: theme.colors.textSecondary, marginBottom: theme.spacing.md},
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.md,
  },
  actionBtn: {
      padding: theme.spacing.xs,
  },
  loadingContainer: {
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
  
  // Modal Styles
  modalContainer: {
      flex: 1,
      backgroundColor: theme.colors.surfaceLight,
  },
  modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: theme.spacing.lg,
      backgroundColor: theme.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
  },
  modalTitle: {
      fontSize: theme.fontSize.xl,
      fontWeight: theme.fontWeight.bold,
  },
  modalContent: {
      flex: 1,
  },
  modalScrollContent: {
      padding: theme.spacing.lg,
      paddingBottom: 100,
  },
  modalFooter: {
      padding: theme.spacing.lg,
      backgroundColor: theme.colors.surface,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
  },
  divider: {
      height: 1,
      backgroundColor: theme.colors.border,
      marginVertical: theme.spacing.lg,
  },
  fieldsSectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
  },
  sectionTitle: {
      fontSize: theme.fontSize.lg,
      fontWeight: theme.fontWeight.bold,
      color: theme.colors.text,
  },
  addFieldButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
  },
  addFieldText: {
      color: theme.colors.primary,
      fontWeight: theme.fontWeight.semibold,
  },
  fieldRow: {
      backgroundColor: theme.colors.surface,
      padding: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
      marginBottom: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
  },
  fieldHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
  },
  deleteFieldBtn: {
      padding: theme.spacing.sm,
  },
  typeSelector: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      flexWrap: 'wrap',
  },
  typeChip: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.full,
      backgroundColor: theme.colors.background,
      borderWidth: 1,
      borderColor: theme.colors.border,
  },
  typeChipActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
  },
  typeChipText: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textSecondary,
  },
  typeChipTextActive: {
      color: '#FFF',
      fontWeight: theme.fontWeight.bold,
  },
});