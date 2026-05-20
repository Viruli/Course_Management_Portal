import { create } from 'zustand';
import {
  ApiAdminRoleRequest,
  listRoleRequests,
  approveRoleRequest,
  rejectRoleRequest,
} from '../services/roleRequests';
import {
  ApiRegistration,
  BulkApproveResult,
  bulkApproveRegistrations as apiBulkApprove,
} from '../services/registrations';
import {
  ApiAdminEnrollment,
  listAdminEnrollments,
  approveEnrollment as apiApproveEnr,
  rejectEnrollment as apiRejectEnr,
} from '../services/enrollments';
import { toast } from './uiStore';

type RegistrationStatus = 'pending' | 'approved' | 'rejected';

interface State {
  // ─── Registrations ──────────────────────────────────────────────────────────
  // Stored per-status so switching tabs doesn't overwrite other tabs' counts
  registrationsByStatus: Record<RegistrationStatus, ApiRegistration[]>;
  loadingRegistrations:  boolean;

  // Convenience getter for the current status slice
  registrations:         ApiRegistration[];   // kept for backward compat — same as registrationsByStatus.pending by default

  fetchRegistrations:         (status: RegistrationStatus, q?: string) => Promise<void>;
  approveRegistration:        (id: string) => Promise<void>;
  rejectRegistration:         (id: string, reason?: string) => Promise<void>;
  bulkApproveAllRegistrations: () => Promise<{ approved: number; failed: number }>;

  // ─── Enrollments ────────────────────────────────────────────────────────────
  enrolments:        ApiAdminEnrollment[];
  loadingEnrolments: boolean;

  fetchEnrollments:    (status?: string) => Promise<void>;
  approveEnrolment:    (id: string) => Promise<void>;
  rejectEnrolment:     (id: string, reason?: string) => Promise<void>;
  approveAllEnrolments: () => Promise<{ approved: number; failed: number }>;
}

