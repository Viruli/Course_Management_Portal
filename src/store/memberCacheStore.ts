/**
 * Simple in-memory cache: uid → user display info.
 * Populated when leaders/G12 add members (they can see names during search).
 * Used when displaying cell members where GET /users/:uid is 403 for non-admin.
 */
import { create } from 'zustand';

export interface CachedMember {
  uid:          string;
  firstName:    string;
  lastName:     string;
  email:        string;
  phone?:       string | null;
  photoUrl?:    string | null;
  role?:        string;
}

interface State {
  cache: Record<string, CachedMember>;
  put:   (member: CachedMember) => void;
  putMany: (members: CachedMember[]) => void;
  get:   (uid: string) => CachedMember | undefined;
}

export const useMemberCache = create<State>((set, get) => ({
  cache: {},

  put: (member) =>
    set((s) => ({ cache: { ...s.cache, [member.uid]: member } })),

  putMany: (members) =>
    set((s) => {
      const next = { ...s.cache };
      members.forEach((m) => { next[m.uid] = m; });
      return { cache: next };
    }),

  get: (uid) => get().cache[uid],
}));
