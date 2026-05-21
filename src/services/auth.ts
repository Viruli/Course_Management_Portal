import {
  signInWithEmailAndPassword,
  signInWithCustomToken,
  signOut,
} from 'firebase/auth';
import { auth } from './firebase';
import { apiFetch, ApiResult, ApiError } from './api';
import type { Role } from '../data/types';

// ─── API-aligned types (do NOT use types from src/data/types.ts for these) ──

// V2 §1.9: roles are additive; a user holds multiple roles simultaneously.
export type ApiUserRole =
  | 'member'
  | 'student'
  | 'leader'
  | 'g12'
  | 'admin'
  | 'super_admin';

export type ApiUserStatus = 'pending_approval' | 'approved' | 'rejected' | 'suspended';

export interface ApiUserProfile {
  uid:              string;
  email:            string;
  // V2: scalar 'role' removed — use 'roles[]'. Kept optional for V1 fallback.
  role?:            ApiUserRole;
  roles:            ApiUserRole[];
  status:           ApiUserStatus;
  firstName:        string;
  lastName:         string;
  preferredLanguage?: string;
  providers?:       string[];
  phone?:           string | null;   // legacy — some responses still use this
  phoneNumber?:     string | null;   // canonical DB field name
  profilePhotoUrl:  string | null;
  notificationPreferences?: { email: boolean; push: boolean };
  createdAt:        string;
  updatedAt:        string;
}

// V2 §1.9: resolve the highest-privilege role from the roles[] array.
// Priority: super_admin > admin > g12 > leader > student > member
function toAppRole(roles: ApiUserRole[]): Role {
  if (roles.includes('super_admin')) return 'super';
  if (roles.includes('admin'))       return 'admin';
  if (roles.includes('g12'))         return 'g12';
  if (roles.includes('leader'))      return 'leader';
  if (roles.includes('student'))     return 'student';
  return 'member';
}

// ─── Password reset ───────────────────────────────────────────────────────────

// §2.5 — Step 1: send OTP to email (always 204, even if email unknown)
export function resetPassword(email: string): Promise<ApiResult<void>> {
  return apiFetch<void>('/auth/password-reset', {
    method: 'POST',
    body: { email },
    tag: 'auth.passwordReset',
  });
}

// §2.6 — Step 2: verify OTP and dispatch Firebase password-reset email
export function verifyPasswordResetOtp(
  email: string,
  otp:   string,
): Promise<ApiResult<void>> {
  return apiFetch<void>('/auth/password-reset/verify', {
    method: 'POST',
    body:   { email, otp },
    tag:    'auth.passwordResetVerify',
  });
}

// ─── Register ────────────────────────────────────────────────────────────────

export interface RegisterPayload {
  firstName:          string;
  lastName:           string;
  email:              string;
  password:           string;
  preferredLanguage?: 'si' | 'ta' | 'en';
}

export interface RegisterResponse {
  uid:     string;
  message: string;
}

// §2.1 — V2: creates an active Member immediately (no approval queue)
export function registerMember(payload: RegisterPayload): Promise<ApiResult<RegisterResponse>> {
  return apiFetch<RegisterResponse>('/auth/register', {
    method:      'POST',
    body:        payload,
    tag:         'auth.register',
    redactFields: ['password'],
  });
}

// Backward-compat alias — existing callers of registerStudent still work.
export const registerStudent = registerMember;

// ─── Track login failure ──────────────────────────────────────────────────────

export interface TrackFailureResponse {
  locked:   boolean;
  attempts: number;
}

export async function trackLoginFailure(email: string): Promise<TrackFailureResponse> {
  try {
    const result = await apiFetch<TrackFailureResponse>('/auth/track-failure', {
      method: 'POST',
      body:   { email },
      tag:    'auth.trackFailure',
    });
    return result.data;
  } catch {
    return { locked: false, attempts: 0 };
  }
}

// ─── Shared post-sign-in helper ───────────────────────────────────────────────

async function fetchProfileAndResolveRole(idToken: string): Promise<LoginResult> {
  const result = await apiFetch<ApiUserProfile>('/me', {
    method: 'GET',
    tag:    'auth.getMe',
    token:  idToken,
  });
  const profile = result.data;

  if (profile.status !== 'approved') {
    await signOut(auth).catch(() => null);
    const messages: Record<string, string> = {
      pending_approval: 'Your account is awaiting admin approval.',
      rejected:         'Your registration was not approved. Please contact support.',
      suspended:        'Your account has been suspended. Please contact support.',
    };
    const err: any = new Error(messages[profile.status] ?? 'Your account is not active.');
    err.code   = 'ACCOUNT_NOT_APPROVED';
    err.status = profile.status;
    throw err;
  }

  const roleArray: ApiUserRole[] = profile.roles?.length
    ? profile.roles
    : profile.role ? [profile.role] : [];

  return { role: toAppRole(roleArray), profile };
}

