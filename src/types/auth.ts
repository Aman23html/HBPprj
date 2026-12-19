export type AuthRole = 'admin' | 'user';

export type AuthAccount = {
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: AuthRole;
  isDemo: boolean;
};
