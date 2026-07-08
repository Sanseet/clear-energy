import React from 'react';
import { View, Text, SectionList, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api, OrderCard, ApiError, PendingAction, CATEGORY_META, LoadingScreen } from '@clear-energy/shared';

const logo = require('../../assets/clear_energy_logo.png');

const ADMIN_ID = 'a-201';
const BRAND = '#0F766E';

const PRIORITY_RANK: Record<PendingAction['priority'], number> = {
  breached: 0,
  high: 1,
  med: 2,
  low: 3,
};

type Section = { category: string; data: PendingAction[] };

export default function PendingActionsScreen() {
  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['pending-actions', ADMIN_ID],
    queryFn: ({ signal }) => api.getPendingActions(ADMIN_ID, { signal }),
  });

  const sections: Section[] | undefined = React.useMemo(() => {
    if (!data) return undefined;
    const byCategory = new Map<string, PendingAction[]>();
    for (const item of data) {
      const list = byCategory.get(item.category) ?? [];
      list.push(item);
      byCategory.set(item.category, list);
    }
    return Array.from(byCategory.entries())
      .map(([category, items]) => ({
        category,
        data: [...items].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]),
      }))
      .sort((a, b) => {
        const aMin = Math.min(...a.data.map((i) => PRIORITY_RANK[i.priority]));
        const bMin = Math.min(...b.data.map((i) => PRIORITY_RANK[i.priority]));
        return aMin - bMin;
      });
  }, [data]);

  const totalCount = data?.length ?? 0;
  const categoryCount = sections?.length ?? 0;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>⚡ Pending Actions</Text>
        <View style={styles.countRow}>
          <Text style={styles.countNumber}>{totalCount}</Text>
          <Text style={styles.countLabel}>items across {categoryCount} categories</Text>
        </View>
        <Text style={styles.headerSub}>Sorted by SLA-breach risk</Text>
      </View>

      <Body
        isLoading={isLoading}
        isError={isError}
        error={error}
        sections={sections}
        refetch={refetch}
        isRefetching={isRefetching}
      />
    </View>
  );
}

function Body({
  isLoading, isError, error, sections, refetch, isRefetching,
}: {
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  sections: Section[] | undefined;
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
        <Text style={styles.errorTitle}>Couldn't load the queue</Text>
        <Text style={styles.errorBody}>{message}</Text>
        <Text style={styles.retry} onPress={() => refetch()}>Tap to retry</Text>
      </Center>
    );
  }

  if (!sections || sections.length === 0) {
    return (
      <Center>
        <Text style={styles.emptyTitle}>Inbox zero 🎉</Text>
        <Text style={styles.emptyBody}>No pending actions right now.</Text>
      </Center>
    );
  }

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      refreshing={isRefetching}
      onRefresh={refetch}
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => <CategoryHeader section={section} />}
      renderItem={({ item, index, section }) => (
        <View
          style={[
            styles.groupBody,
            { borderColor: (CATEGORY_META[section.category] ?? CATEGORY_META.verification).border },
            index === section.data.length - 1 && styles.groupBodyLast,
          ]}
        >
          <OrderCard mode="admin" item={item} />
        </View>
      )}
    />
  );
}

function CategoryHeader({ section }: { section: Section }) {
  const meta = CATEGORY_META[section.category] ?? {
    label: section.category.replace(/_/g, ' '),
    accent: '#475569', bg: '#f8fafc', border: '#e2e8f0', icon: '⚙️',
  };
  const breachedCount = section.data.filter((i) => i.slaMinutes != null && i.ageMinutes > i.slaMinutes).length;
  const slaMinutes = section.data[0]?.slaMinutes;
  const slaLabel = slaMinutes != null
    ? slaMinutes >= 60 ? `${Math.round(slaMinutes / 60)}h` : `${slaMinutes}m`
    : null;

  return (
    <View style={[styles.groupHeader, { backgroundColor: meta.bg, borderColor: meta.border }]}>
      <View style={[styles.groupIcon, { backgroundColor: meta.border }]}>
        <Text style={{ fontSize: 15 }}>{meta.icon}</Text>
      </View>
      <View style={styles.flex1}>
        <Text style={styles.groupTitle}>{meta.label}</Text>
        <Text style={styles.groupSub}>
          {slaLabel ? `SLA ${slaLabel} · ` : ''}{section.data.length} pending
          {breachedCount > 0 ? ` · ${breachedCount} breached` : ''}
        </Text>
      </View>
    </View>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return <View style={styles.center}>{children}</View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc' },
  header: { backgroundColor: BRAND, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 18 },
  headerTitle: { color: '#fff', fontWeight: '700', fontSize: 15, marginBottom: 8 },
  countRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  countNumber: { color: '#fff', fontSize: 28, fontWeight: '700' },
  countLabel: { color: '#fff', opacity: 0.85, fontSize: 12, marginBottom: 4 },
  headerSub: { color: '#fff', opacity: 0.8, fontSize: 11, marginTop: 2 },
  list: { paddingVertical: 12, flexGrow: 1 },
  groupHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    marginHorizontal: 12, marginTop: 10,
    paddingHorizontal: 14, paddingVertical: 10,
    borderTopLeftRadius: 16, borderTopRightRadius: 16,
    borderWidth: 1, borderBottomWidth: 0,
  },
  groupIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  flex1: { flex: 1 },
  groupTitle: { fontSize: 13, fontWeight: '700', color: '#0f172a' },
  groupSub: { fontSize: 10, color: '#64748b', marginTop: 1 },
  groupBody: {
    backgroundColor: '#fff', marginHorizontal: 12,
    borderWidth: 1, borderTopWidth: 0,
  },
  groupBodyLast: { borderBottomLeftRadius: 16, borderBottomRightRadius: 16, marginBottom: 2 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorTitle: { fontSize: 16, fontWeight: '700', color: '#991b1b' },
  errorBody: { fontSize: 13, color: '#6b7280', marginTop: 6, textAlign: 'center' },
  retry: { marginTop: 12, color: '#1d4ed8', fontWeight: '600' },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  emptyBody: { fontSize: 13, color: '#6b7280', marginTop: 6, textAlign: 'center' },
});
