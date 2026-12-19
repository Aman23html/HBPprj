import { Redirect } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { GoogleLoginButton } from '../components/GoogleLoginButton';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../config/supabase';
import { signInWithGoogle } from '../services/authService';
import { isAllowedEmail } from '../utils/domainValidation';

export default function LoginScreen() {
  const {
    isAuthenticated,
    isInitializing,
    isSigningIn,
    setIsSigningIn,
    error,
    setError,
    signInWithDemo,
  } = useAuth();
  const [authBusy, setAuthBusy] = useState(false);
  const [email, setEmail] = useState('');
  const { width } = useWindowDimensions();

  if (!isInitializing && isAuthenticated) {
    return <Redirect href="/dashboard" />;
  }

  const handleLogin = async () => {
    if (!isSupabaseConfigured) {
      setError('Supabase is not configured. Add the environment variables to continue.');
      return;
    }

    setAuthBusy(true);
    setIsSigningIn(true);
    setError(null);

    try {
      await signInWithGoogle();
    } catch (signInError) {
      setError(
        signInError instanceof Error
          ? signInError.message
          : 'Google authentication failed. Please try again.',
      );
    } finally {
      setAuthBusy(false);
      setIsSigningIn(false);
    }
  };

  const handleDemoLogin = async () => {
    if (!email.trim()) {
      setError('Enter a demo email address to continue.');
      return;
    }

    if (!isAllowedEmail(email)) {
      setError('Access restricted. Please login using your official domain email.');
      return;
    }

    setAuthBusy(true);
    setIsSigningIn(true);
    setError(null);

    try {
      await signInWithDemo(email);
    } catch (signInError) {
      setError(
        signInError instanceof Error
          ? signInError.message
          : 'Demo sign-in failed. Please try again.',
      );
    } finally {
      setAuthBusy(false);
      setIsSigningIn(false);
    }
  };

  if (isInitializing) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        className="flex-1 bg-slate-50"
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View
          className={`w-full max-w-[440px] items-center rounded-[18px] border border-slate-200 bg-white py-9 shadow-lg ${
            width >= 600 ? 'px-[42px]' : 'px-7'
          }`}
        >
          <View className="mb-[18px] h-16 w-16 items-center justify-center rounded-xl bg-blue-600">
            <Text className="text-[22px] font-extrabold text-white">HB</Text>
          </View>
          <Text className="mb-2 text-[28px] font-extrabold text-slate-800">HB Plus</Text>
          <Text className="mb-6 max-w-[340px] text-center text-[15px] leading-[22px] text-slate-500">
            Sign in with your @hbplus.fit account.
          </Text>
          {error ? (
            <View className="mb-4 w-full max-w-[380px] rounded-[10px] border border-rose-200 bg-rose-50 px-[14px] py-3">
              <Text className="text-center leading-5 text-rose-700">{error}</Text>
            </View>
          ) : null}

          <GoogleLoginButton onPress={handleLogin} loading={authBusy || isSigningIn} />

          {(globalThis as typeof globalThis & { __DEV__?: boolean }).__DEV__ === true ? (
            <View className="mt-5 w-full max-w-[380px] rounded-[10px] bg-slate-50 p-3">
              <Text className="mb-1 font-semibold text-slate-700">
                Development-only email test
              </Text>
              <Text className="text-xs leading-5 text-slate-500">
                Admin: admin@hbplus.fit
                {'\n'}
                User: user@hbplus.fit
                {'\n'}
                Email-only demo; it does not verify a Google account or access Supabase.
              </Text>
              <TextInput
                accessibilityLabel="Demo email address"
                autoCapitalize="none"
                autoCorrect={false}
                className="mt-3 min-h-12 rounded-[10px] border border-slate-300 bg-white px-3 text-base text-slate-800"
                keyboardType="email-address"
                onChangeText={setEmail}
                placeholder="admin@hbplus.fit"
                placeholderTextColor="#94A3B8"
                value={email}
              />
              <Pressable
                accessibilityRole="button"
                className={`mt-3 min-h-11 items-center justify-center rounded-[10px] bg-blue-600 ${
                  authBusy || isSigningIn ? 'opacity-70' : 'active:bg-blue-700'
                }`}
                disabled={authBusy || isSigningIn}
                onPress={handleDemoLogin}
              >
                <Text className="font-semibold text-white">Check demo email</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
