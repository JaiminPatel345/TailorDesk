import React, {useEffect, useState} from 'react';
import {
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {entityService} from '../services/database';
import Button from '../components/Button';
import Input from '../components/Input';
import theme from '../constants/theme';

export default function EntitiesScreen() {
  const {t} = useTranslation();
  const [entities, setEntities] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEntity, setEditingEntity] = useState(null);
  const [formData, setFormData] = useState({name: '', defaultPrice: ''});
  const [fields, setFields] = useState([]);

  useEffect(() => {
    loadEntities();
  }, []);

  const loadEntities = async () => {
    const data = await entityService.getAll();
    setEntities(data);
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
      <View style={styles.container}>
        <View style={styles.header}>
          <Button title={t('addEntity')} onPress={() => {
            resetForm();
            setModalVisible(true);
          }}/>
        </View>

        <FlatList
            data={entities}
            keyExtractor={item => item.id.toString()}
            renderItem={({item}) => (
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.name}>{item.name}</Text>
                    {item.default_price &&
                        <Text style={styles.price}>₹{item.default_price}</Text>}
                  </View>
                  <Text style={styles.fieldsCount}>{item.fields?.length ||
                      0} fields</Text>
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
                    }}>
                      <Text style={styles.actionText}>{t('edit')}</Text>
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
                    }}>
                      <Text style={[styles.actionText, styles.deleteText]}>{t(
                          'delete')}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
            )}
        />

        <Modal visible={modalVisible} animationType="slide">
          <ScrollView style={styles.modal}>
            <Text style={styles.modalTitle}>{editingEntity
                ? t('editEntity')
                : t('addEntity')}</Text>
            <Input label={t('entityName')} value={formData.name}
                   onChangeText={text => setFormData(prev => ({
                     ...prev,
                     name: text,
                   }))} required/>
            <Input label={t('defaultPrice')} value={formData.defaultPrice}
                   onChangeText={text => setFormData(prev => ({
                     ...prev,
                     defaultPrice: text,
                   }))} keyboardType="numeric"/>

            <Text style={styles.sectionTitle}>{t('fields')}</Text>
            {fields.map((field, index) => (
                <View key={index} style={styles.fieldCard}>
                  <Input label={t('fieldName')} value={field.name}
                         onChangeText={text => updateField(index,
                             'name',
                             text,
                         )}/>
                  <View style={styles.typeSelector}>
                    {['text', 'number', 'dropdown'].map(type => (
                        <TouchableOpacity key={type} style={[
                          styles.typeButton,
                          field.type === type && styles.typeButtonActive,
                        ]} onPress={() => updateField(index, 'type', type)}>
                          <Text style={[
                            styles.typeButtonText,
                            field.type === type && styles.typeButtonTextActive,
                          ]}>{t(type)}</Text>
                        </TouchableOpacity>
                    ))}
                  </View>
                  {field.type === 'dropdown' &&
                      <Input label={t('dropdownOptions')} value={field.options}
                             onChangeText={text => updateField(index,
                                 'options',
                                 text,
                             )}/>}
                  <Button title={t('delete')} variant="error"
                          onPress={() => removeField(index)} size="sm"/>
                </View>
            ))}
            <Button title={t('addField')} variant="outline" onPress={addField}/>

            <View style={styles.modalActions}>
              <Button title={t('cancel')} onPress={() => setModalVisible(false)}
                      variant="outline"/>
              <Button title={t('save')} onPress={handleSave}/>
            </View>
          </ScrollView>
        </Modal>
      </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: theme.colors.background},
  header: {padding: theme.spacing.md, backgroundColor: theme.colors.surface},
  card: {
    backgroundColor: theme.colors.surface,
    margin: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg, ...theme.shadows.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  name: {fontSize: theme.fontSize.lg, fontWeight: theme.fontWeight.bold},
  price: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.bold,
  },
  fieldsCount: {fontSize: theme.fontSize.sm, color: theme.colors.textSecondary},
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.spacing.md,
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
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
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    marginVertical: theme.spacing.md,
  },
  fieldCard: {
    backgroundColor: theme.colors.surfaceLight,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  typeButton: {
    flex: 1,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  typeButtonText: {color: theme.colors.text},
  typeButtonTextActive: {color: '#FFF'},
  modalActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginVertical: theme.spacing.xl,
  },
});