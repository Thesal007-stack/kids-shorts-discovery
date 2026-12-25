import type { UserRole } from '@kid-shorts/shared';

export type AuthUser = {
  id: string;
  email: string;
  role: UserRole;
};

declare module 'express-session' {
  interface SessionData {
    userId?: string;
  }
}
