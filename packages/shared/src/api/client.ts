import type { CustomerOrder, TripStop, PendingAction } from '../types/order';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';

/** Thrown for any non-2xx response or network failure. */
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  /** Pass AbortController.signal so in-flight requests are cancelled on unmount. */
  signal?: AbortSignal;
  /**
   * Idempotency key for writes. Not used by any endpoint in this take-home
   * (read-only slice), but wired here so the pattern exists once mutations
   * (approve/assign/decide in Admin Mobile) land in a later phase.
   */
  idempotencyKey?: string;
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opts.idempotencyKey) headers['Idempotency-Key'] = opts.idempotencyKey;

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, { signal: opts.signal, headers });
  } catch (err) {
    // Re-throw AbortError as-is so callers (React Query) can distinguish
    // "cancelled on unmount" from a genuine network failure.
    if (err instanceof Error && err.name === 'AbortError') throw err;
    throw new ApiError(0, 'Network error — could not reach the server');
  }

  if (!res.ok) {
    throw new ApiError(res.status, `Request failed (${res.status}) for ${path}`);
  }

  return (await res.json()) as T;
}

export const api = {
  getOrders: (customerId: string, opts: RequestOptions = {}) =>
    request<CustomerOrder[]>(`/orders?customerId=${encodeURIComponent(customerId)}`, opts),

  getTrip: (driverId: string, opts: RequestOptions = {}) =>
    request<TripStop[]>(`/trips?driverId=${encodeURIComponent(driverId)}`, opts),

  getPendingActions: (adminId: string, opts: RequestOptions = {}) =>
    request<PendingAction[]>(`/pending-actions?adminId=${encodeURIComponent(adminId)}`, opts),
};
