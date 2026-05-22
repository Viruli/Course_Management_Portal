// Google federated sign-in via expo-auth-session (Expo Go-compatible).
//
// Flow:
//   1. expo-auth-session opens the Google OAuth dialog and returns an ID token
//   2. We POST that token to /auth/federated/google (see signInWithGoogle in auth.ts)
//   3. Backend returns a Firebase custom token; we exchange it for a Firebase session
//
// The "Continue with Google" buttons on SignIn/SignUp call useGoogleSignIn() and
// invoke the returned signIn() function.
//
// Requires EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in .env. iOS/Android client IDs are
// optional but recommended for native redirect handling.

import { useCallback } from 'react';
import { Platform } from 'react-native';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { signInWithGoogle, type LoginResult } from './auth';

// Required at module load so the browser auth flow can complete its redirect
// without needing a deep-link listener in the app.
WebBrowser.maybeCompleteAuthSession();

// Sentinel error thrown when the user dismisses the Google dialog. Screens can
// check for this to silently swallow cancellations (no error toast).
export const GOOGLE_SIGN_IN_CANCELLED = 'GOOGLE_SIGN_IN_CANCELLED';

// Placeholder fed to Google.useAuthRequest when the real env var is missing.
// `expo-auth-session` runs `invariant(typeof clientId === 'string')` inside a
// useMemo at hook construction; passing undefined throws a render error and
// crashes the screen. Passing this stub lets the hook construct, after which
// our own `isConfigured` gate prevents the broken flow from actually firing.
const STUB_CLIENT_ID = 'unset.apps.googleusercontent.com';

const WEB_CLIENT_ID     = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const IOS_CLIENT_ID     = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
const ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;

// Required env var for the platform we're currently running on. Computed once
// at module load — env vars are baked in at build time, never change at runtime.
const PLATFORM_CLIENT_ID = Platform.select({
  ios:     IOS_CLIENT_ID,
  android: ANDROID_CLIENT_ID,
  default: WEB_CLIENT_ID,
});

const IS_CONFIGURED = !!PLATFORM_CLIENT_ID;

// Dev-only override: set EXPO_PUBLIC_GOOGLE_DEV_FORCE_ENABLED=true in .env to
// force the Google button into the enabled state for layout/click testing even
// when the platform's client ID env var is missing. Tapping the button still
// throws the "not configured" error (surfaced as a toast by the screens), no
// real OAuth attempt is made. Strip this flag before shipping production.
const DEV_FORCE_ENABLED = process.env.EXPO_PUBLIC_GOOGLE_DEV_FORCE_ENABLED === 'true';

export function useGoogleSignIn() {
  const [request, , promptAsync] = Google.useAuthRequest({
    webClientId:     WEB_CLIENT_ID     || STUB_CLIENT_ID,
    iosClientId:     IOS_CLIENT_ID     || STUB_CLIENT_ID,
    androidClientId: ANDROID_CLIENT_ID || STUB_CLIENT_ID,
  });

  const signIn = useCallback(
    async (preferredLanguage: string = 'en'): Promise<LoginResult> => {
      if (!IS_CONFIGURED) {
        const varName = Platform.select({
          ios:     'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID',
          android: 'EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID',
          default: 'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID',
        });
        throw new Error(`Google sign-in is not configured for this platform. Set ${varName} in .env and restart Metro with --clear.`);
      }
      if (!request) {
        throw new Error('Google sign-in is still initialising. Try again in a moment.');
      }

      const result = await promptAsync();

      if (result.type === 'cancel' || result.type === 'dismiss') {
        throw new Error(GOOGLE_SIGN_IN_CANCELLED);
      }
      if (result.type !== 'success') {
        throw new Error('Google sign-in failed. Please try again.');
      }

      // Google's OAuth response carries the ID token under params.id_token for
      // the implicit/hybrid flow used by expo-auth-session's Google provider.
      const idToken =
        (result.params as { id_token?: string } | undefined)?.id_token ??
        result.authentication?.idToken;

      if (!idToken) {
        throw new Error('Google did not return an ID token.');
      }

      return signInWithGoogle(idToken, preferredLanguage);
    },
    [promptAsync, request],
  );

  return { ready: (IS_CONFIGURED || DEV_FORCE_ENABLED) && !!request, signIn };
}
