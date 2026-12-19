import { Redirect } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function DashboardScreen() {
  const { account, isAuthenticated, isInitializing, error, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const { width } = useWindowDimensions();

  if (isInitializing) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!isAuthenticated || !account) {
    return <Redirect href="/login" />;
  }

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
  };

  return (
    <View style={styles.page}>
      <View style={[styles.card, width >= 600 && styles.cardWide]}>
        <View style={styles.header}>
          {account.avatarUrl ? (
            <Image source={{ uri: account.avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarInitial}>
                {account.fullName.trim().charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>Welcome back</Text>
            <Text style={styles.name}>{account.fullName}</Text>
            <Text style={styles.email}>{account.email}</Text>
          </View>
        </View>
        <View
          style={[
            styles.roleBadge,
            account.role === 'admin' ? styles.adminRole : styles.userRole,
          ]}
        >
          <Text
            style={[
              styles.roleText,
              account.role === 'admin' ? styles.adminRoleText : styles.userRoleText,
            ]}
          >
            {account.role === 'admin' ? 'Admin' : 'User'}
            {account.isDemo ? ' demo' : ''}
          </Text>
        </View>
        {account.role === 'admin' ? (
          <View style={styles.adminNotice}>
            <Text style={styles.adminNoticeTitle}>Administrator access</Text>
            <Text style={styles.adminNoticeCopy}>
              {account.isDemo
                ? 'This local demo role is not verified by Supabase.'
                : 'Admin role is assigned and managed in Supabase.'}
            </Text>
          </View>
        ) : null}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <Pressable
          accessibilityRole="button"
          onPress={handleLogout}
          disabled={loggingOut}
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.logoutPressed,
            loggingOut && styles.logoutDisabled,
          ]}
        >
          {loggingOut ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.logoutText}>Log out</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F7FB',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 520,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    padding: 28,
    borderWidth: 1,
    borderColor: '#E8EDF4',
    ...Platform.select({
      web: { boxShadow: '0 12px 32px rgba(37, 99, 235, 0.10)' },
      default: {
        shadowColor: '#1E293B',
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 3,
      },
    }),
  },
  cardWide: { padding: 34 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 28 },
  avatar: { width: 72, height: 72, borderRadius: 36, marginRight: 18 },
  avatarFallback: {
    width: 72,
    height: 72,
    borderRadius: 36,
    marginRight: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DBEAFE',
  },
  avatarInitial: { color: '#2563EB', fontSize: 28, fontWeight: '800' },
  headerCopy: { flex: 1 },
  eyebrow: { color: '#64748B', fontSize: 14, marginBottom: 4 },
  name: { color: '#172033', fontSize: 24, fontWeight: '800', marginBottom: 4 },
  email: { color: '#475569', fontSize: 15 },
  roleBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 20,
  },
  adminRole: { backgroundColor: '#FEF3C7' },
  userRole: { backgroundColor: '#DBEAFE' },
  roleText: { fontSize: 13, fontWeight: '700' },
  adminRoleText: { color: '#92400E' },
  userRoleText: { color: '#1D4ED8' },
  adminNotice: {
    marginBottom: 20,
    borderRadius: 10,
    backgroundColor: '#FFFBEB',
    padding: 14,
  },
  adminNoticeTitle: { color: '#92400E', fontSize: 15, fontWeight: '700' },
  adminNoticeCopy: { color: '#A16207', fontSize: 14, marginTop: 4, lineHeight: 20 },
  errorText: {
    color: '#BE123C',
    backgroundColor: '#FFF1F2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  logoutButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#2563EB',
  },
  logoutPressed: { backgroundColor: '#1D4ED8' },
  logoutDisabled: { opacity: 0.72 },
  logoutText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F7FB',
  },
});
