import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export type AppRole = 'COACH' | 'ADMIN' | 'STUDENT' | 'USER';

export const Roles = (...roles: AppRole[]) => SetMetadata(ROLES_KEY, roles);