export const useApprovalsStore = create<State>((set, get) => ({
  // ─── Registrations ────────────────────────────────────────────────────────

  registrationsByStatus: { pending: [], approved: [], rejected: [] },
  registrations:         [],   // alias to pending slice for backward compat
  loadingRegistrations:  false,

  fetchRegistrations: async (status, q) => {
    set({ loadingRegistrations: true });
    try {
      // V2: student role requests live at GET /role-requests (§5.3)
      const result = await listRoleRequests({ status, search: q, limit: 50 });
      const raw    = result.data as any;
      const items: ApiAdminRoleRequest[] = Array.isArray(raw)
        ? raw
        : (raw?.items ?? []);

      // Map V2 role request → ApiRegistration shape so the UI renders unchanged.
      // Backend embeds requester details — field names vary; cover all patterns.
      const mapped: ApiRegistration[] = items.map((r) => {
        const raw     = r as any;
        // Nested object variants: { user: {...} } or { requester: {...} }
        const nested  = raw.user ?? raw.requester ?? raw.member ?? {};
        // Flat name variants
        const fullName   = raw.requesterName  ?? raw.userName ?? nested.name  ?? '';
        const firstName  = raw.firstName  ?? nested.firstName  ?? nested.first_name  ?? fullName.split(' ')[0]  ?? '';
        const lastName   = raw.lastName   ?? nested.lastName   ?? nested.last_name   ?? fullName.split(' ').slice(1).join(' ') ?? '';
        const email      = raw.email      ?? nested.email      ?? raw.requesterEmail ?? raw.userEmail ?? '';
        return {
          id:          r.id,
          studentUid:  r.requesterUid,
          firstName,
          lastName,
          email,
          state:       r.status,   // V2 'status' → V1 'state' for UI compat
          submittedAt: r.createdAt,
        };
      });

      set((s) => ({
        registrationsByStatus: {
          ...s.registrationsByStatus,
          [status]: mapped,
        },
        registrations: status === 'pending' ? mapped : s.registrations,
      }));
    } catch {
      toast.error('Failed to load student requests. Please try again.');
    } finally {
      set({ loadingRegistrations: false });
    }
  },

  approveRegistration: async (id) => {
    try {
      await approveRoleRequest(id);
      set((s) => ({
        registrationsByStatus: {
          ...s.registrationsByStatus,
          pending: s.registrationsByStatus.pending.filter((r) => r.id !== id),
        },
        registrations: s.registrations.filter((r) => r.id !== id),
      }));
    } catch (err: any) {
      if (err?.code === 'INVALID_STATE') {
        toast.error('This request has already been processed.');
        get().fetchRegistrations('pending');
      } else {
        throw err;
      }
    }
  },

  rejectRegistration: async (id, reason) => {
    try {
      await rejectRoleRequest(id, reason);
      set((s) => ({
        registrationsByStatus: {
          ...s.registrationsByStatus,
          pending: s.registrationsByStatus.pending.filter((r) => r.id !== id),
        },
        registrations: s.registrations.filter((r) => r.id !== id),
      }));
    } catch (err: any) {
      if (err?.code === 'INVALID_STATE') {
        toast.error('This request has already been processed.');
        get().fetchRegistrations('pending');
      } else {
        throw err;
      }
    }
  },

  bulkApproveAllRegistrations: async () => {
    const ids = get().registrationsByStatus.pending.map((r) => r.id);

    if (ids.length === 0) return { approved: 0, failed: 0 };

    let totalApproved = 0;
    let totalFailed   = 0;

    // API allows max 50 per call — chunk if needed
    for (let i = 0; i < ids.length; i += 50) {
      const chunk = ids.slice(i, i + 50);
      try {
        const result = await apiBulkApprove(chunk);
        totalApproved += result.data.approved.length;
        totalFailed   += result.data.failed.length;
        // Remove approved items from pending bucket
        const approvedSet = new Set(result.data.approved);
        set((s) => ({
          registrationsByStatus: {
            ...s.registrationsByStatus,
            pending: s.registrationsByStatus.pending.filter((r) => !approvedSet.has(r.id)),
          },
          registrations: s.registrations.filter((r) => !approvedSet.has(r.id)),
        }));
      } catch {
        totalFailed += chunk.length;
      }
    }

    return { approved: totalApproved, failed: totalFailed };
  },

  // ─── Enrollments ──────────────────────────────────────────────────────────

  enrolments: [
    {
      id: 'mock-enr-1', studentUid: 'mock-uid-1', courseId: 'mock-crs-1',
      state: 'pending' as const, reason: null, approvedAt: null, rejectedAt: null, withdrawnAt: null,
      createdAt: '2026-05-17T08:30:00Z', updatedAt: '2026-05-17T08:30:00Z',
      studentName: 'Anjali Silva', studentEmail: 'anjali.silva@tccr.lk',
      courseTitle: 'New Believer Foundation', batchName: 'June 2026 Batch',
      submittedAt: '2026-05-17T08:30:00Z',
    },
    {
      id: 'mock-enr-2', studentUid: 'mock-uid-2', courseId: 'mock-crs-2',
      state: 'pending' as const, reason: null, approvedAt: null, rejectedAt: null, withdrawnAt: null,
      createdAt: '2026-05-16T14:10:00Z', updatedAt: '2026-05-16T14:10:00Z',
      studentName: 'Pradeep De Silva', studentEmail: 'pradeep@tccr.lk',
      courseTitle: 'Discipleship Track — Level 1', batchName: 'May 2026 Batch',
      submittedAt: '2026-05-16T14:10:00Z',
    },
    {
      id: 'mock-enr-3', studentUid: 'mock-uid-3', courseId: 'mock-crs-1',
      state: 'approved' as const, reason: null, approvedAt: '2026-05-15T10:00:00Z', rejectedAt: null, withdrawnAt: null,
      createdAt: '2026-05-14T09:00:00Z', updatedAt: '2026-05-15T10:00:00Z',
      studentName: 'Kavindi Bandara', studentEmail: 'kavindi@tccr.lk',
      courseTitle: 'New Believer Foundation', batchName: 'June 2026 Batch',
      submittedAt: '2026-05-14T09:00:00Z',
    },
    {
      id: 'mock-enr-4', studentUid: 'mock-uid-4', courseId: 'mock-crs-3',
      state: 'rejected' as const, reason: 'Prerequisites not yet completed.', approvedAt: null, rejectedAt: '2026-05-13T11:30:00Z', withdrawnAt: null,
      createdAt: '2026-05-12T07:45:00Z', updatedAt: '2026-05-13T11:30:00Z',
      studentName: 'Ruwan Perera', studentEmail: 'ruwan@tccr.lk',
      courseTitle: 'Leadership Formation', batchName: 'July 2026 Batch',
      submittedAt: '2026-05-12T07:45:00Z',
    },
  ],
  loadingEnrolments: false,

  fetchEnrollments: async (_status) => {
    // NOTE: Backend returns 500 when status filter is passed via query param.
    // Fetching without filter and filtering client-side by e.state field instead.
    set({ loadingEnrolments: true });
    try {
      const result = await listAdminEnrollments({ limit: 50 });
      set({ enrolments: result.data.items });
    } catch {
      toast.error('Failed to load enrolments. Please try again.');
    } finally {
      set({ loadingEnrolments: false });
    }
  },

  approveEnrolment: async (id) => {
    try {
      await apiApproveEnr(id);
      set((s) => ({ enrolments: s.enrolments.filter((e) => e.id !== id) }));
    } catch (err: any) {
      if (err?.code === 'INVALID_STATE') {
        toast.error('This enrolment has already been processed.');
        get().fetchEnrollments('pending');
      } else {
        throw err;
      }
    }
  },

  rejectEnrolment: async (id, reason) => {
    try {
      await apiRejectEnr(id, reason);
      set((s) => ({ enrolments: s.enrolments.filter((e) => e.id !== id) }));
    } catch (err: any) {
      if (err?.code === 'INVALID_STATE') {
        toast.error('This enrolment has already been processed.');
        get().fetchEnrollments('pending');
      } else {
        throw err;
      }
    }
  },

  approveAllEnrolments: async () => {
    const pending = get().enrolments.filter((e) => e.state === 'pending');
    let approved = 0;
    let failed   = 0;

    for (const e of pending) {
      try {
        await apiApproveEnr(e.id);
        set((s) => ({ enrolments: s.enrolments.filter((x) => x.id !== e.id) }));
        approved++;
      } catch {
        failed++;
      }
    }

    return { approved, failed };
  },
}));