// ─── Login ────────────────────────────────────────────────────────────────────

export interface LoginResult {
  role:    Role;
  profile: ApiUserProfile;
}

export async function loginUser(email: string, password: string): Promise<LoginResult> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const idToken    = await credential.user.getIdToken();

  try {
    return await fetchProfileAndResolveRole(idToken);
  } catch (err) {
    // Fallback: if GET /me returns 5xx, read role from Firebase JWT custom claims
    // so admins can still sign in while the backend is down.
    if (err instanceof ApiError && (err.status >= 500 || err.code === 'UNKNOWN_ERROR')) {
      try {
        const tokenResult  = await credential.user.getIdTokenResult();
        const claimRoles   = tokenResult.claims['roles'] as string[] | undefined;
        const claimRole    = tokenResult.claims['role']  as string   | undefined;
        const resolvedRoles: ApiUserRole[] = claimRoles
          ? (claimRoles as ApiUserRole[])
          : claimRole ? [claimRole as ApiUserRole] : [];

        const knownRoles: ApiUserRole[] = ['member','student','leader','g12','admin','super_admin'];
        if (resolvedRoles.some((r) => knownRoles.includes(r))) {
          const profile: ApiUserProfile = {
            uid:             credential.user.uid,
            email:           credential.user.email ?? email,
            roles:           resolvedRoles,
            status:          'approved',
            firstName:       credential.user.displayName?.split(' ')[0]               ?? '',
            lastName:        credential.user.displayName?.split(' ').slice(1).join(' ') ?? '',
            profilePhotoUrl: credential.user.photoURL ?? null,
            createdAt:       new Date().toISOString(),
            updatedAt:       new Date().toISOString(),
          };
          console.warn('[auth] GET /me 5xx — signed in via JWT claims fallback.');
          return { role: toAppRole(resolvedRoles), profile };
        }
      } catch { /* inner error — fall through */ }
    }
    await signOut(auth).catch(() => null);
    throw err;
  }
}

// ─── Federated sign-in (Google) ───────────────────────────────────────────────

// §2.2 — Exchange a Google ID token for a Firebase session via the TCCR backend.
export async function signInWithGoogle(
  googleIdToken:     string,
  preferredLanguage?: string,
): Promise<LoginResult> {
  const result = await apiFetch<{ firebaseToken: string; uid: string; isNewUser: boolean }>(
    '/auth/federated/google',
    {
      method: 'POST',
      body:   { idToken: googleIdToken, preferredLanguage: preferredLanguage ?? 'en' },
      tag:    'auth.federatedGoogle',
    },
  );

  const credential = await signInWithCustomToken(auth, result.data.firebaseToken);
  const idToken    = await credential.user.getIdToken();

  try {
    return await fetchProfileAndResolveRole(idToken);
  } catch (err) {
    await signOut(auth).catch(() => null);
    throw err;
  }
}

// ─── Federated sign-in (Apple) ────────────────────────────────────────────────

// §2.3 — Same semantics as Google flow.
export async function signInWithApple(
  appleIdToken:      string,
  preferredLanguage?: string,
): Promise<LoginResult> {
  const result = await apiFetch<{ firebaseToken: string; uid: string; isNewUser: boolean }>(
    '/auth/federated/apple',
    {
      method: 'POST',
      body:   { idToken: appleIdToken, preferredLanguage: preferredLanguage ?? 'en' },
      tag:    'auth.federatedApple',
    },
  );

  const credential = await signInWithCustomToken(auth, result.data.firebaseToken);
  const idToken    = await credential.user.getIdToken();

  try {
    return await fetchProfileAndResolveRole(idToken);
  } catch (err) {
    await signOut(auth).catch(() => null);
    throw err;
  }
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export async function logoutUser(): Promise<{ backendOk: boolean }> {
  let backendOk = false;
  try {
    await apiFetch<void>('/auth/logout', { method: 'POST', tag: 'auth.logout' });
    backendOk = true;
  } catch { /* swallowed — Firebase signOut always runs */ }

  await signOut(auth).catch(() => null);
  return { backendOk };
}

export async function performLogout(): Promise<void> {
  // Fire-and-forget FCM deregistration before backend revoke
  // TODO: replace stub with real expo-notifications token when custom dev client available
  const { deregisterFcmToken } = await import('./profile');
  deregisterFcmToken('expo-go-stub-token');

  const { backendOk } = await logoutUser();

  const [{ useProfileStore }, { useAppStore }, { toast }] = await Promise.all([
    import('../store/profileStore'),
    import('../store/appStore'),
    import('../store/uiStore'),
  ]);

  useProfileStore.getState().clearProfile();
  useAppStore.getState().setRole('public');

  if (!backendOk) {
    toast.info('Signed out locally. Session will expire within 1 hour.');
  }
}
