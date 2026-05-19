import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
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
  uid:             string;
  email:           string;
  // V2: scalar 'role' removed; use 'roles[]' array instead.
  // Kept optional for backward compat with any V1 responses still in the wild.
  role?:           ApiUserRole;
  roles:           ApiUserRole[];
  status:          ApiUserStatus;
  firstName:       string;
  lastName:        string;
  preferredLanguage?: string;
  providers?:      string[];
  phone?:          string | null;
  profilePhotoUrl: string | null;
  notificationPreferences?: { email: boolean; push: boolean };
  createdAt:       string;
  updatedAt:       string;
}

// V2 §1.9: resolve the highest-privilege role from the roles[] array.
// Priority order: super_admin > admin > g12 > leader > student > member
function toAppRole(roles: ApiUserRole[]): Role {
  if (roles.includes('super_admin')) return 'super';
  if (roles.includes('admin'))       return 'admin';
  if (roles.includes('g12'))         return 'g12';
  if (roles.includes('leader'))      return 'leader';
  if (roles.includes('student'))     return 'student';
  return 'member';
}

// ─── Password reset (public — no auth required) ──────────────────────────────

export function resetPassword(email: string): Promise<ApiResult<{ message: string }>> {
  return apiFetch<{ message: string }>('/auth/password-reset', {
    method: 'POST',
    body: { email },
    tag: 'auth.passwordReset',
  });
}

// ─── Register ────────────────────────────────────────────────────────────────

export interface RegisterPayload {
  firstName: string;
  lastName:  string;
  email:     string;
  password:  string;
}

export interface RegisterResponse {
  message: string;
}

export function registerStudent(payload: RegisterPayload): Promise<ApiResult<RegisterResponse>> {
  return apiFetch<RegisterResponse>('/auth/register', {
    method: 'POST',
    body: payload,
    tag: 'auth.register',
    redactFields: ['password'],
  });
}

// ─── Track login failure ──────────────────────────────────────────────────────

export interface TrackFailureResponse {
  locked:   boolean;
  attempts: number;
}

export async function trackLoginFailure(email: string): Promise<TrackFailureResponse> {
  try {
    const result = await apiFetch<TrackFailureResponse>('/auth/track-failure', {
      method: 'POST',
      body: { email },
      tag: 'auth.trackFailure',
    });
    return result.data;
  } catch {
    // Never let a failure-tracking error surface to the user.
    return { locked: false, attempts: 0 };
  }
}

// ─── Login ────────────────────────────────────────────────────────────────────

export interface LoginResult {
  role:    Role;
  profile: ApiUserProfile;
}

export async function loginUser(email: string, password: string): Promise<LoginResult> {
  // Step 1: Firebase sign-in — throws FirebaseError on bad credentials.
  const credential = await signInWithEmailAndPassword(auth, email, password);

  // Get the token directly from the credential — more reliable than auth.currentUser
  // on mobile where the auth state listener may not have fired yet.
  const idToken = await credential.user.getIdToken();

  // Step 2: Fetch the user's profile and role from our backend.
  // If this fails, clean up the Firebase session so we don't leave a half-signed-in state.
  let profile: ApiUserProfile;
  try {
    const result = await apiFetch<ApiUserProfile>('/me', {
      method: 'GET',
      tag: 'auth.getMe',
      token: idToken,
    });
    profile = result.data;
  } catch (err) {
    // Fallback: if GET /me returns 500 (backend crash), try reading role from Firebase
    // JWT custom claims so admins can still sign in while the backend is broken.
    if (err instanceof ApiError && (err.status >= 500 || err.code === 'UNKNOWN_ERROR')) {
      try {
        const tokenResult = await credential.user.getIdTokenResult();
        // V2 custom claims may be 'roles' (array) or legacy 'role' (scalar).
        const claimRoles = tokenResult.claims['roles'] as string[] | undefined;
        const claimRole  = tokenResult.claims['role']  as string   | undefined;
        const resolvedRoles: ApiUserRole[] = claimRoles
          ? (claimRoles as ApiUserRole[])
          : claimRole
            ? [claimRole as ApiUserRole]
            : [];

        const knownRoles: ApiUserRole[] = ['member','student','leader','g12','admin','super_admin'];
        const hasKnownRole = resolvedRoles.some((r) => knownRoles.includes(r));

        if (hasKnownRole) {
          profile = {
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
          console.warn('[auth] GET /me returned 500 — signed in via JWT claims fallback.');
        } else {
          await signOut(auth).catch(() => null);
          throw err;
        }
      } catch (innerErr) {
        await signOut(auth).catch(() => null);
        throw err;
      }
    } else {
      await signOut(auth).catch(() => null);
      throw err;
    }
  }

  // Step 3: Block access based on account status.
  // Firebase may issue a token even for pending/suspended accounts, so we
  // enforce the status check here after receiving the profile from the backend.
  if (profile.status !== 'approved') {
    await signOut(auth).catch(() => null);  // clean up Firebase session

    const messages: Record<string, string> = {
      pending_approval: 'Your account is awaiting admin approval. You will be notified by email once approved.',
      rejected:         'Your registration was not approved. Please contact support.',
      suspended:        'Your account has been suspended. Please contact support.',
    };
    const message = messages[profile.status] ?? 'Your account is not active. Please contact support.';
    const err: any = new Error(message);
    err.code   = 'ACCOUNT_NOT_APPROVED';
    err.status = profile.status;
    throw err;
  }

  // Resolve app role from the roles[] array.
  // Falls back to the scalar role field if the backend is still on V1.
  const roleArray: ApiUserRole[] = profile.roles?.length
    ? profile.roles
    : profile.role ? [profile.role] : [];

  return {
    role: toAppRole(roleArray),
    profile,
  };
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export async function logoutUser(): Promise<{ backendOk: boolean }> {
  let backendOk = false;
  try {
    await apiFetch<{ message: string }>('/auth/logout', {
      method: 'POST',
      tag: 'auth.logout',
    });
    backendOk = true;
  } catch {
    // Intentionally swallowed — Firebase signOut always runs below.
  }

  await signOut(auth).catch(() => null);
  return { backendOk };
}

// Convenience: call from any screen's sign-out button.
// Handles the full teardown: backend revoke → Firebase signOut → store reset.
export async function performLogout(): Promise<void> {
  const { backendOk } = await logoutUser();

  // Lazy import avoids circular deps (auth ← profileStore/appStore ← auth).
  const [{ useProfileStore }, { useAppStore }, { toast }] = await Promise.all([
    import('../store/profileStore'),
    import('../store/appStore'),
    import('../store/uiStore'),
  ]);

  useProfileStore.getState().clearProfile();
  useAppStore.getState().setRole('public');

  if (!backendOk) {
    // User is logged out locally; backend revocation failed (e.g. offline).
    toast.info('Signed out locally. Session will expire within 1 hour.');
  }
}
