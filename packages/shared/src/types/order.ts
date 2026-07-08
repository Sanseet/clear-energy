/**
 * Types mirror components/schemas in openapi.yaml.
 * Single source of truth — imported by all three apps.
 * If a field is added to the API, add it here once and all apps pick it up.
 */

export interface Sku {
  code: string;
  name: string;
  qty?: number;
}

export type OrderStatus =
  | 'placed'
  | 'assigned'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'returned';

/** Row shape returned by GET /orders — consumed by the Customer App. */
export interface CustomerOrder {
  id: string;
  customerName: string;
  address: string;
  amountPaise: number;
  sku: Sku;
  status: OrderStatus;
  placedAt: string;
  eta: string | null;
}

export type TripStopStatus = 'pending' | 'active' | 'done' | 'skipped';

/** Row shape returned by GET /trips — consumed by the Driver App. */
export interface TripStop {
  seq: number;
  orderId: string;
  customerName: string;
  sku?: string;
  address: string;
  distanceKm: number;
  status: TripStopStatus;
  etaMin: number | null;
}

export type PendingPriority = 'low' | 'med' | 'high' | 'breached';

export type PendingCategory =
  | 'mi_empty'
  | 'mi_full'
  | 'cash'
  | 'prior_delivery'
  | 'unassigned'
  | 'verification'
  | 'branch_assign'
  | 'kyc';

export type PendingActionType =
  | 'approve'
  | 'route'
  | 'decide'
  | 'assign'
  | 'remind'
  | 'review';

/** Row shape returned by GET /pending-actions — consumed by Admin Mobile. */
export interface PendingAction {
  id: string;
  category: PendingCategory;
  summary: string;
  priority: PendingPriority;
  ageMinutes: number;
  slaMinutes?: number;
  action?: PendingActionType;
}
