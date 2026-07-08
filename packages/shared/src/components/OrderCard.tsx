import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { formatPaise } from '../utils/money';
import type { CustomerOrder, TripStop, PendingAction } from '../types/order';

type OrderCardProps =
  | { mode: 'customer'; item: CustomerOrder }
  | { mode: 'driver'; item: TripStop }
  | { mode: 'admin'; item: PendingAction; onPressAction?: (item: PendingAction) => void };

const BRAND = '#0F766E';
const BRAND_DARK = '#0E5D56';

/** Relative day label matching the mockups: "Today" / "Tomorrow" / "D MMM". */
function formatRelativeDate(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  const now = new Date();
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOf(date) - startOf(now)) / 86_400_000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

const CUSTOMER_STATUS: Record<string, { label: string; color: string }> = {
  placed: { label: 'Placed', color: '#6b7280' },
  assigned: { label: 'Assigned', color: '#6b7280' },
  out_for_delivery: { label: 'Out for delivery', color: '#059669' },
  delivered: { label: 'Delivered', color: '#64748b' },
  cancelled: { label: 'Cancelled · Refund processed', color: '#e11d48' },
  returned: { label: 'Returned', color: '#e11d48' },
};

const DRIVER_STATUS_STYLE: Record<string, { badgeBg: string; badgeText: string; idColor: string }> = {
  done: { badgeBg: '#d1fae5', badgeText: BRAND_DARK, idColor: '#94a3b8' },
  active: { badgeBg: BRAND, badgeText: '#fff', idColor: BRAND },
  pending: { badgeBg: '#f1f5f9', badgeText: '#334155', idColor: '#94a3b8' },
  skipped: { badgeBg: '#f1f5f9', badgeText: '#94a3b8', idColor: '#94a3b8' },
};

export const CATEGORY_META: Record<
  string,
  { label: string; accent: string; bg: string; border: string; icon: string }
