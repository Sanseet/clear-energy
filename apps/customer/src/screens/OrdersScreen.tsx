import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api, OrderCard, ApiError, LoadingScreen } from '@clear-energy/shared';

const logo = require('../../assets/clear_energy_logo.png');

// Auth is out of scope for this take-home — hardcoded per the brief.
const CUSTOMER_ID = 'c-001';

const FILTERS = ['All', 'Active', 'Delivered', 'Returns'] as const;

export default function OrdersScreen() {
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]>('All');

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['orders', CUSTOMER_ID],
    queryFn: ({ signal }) => api.getOrders(CUSTOMER_ID, { signal }),
  });

  const filtered = React.useMemo(() => {
    if (!data) return data;
    if (filter === 'All') return data;
    if (filter === 'Active') return data.filter((o) => o.status === 'placed' || o.status === 'assigned' || o.status === 'out_for_delivery');
    if (filter === 'Delivered') return data.filter((o) => o.status === 'delivered');
    return data.filter((o) => o.status === 'returned' || o.status === 'cancelled');
  }, [data, filter]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>
        <Text style={styles.headerIcon}>🔍</Text>
      </View>

      <View style={styles.chipsRow}>
        {FILTERS.map((f) => (
          <Pressable
            key={f}
            style={[styles.chip, filter === f && styles.chipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>{f}</Text>
          </Pressable>
        ))}
      </View>

      <Body
        isLoading={isLoading}
        isError={isError}
        error={error}
        data={filtered}
        refetch={refetch}
        isRefetching={isRefetching}
      />
    </View>
  );
}

function Body({
  isLoading, isError, error, data, refetch, isRefetching,
}: {
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  data: ReturnType<typeof useQuery>['data'];
  refetch: () => void;
  isRefetching: boolean;
}) {
  if (isLoading) {
    return <LoadingScreen logo={logo} />;
  }

  if (isError) {
    const message = error instanceof ApiError ? error.message : 'Something went wrong.';
    return (
      <Center>
        <Text style={styles.errorTitle}>Couldn't load your orders</Text>
        <Text style={styles.errorBody}>{message}</Text>
        <Text style={styles.retry} onPress={() => refetch()}>Tap to retry</Text>
      </Center>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Center>
        <Text style={styles.emptyTitle}>No orders yet</Text>
        <Text style={styles.emptyBody}>
          Once you place your first LPG order, it'll show up here.
        </Text>
      </Center>
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      refreshing={isRefetching}
      onRefresh={refetch}
      renderItem={({ item }) => <OrderCard mode="customer" item={item} />}
    />
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return <View style={styles.center}>{children}</View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 12,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderBottomWidth: 1, borderBottomColor: '#f1f5f9',
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#0f172a' },
  headerIcon: { fontSize: 16, marginLeft: 'auto' },
  chipsRow: {
    flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingVertical: 12,
    backgroundColor: '#fff',
  },
  chip: {
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999,
    backgroundColor: '#f1f5f9',
  },
  chipActive: { backgroundColor: '#0F766E' },
  chipText: { fontSize: 11, fontWeight: '600', color: '#475569' },
  chipTextActive: { color: '#fff' },
  list: { paddingVertical: 12, flexGrow: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorTitle: { fontSize: 16, fontWeight: '700', color: '#991b1b' },
  errorBody: { fontSize: 13, color: '#6b7280', marginTop: 6, textAlign: 'center' },
  retry: { marginTop: 12, color: '#1d4ed8', fontWeight: '600' },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  emptyBody: { fontSize: 13, color: '#6b7280', marginTop: 6, textAlign: 'center' },
});
