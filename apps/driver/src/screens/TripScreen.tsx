import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api, OrderCard, ApiError, LoadingScreen } from '@clear-energy/shared';

const logo = require('../../assets/clear_energy_logo.png');

const DRIVER_ID = 'd-101';
const BRAND = '#0F766E';

export default function TripScreen() {
  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['trip', DRIVER_ID],
    queryFn: ({ signal }) => api.getTrip(DRIVER_ID, { signal }),
  });

  const sorted = React.useMemo(() => (data ? [...data].sort((a, b) => a.seq - b.seq) : data), [data]);
  const activeStop = sorted?.find((s) => s.status === 'active');

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Today's route</Text>
        <View style={styles.stopsChip}>
          <Text style={styles.stopsChipText}>{sorted?.length ?? 0} stops</Text>
        </View>
      </View>

      {/* Map is decorative/placeholder per the brief — no route-drawing library wired for this take-home. */}
      <View style={styles.mapPlaceholder}>
        <Text style={styles.mapIcon}>🚚</Text>
        {activeStop?.etaMin != null && (
          <View style={styles.etaBanner}>
            <View style={styles.pulseDot} />
            <Text style={styles.etaBannerText}>
              ETA next stop · <Text style={{ color: BRAND, fontWeight: '700' }}>{activeStop.etaMin} min</Text>
            </Text>
          </View>
        )}
      </View>

      <Body
        isLoading={isLoading}
        isError={isError}
        error={error}
        data={sorted}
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
        <Text style={styles.errorTitle}>Couldn't load today's trip</Text>
        <Text style={styles.errorBody}>{message}</Text>
        <Text style={styles.retry} onPress={() => refetch()}>Tap to retry</Text>
      </Center>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Center>
        <Text style={styles.emptyTitle}>No stops today</Text>
        <Text style={styles.emptyBody}>You're all caught up — check back once dispatch assigns your route.</Text>
      </Center>
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => `${item.orderId}-${item.seq}`}
      contentContainerStyle={styles.list}
      refreshing={isRefetching}
      onRefresh={refetch}
      renderItem={({ item }) => <OrderCard mode="driver" item={item} />}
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
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#0f172a' },
  stopsChip: { marginLeft: 'auto', backgroundColor: '#d1fae5', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  stopsChipText: { fontSize: 11, fontWeight: '700', color: '#0E5D56' },
  mapPlaceholder: {
    height: 140, backgroundColor: '#ecfdf5',
    alignItems: 'center', justifyContent: 'center',
  },
  mapIcon: { fontSize: 36, opacity: 0.5 },
  etaBanner: {
    position: 'absolute', top: 10, alignSelf: 'center',
    backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6,
    flexDirection: 'row', alignItems: 'center', gap: 8,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  pulseDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10b981' },
  etaBannerText: { fontSize: 11, fontWeight: '700', color: '#0f172a' },
  list: { paddingVertical: 12, flexGrow: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorTitle: { fontSize: 16, fontWeight: '700', color: '#991b1b' },
  errorBody: { fontSize: 13, color: '#6b7280', marginTop: 6, textAlign: 'center' },
  retry: { marginTop: 12, color: '#1d4ed8', fontWeight: '600' },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  emptyBody: { fontSize: 13, color: '#6b7280', marginTop: 6, textAlign: 'center' },
});
