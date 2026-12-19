import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { supabase } from '../config/supabase';

WebBrowser.maybeCompleteAuthSession();

function getRedirectUrl(): string {
  if (Platform.OS === 'web') {
    return typeof window !== 'undefined' ? window.location.origin : 'http://localhost:8081';
  }

  return Linking.createURL('/');
}

export async function signInWithGoogle() {
  const redirectTo = getRedirectUrl();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: Platform.OS !== 'web',
      queryParams: { prompt: 'select_account' },
    },
  });

  if (error) {
    throw error;
  }

  if (Platform.OS !== 'web' && data?.url) {
    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type === 'success' && result.url) {
      await handleAuthCallbackUrl(result.url);
    } else if (result.type === 'cancel') {
      throw new Error('Google sign-in was cancelled.');
    } else {
      throw new Error('Unable to complete Google sign-in.');
    }
  }
}

export async function handleAuthCallbackUrl(url: string): Promise<void> {
  const parsed = Linking.parse(url);
  const queryParams = parsed.queryParams ?? {};
  const code = typeof queryParams.code === 'string' ? queryParams.code : null;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      throw error;
    }
  }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }
}
