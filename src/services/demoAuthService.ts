import type { AuthAccount, AuthRole } from '../types/auth';

type DemoAccount = {
  email: string;
  fullName: string;
  role: AuthRole;
};

const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    email: 'admin@hbplus.fit',
    fullName: 'Demo Admin',
    role: 'admin',
  },
  {
    email: 'user@hbplus.fit',
    fullName: 'Demo User',
    role: 'user',
  },
];

export async function signInWithDemoEmail(email: string): Promise<AuthAccount> {
  if (!__DEV__) {
    throw new Error('Demo accounts are only available in development.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const demoAccount = DEMO_ACCOUNTS.find((account) => account.email === normalizedEmail);

  if (!demoAccount) {
    throw new Error('Use admin@hbplus.fit or user@hbplus.fit for the development demo.');
  }

  return {
    email: demoAccount.email,
    fullName: demoAccount.fullName,
    avatarUrl: null,
    role: demoAccount.role,
    isDemo: true,
  };
}
