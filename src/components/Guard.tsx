import type { ReactNode } from 'react';
import { useAuth } from '../auth/AuthContext';
import type { Permission } from '../rbac/permissions';

/** Renders children only if the signed-in role has at least one of the permissions. */
export function Can({ any, children, fallback = null }: { any: Permission[]; children: ReactNode; fallback?: ReactNode }) {
  const { can } = useAuth();
  return <>{any.some(can) ? children : fallback}</>;
}