> = {
  cash: { label: 'Cash', accent: '#059669', bg: '#ecfdf5', border: '#a7f3d0', icon: '💵' },
  mi_empty: { label: 'MI Empty', accent: '#d97706', bg: '#fffbeb', border: '#fde68a', icon: '📦' },
  mi_full: { label: 'MI Full', accent: '#d97706', bg: '#fffbeb', border: '#fde68a', icon: '📦' },
  unassigned: { label: 'Unassigned orders', accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', icon: '👤' },
  kyc: { label: 'KYC', accent: '#e11d48', bg: '#fff1f2', border: '#fecdd3', icon: '🪪' },
  prior_delivery: { label: 'Prior delivery', accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd', icon: '🚚' },
  verification: { label: 'Verification', accent: '#475569', bg: '#f8fafc', border: '#e2e8f0', icon: '✅' },
  branch_assign: { label: 'Branch assign', accent: '#475569', bg: '#f8fafc', border: '#e2e8f0', icon: '🏢' },
};

const ACTION_LABEL: Record<string, string> = {
  approve: '✓ Approve',
  assign: 'Assign →',
  decide: 'Decide →',
  route: 'Route →',
  remind: 'Remind',
  review: 'Review →',
};

/**
 * One card, three rendering modes — not three components.
 * - customer: SKU + order id, colored status, relative delivery/placed date, amount
 * - driver: numbered/checked stop avatar, address + distance, ETA, "Open" CTA when active
 * - admin: category-colored id + summary + age, SLA-breach warning, action chip
 */
export function OrderCard(props: OrderCardProps) {
  if (props.mode === 'customer') {
    const { item } = props;
    const status = CUSTOMER_STATUS[item.status] ?? { label: item.status, color: '#6b7280' };
    const dateLabel = formatRelativeDate(item.status === 'out_for_delivery' && item.eta ? item.eta : item.placedAt);

    return (
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.avatar, { backgroundColor: '#ffedd5' }]}>
            <Text style={styles.avatarIcon}>🛢️</Text>
          </View>
          <View style={styles.flex1}>
            <Text style={styles.idText}>{item.id}</Text>
            <Text style={styles.title} numberOfLines={1}>{item.sku.name}</Text>
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
          <View style={styles.alignEnd}>
            <Text style={styles.dateText}>{dateLabel}</Text>
            <Text style={styles.amountText}>{formatPaise(item.amountPaise)}</Text>
          </View>
        </View>
      </View>
    );
  }

  if (props.mode === 'driver') {
    const { item } = props;
    const s = DRIVER_STATUS_STYLE[item.status] ?? DRIVER_STATUS_STYLE.pending;
    const isActive = item.status === 'active';

    return (
      <View style={[styles.card, isActive && styles.cardActiveBorder]}>
        <View style={styles.row}>
          <View style={[styles.stopBadge, { backgroundColor: s.badgeBg }]}>
            <Text style={[styles.stopBadgeText, { color: s.badgeText }]}>
              {item.status === 'done' ? '✓' : item.seq}
            </Text>
          </View>
          <View style={styles.flex1}>
            <Text style={[styles.idTextMono, { color: s.idColor }]}>{item.orderId}</Text>
            <Text style={styles.title} numberOfLines={1}>
              {item.customerName}{item.sku ? ` · ${item.sku}` : ''}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>{item.address} · {item.distanceKm} km</Text>
          </View>
          {isActive ? (
            <View style={styles.openPill}>
              <Text style={styles.openPillText}>Open</Text>
            </View>
          ) : item.etaMin != null ? (
            <Text style={styles.etaText}>{item.etaMin} min</Text>
          ) : null}
        </View>
      </View>
    );
  }

  // admin
  const { item, onPressAction } = props;
  const meta = CATEGORY_META[item.category] ?? {
    label: item.category.replace(/_/g, ' '),
    accent: '#475569',
    bg: '#f8fafc',
    border: '#e2e8f0',
    icon: '⚙️',
  };
  const breached = item.slaMinutes != null && item.ageMinutes > item.slaMinutes;
  const ageLabel = item.ageMinutes >= 60 ? `${Math.round(item.ageMinutes / 60)}h` : `${item.ageMinutes}m`;

  return (
    <Pressable
      style={styles.adminRow}
      onPress={() => onPressAction?.(item)}
      accessibilityRole="button"
    >
      <View style={styles.flex1}>
        <Text style={[styles.idTextMono, { color: meta.accent }]}>{item.id}</Text>
        <Text style={styles.adminSummary} numberOfLines={1}>{item.summary}</Text>
        <Text style={[styles.ageText, breached && styles.ageTextBreached]}>
          {ageLabel}{breached ? ' ⚠' : ''}
        </Text>
      </View>
      {item.action && (
        <View style={[styles.actionChip, { backgroundColor: item.category === 'unassigned' ? meta.bg : BRAND }]}>
          <Text style={[styles.actionChipText, { color: item.category === 'unassigned' ? meta.accent : '#fff' }]}>
            {ACTION_LABEL[item.action] ?? item.action}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginHorizontal: 12,
    marginVertical: 6,
  },
  cardActiveBorder: { borderWidth: 2, borderColor: BRAND },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  flex1: { flex: 1, minWidth: 0 },
  alignEnd: { alignItems: 'flex-end' },
  avatar: {
    width: 48, height: 48, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarIcon: { fontSize: 20 },
  idText: { fontSize: 11, color: '#94a3b8' },
  idTextMono: { fontSize: 11, fontWeight: '700', fontFamily: 'monospace' },
  title: { fontSize: 14, fontWeight: '700', color: '#0f172a', marginTop: 1 },
  statusText: { fontSize: 12, fontWeight: '600', marginTop: 3 },
  meta: { fontSize: 11, color: '#64748b', marginTop: 3 },
  dateText: { fontSize: 11, color: '#94a3b8' },
  amountText: { fontSize: 13, fontWeight: '700', color: '#0f172a', marginTop: 3 },
  stopBadge: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  stopBadgeText: { fontSize: 14, fontWeight: '700' },
  openPill: {
    backgroundColor: BRAND, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 7,
    alignSelf: 'center',
  },
  openPillText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  etaText: { fontSize: 13, fontWeight: '700', color: BRAND, alignSelf: 'center' },
  adminRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingVertical: 10,
  },
  adminSummary: { fontSize: 12, color: '#334155', marginTop: 2 },
  ageText: { fontSize: 10, color: '#94a3b8', marginTop: 2 },
  ageTextBreached: { color: '#e11d48', fontWeight: '700' },
  actionChip: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  actionChipText: { fontSize: 10, fontWeight: '700' },
});
