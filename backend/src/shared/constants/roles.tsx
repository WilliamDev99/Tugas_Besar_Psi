import { Role } from '@prisma/client';

export const ROLES = {
  ADMIN: 'ADMIN' as Role,
  KASIR: 'KASIR' as Role,
  MANAJER: 'MANAJER' as Role,
} as const;

export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  ADMIN: [
    'users:read', 'users:write', 'users:delete',
    'products:read', 'products:write', 'products:delete',
    'categories:read', 'categories:write', 'categories:delete',
    'suppliers:read', 'suppliers:write', 'suppliers:delete',
    'customers:read', 'customers:write', 'customers:delete',
    'purchases:read', 'purchases:write',
    'transactions:read', 'transactions:write',
    'dashboard:read',
    'reports:read', 'reports:export',
  ],
  MANAJER: [
    'products:read', 'products:write',
    'categories:read', 'categories:write',
    'suppliers:read', 'suppliers:write',
    'customers:read', 'customers:write',
    'purchases:read', 'purchases:write',
    'transactions:read',
    'dashboard:read',
    'reports:read', 'reports:export',
  ],
  KASIR: [
    'products:read',
    'categories:read',
    'customers:read', 'customers:write',
    'transactions:read', 'transactions:write',
    'dashboard:read',
  ],
};

export const hasPermission = (role: Role, permission: string): boolean => {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
};
