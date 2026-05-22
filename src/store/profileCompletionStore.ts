// In-memory store for profile fields that are not yet wired to the backend
// (gender, address, educational qualifications) plus a locally-picked photo
// that has not been uploaded yet. Lives entirely on the frontend so the
// student-request profile-completeness gate can function without any API
// changes. When the backend adds these fields to GET /me, the completeness
// check can read from apiProfile first and fall back to this store.

import { create } from 'zustand';

export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';

export interface QualificationFile {
  uri:       string;
  name:      string;
  size?:     number;
  mimeType?: string;
}

export interface CompletionDraft {
  photoUri:                      string | null;
  gender:                        Gender | null;
  address:                       string | null;
  educationalQualificationsFile: QualificationFile | null;
}

interface State extends CompletionDraft {
  setDraft: (patch: Partial<CompletionDraft>) => void;
  clear:    () => void;
}

export const useProfileCompletionStore = create<State>((set) => ({
  photoUri:                      null,
  gender:                        null,
  address:                       null,
  educationalQualificationsFile: null,
  setDraft: (patch) => set((s) => ({ ...s, ...patch })),
  clear:    () => set({
    photoUri:                      null,
    gender:                        null,
    address:                       null,
    educationalQualificationsFile: null,
  }),
}));
