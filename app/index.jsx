import React, {useCallback, useEffect, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useRouter} from 'expo-router';
import {useTranslation} from 'react-i18next';
import {FAB, Portal, Modal, Chip, IconButton, Menu} from 'react-native-paper';
import {isPast, isThisWeek, isToday, isTomorrow} from 'date-fns';
import {useFocusEffect} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {fetchOrders} from '../store/slices/ordersSlice';
import {Ionicons} from '@expo/vector-icons';
import {SafeAreaView} from 'react-native-safe-area-context';

import {OrderCard, Searchbar, Button} from '../components/paper';
import theme from '../constants/theme';

export default function HomeScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const {t, i18n} = useTranslation();
  
  // Redux State
  const {items: orders, status} = useSelector(state => state.orders);
  
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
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

    if (query) {
      filtered = filtered.filter(
          (order) =>
              order.customer_name.toLowerCase().includes(query.toLowerCase()) ||
              order.customer_mobile.includes(query),
      );
    }

    if (currentFilters.status !== 'all') {
      filtered = filtered.filter((order) => order.status === currentFilters.status);
    }

    if (currentFilters.dateFilter !== 'all' && filtered.length > 0) {
      filtered = filtered.filter((order) => {
        if (!order.expected_date) return false;
        const expectedDate = new Date(order.expected_date);

        switch (currentFilters.dateFilter) {
          case 'overdue':
            return isPast(expectedDate) && order.status !== 'delivered' && order.status !== 'completed';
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

  const switchLanguage = () => {
    const newLang = i18n.language === 'en' ? 'gu' : 'en';
    i18n.changeLanguage(newLang);
    setMenuVisible(false);
  };

  const renderFilterModal = () => (
      <Portal>
        <Modal
            visible={filterModalVisible}
            onDismiss={() => setFilterModalVisible(false)}
            contentContainerStyle={styles.modalContent}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('filters')}</Text>
            <IconButton
                icon="close"
                size={24}
                onPress={() => setFilterModalVisible(false)}
            />
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>{t('filterByStatus')}</Text>
            <View style={styles.chipContainer}>
              {['all', 'new', 'in_progress', 'completed', 'delivered'].map((statusItem) => (
                  <Chip
                      key={statusItem}
                      mode={filters.status === statusItem ? 'flat' : 'outlined'}
                      selected={filters.status === statusItem}
                      onPress={() => handleFilterChange('status', statusItem)}
                      style={styles.chip}
                  >
                    {statusItem === 'all' ? t('all') : t(statusItem.replace('_', ''))}
                  </Chip>
              ))}
            </View>
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>{t('filterByDate')}</Text>
            <View style={styles.chipContainer}>
              {['all', 'overdue', 'today', 'tomorrow', 'thisWeek'].map((dateFilter) => (
                  <Chip
                      key={dateFilter}
                      mode={filters.dateFilter === dateFilter ? 'flat' : 'outlined'}
                      selected={filters.dateFilter === dateFilter}
                      onPress={() => handleFilterChange('dateFilter', dateFilter)}
                      style={styles.chip}
                  >
                    {t(dateFilter)}
                  </Chip>
              ))}
            </View>
          </View>

          <View style={styles.modalActions}>
            <Text style={styles.actionText} onPress={clearFilters}>{t('clearFilters')}</Text>
            <Text style={[styles.actionText, styles.applyText]} onPress={() => setFilterModalVisible(false)}>
              {t('applyFilters')}
            </Text>
          </View>
        </Modal>
      </Portal>
  );

  const renderEmptyState = () => (
      <View style={styles.emptyState}>
        <Ionicons 
          name="clipboard-outline" 
          size={80} 
          color={theme.colors.textLight}
          style={{marginBottom: theme.spacing.lg}}
        />
        <Text style={styles.emptyTitle}>{t('noOrders')}</Text>
        <Text style={styles.emptyDescription}>{t('createFirstOrder')}</Text>
        <Button
            title={t('newOrder')}
            onPress={() => router.push('/create-order')}
            mode="contained"
            icon="plus"
            style={{marginTop: theme.spacing.md}}
        />
      </View>
  );

  const renderLoadingState = () => (
      <View style={styles.loadingState}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>{t('loading')}</Text>
      </View>
  );

  const activeFiltersCount = getActiveFiltersCount();
  const isLoading = status === 'loading';

  return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.headerTitle}>{t('allOrders')}</Text>
            
            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              anchor={
                <IconButton
                  icon="dots-vertical"
                  size={24}
                  onPress={() => setMenuVisible(true)}
                />
              }
            >
              <Menu.Item
                onPress={switchLanguage}
                title={i18n.language === 'en' ? 'ગુજરાતી' : 'English'}
                leadingIcon="translate"
              />
            </Menu>
          </View>
          
          <View style={styles.searchRow}>
            <Searchbar
                placeholder={t('searchOrders')}
                value={searchQuery}
                onChangeText={handleSearch}
                style={styles.searchbar}
            />
            
            <IconButton
                icon="filter-variant"
                mode="contained"
                size={24}
                containerColor={theme.colors.primary}
                iconColor={theme.colors.white}
                onPress={() => setFilterModalVisible(true)}
                style={styles.filterButton}
            />
          </View>

          {activeFiltersCount > 0 && (
              <View style={styles.activeFiltersRow}>
                <Text style={styles.activeFiltersText}>
                  {activeFiltersCount} {t('filter')}(s) active
                </Text>
                <IconButton
                    icon="close-circle"
                    size={20}
                    onPress={clearFilters}
                />
              </View>
          )}
        </View>

        {isLoading && !refreshing ? (
            renderLoadingState()
        ) : (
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
        )}

        <FAB
            icon="plus"
            style={styles.fab}
            onPress={() => router.push('/create-order')}
            label={t('newOrder')}
            color="#FFFFFF"
        />

        {renderFilterModal()}
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  headerTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  searchbar: {
    flex: 1,
  },
  filterButton: {
    margin: 0,
  },
  activeFiltersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  activeFiltersText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.semibold,
    flex: 1,
  },
  list: {
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xl * 3,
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
  fab: {
    position: 'absolute',
    margin: theme.spacing.md,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.primary,
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    margin: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  filterSection: {
    marginBottom: theme.spacing.lg,
  },
  filterLabel: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  chip: {
    marginRight: 0,
  },
  modalActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.md,
    justifyContent: 'space-between',
  },
  actionText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.error,
    padding: theme.spacing.md,
  },
  applyText: {
    color: theme.colors.primary,
  },
});