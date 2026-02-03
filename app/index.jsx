import React, {useCallback, useEffect, useState} from 'react';
import {
  FlatList,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useRouter} from 'expo-router';
import {useTranslation} from 'react-i18next';
import {orderService} from '../services/database';
import OrderCard from '../components/OrderCard';
import Button from '../components/Button';
import theme from '../constants/theme';
import {isPast, isThisWeek, isToday, isTomorrow} from 'date-fns';
import {useFocusEffect} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {fetchOrders} from '../store/slices/ordersSlice';
import {Ionicons} from '@expo/vector-icons';

export default function HomeScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const {t} = useTranslation();
  
  // Redux State
  const {items: orders, status} = useSelector(state => state.orders);
  
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    dateFilter: 'all',
  });

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchOrders());
    }
  }, [status, dispatch]);
  
  useFocusEffect(
    useCallback(() => {
      dispatch(fetchOrders());
    }, [dispatch])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await dispatch(fetchOrders()).unwrap();
    setRefreshing(false);
  }, [dispatch]);

  const applyFilters = (ordersList, query, currentFilters) => {
    let filtered = [...ordersList];

    // Search filter
    if (query) {
      filtered = filtered.filter(
          (order) =>
              order.customer_name.toLowerCase().includes(query.toLowerCase()) ||
              order.customer_mobile.includes(query),
      );
    }

    // Status filter
    if (currentFilters.status !== 'all') {
      filtered = filtered.filter((order) => order.status ===
          currentFilters.status);
    }

    // Date filter
    if (currentFilters.dateFilter !== 'all' && filtered.length > 0) {
      filtered = filtered.filter((order) => {
        if (!order.expected_date) return false;
        const expectedDate = new Date(order.expected_date);

        switch (currentFilters.dateFilter) {
          case 'overdue':
            return isPast(expectedDate) && order.status !== 'delivered' &&
                order.status !== 'completed';
          case 'today':
            return isToday(expectedDate);
          case 'tomorrow':
            return isTomorrow(expectedDate);
          case 'thisWeek':
            return isThisWeek(expectedDate);
          default:
            return true;
        }
      });
    }

    setFilteredOrders(filtered);
  };

  useEffect(() => {
    applyFilters(orders, searchQuery, filters);
  }, [searchQuery, filters, orders]);

  const handleSearch = (text) => {
    setSearchQuery(text);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      status: 'all',
      dateFilter: 'all',
    });
    setSearchQuery('');
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.status !== 'all') count++;
    if (filters.dateFilter !== 'all') count++;
    return count;
  };

  const renderFilterModal = () => (
      <Modal
          visible={filterModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('filters')}</Text>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView>
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>{t('filterByStatus')}</Text>
                <View style={styles.filterOptions}>
                  {[
                    'all',
                    'new',
                    'in_progress',
                    'completed',
                    'delivered',
                  ].map((status) => (
                      <TouchableOpacity
                          key={status}
                          style={[
                            styles.filterOption,
                            filters.status === status &&
                            styles.filterOptionActive,
                          ]}
                          onPress={() => handleFilterChange('status', status)}
                      >
                        <Text
                            style={[
                              styles.filterOptionText,
                              filters.status === status &&
                              styles.filterOptionTextActive,
                            ]}
                        >
                          {status === 'all' ? t('all') : t(status.replace('_',
                              '',
                          ))}
                        </Text>
                      </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>{t('filterByDate')}</Text>
                <View style={styles.filterOptions}>
                  {[
                    'all',
                    'overdue',
                    'today',
                    'tomorrow',
                    'thisWeek',
                  ].map((dateFilter) => (
                      <TouchableOpacity
                          key={dateFilter}
                          style={[
                            styles.filterOption,
                            filters.dateFilter === dateFilter &&
                            styles.filterOptionActive,
                          ]}
                          onPress={() => handleFilterChange('dateFilter',
                              dateFilter,
                          )}
                      >
                        <Text
                            style={[
                              styles.filterOptionText,
                              filters.dateFilter === dateFilter &&
                              styles.filterOptionTextActive,
                            ]}
                        >
                          {t(dateFilter)}
                        </Text>
                      </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <Button
                  title={t('close')}
                  onPress={() => setFilterModalVisible(false)}
                  variant="outline"
                  style={{flex: 1, marginRight: theme.spacing.sm}}
              />
              <Button
                  title={t('filter')}
                  onPress={() => setFilterModalVisible(false)}
                  style={{flex: 1}}
              />
            </View>
          </View>
        </View>
      </Modal>
  );

  const renderEmptyState = () => (
      <View style={styles.emptyState}>
        <Ionicons name="clipboard-outline" size={64} color={theme.colors.textLight}
                       style={{marginBottom: theme.spacing.lg}}/>
        <Text style={styles.emptyTitle}>{t('noOrders')}</Text>
        <Text style={styles.emptyDescription}>{t('createFirstOrder')}</Text>
        <Button
            title={t('newOrder')}
            onPress={() => router.push('/create-order')}
            style={styles.emptyButton}
        />
      </View>
  );

  const activeFiltersCount = getActiveFiltersCount();

  return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.searchContainer}>
            <Ionicons name="search-outline" size={20} color={theme.colors.textLight}
                    style={{marginRight: theme.spacing.sm}}/>
            <TextInput
                style={styles.searchInput}
                placeholder={t('searchOrders')}
                placeholderTextColor={theme.colors.textLight}
                value={searchQuery}
                onChangeText={handleSearch}
            />
            {searchQuery !== '' && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle-outline" size={18} color={theme.colors.textLight}
                     style={{padding: theme.spacing.sm}}/>
                </TouchableOpacity>
            )}
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
                style={styles.filterButton}
                onPress={() => setFilterModalVisible(true)}
            >
              <Ionicons name="options-outline" size={24} color="#FFFFFF"/>
              {activeFiltersCount > 0 && (
                  <View style={styles.filterBadge}>
                    <Text
                        style={styles.filterBadgeText}>{activeFiltersCount}</Text>
                  </View>
              )}
            </TouchableOpacity>

            {activeFiltersCount > 0 && (
                <TouchableOpacity style={styles.clearFilterButton}
                                  onPress={clearFilters}>
                  <Text style={styles.clearFilterText}>{t('clear')}</Text>
                </TouchableOpacity>
            )}
          </View>
        </View>

        <FlatList
            data={filteredOrders}
            renderItem={({item}) => (
                <OrderCard
                    order={item}
                    onPress={() => router.push(`/order-details/${item.id}`)}
                />
            )}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={filteredOrders.length === 0
                ? styles.emptyContainer
                : styles.list}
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

        <TouchableOpacity
            style={styles.fab}
            onPress={() => router.push('/create-order')}
            activeOpacity={0.8}
        >
          <Ionicons name="add" size={32} color="#FFFFFF"/>
        </TouchableOpacity>

        {renderFilterModal()}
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
    display: 'flex',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    height: 48,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    paddingVertical: theme.spacing.md,
  },
  clearIcon: {
    fontSize: 18,
    color: theme.colors.textLight,
    padding: theme.spacing.sm,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
  },
  filterIcon: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  filterBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: theme.colors.error,
    borderRadius: theme.borderRadius.full,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBadgeText: {
    color: '#FFFFFF',
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
  },
  clearFilterButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  clearFilterText: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
  },
  list: {
    paddingTop: theme.spacing.md,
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
  emptyIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.lg,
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
  fab: {
    position: 'absolute',
    bottom: theme.spacing.xl,
    right: theme.spacing.xl,
    width: 64,
    height: 64,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.lg,
  },
  fabIcon: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: theme.fontWeight.bold,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    paddingBottom: theme.spacing.xl,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  closeButton: {
    fontSize: theme.fontSize.xxl,
    color: theme.colors.textLight,
    padding: theme.spacing.sm,
  },
  filterSection: {
    padding: theme.spacing.lg,
  },
  filterLabel: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  filterOption: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  filterOptionActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterOptionText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.text,
    fontWeight: theme.fontWeight.medium,
  },
  filterOptionTextActive: {
    color: '#FFFFFF',
  },
  modalActions: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
});