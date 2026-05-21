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
import { getUserById } from '../services/userManagement';
import { getCourseById } from '../services/courses';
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

      // Extract name/email from whatever the backend embeds (many field names seen)
      function extractUserInfo(r: any): { firstName: string; lastName: string; email: string } {
        const nested   = r.user ?? r.requester ?? r.member ?? {};
        const fullName = r.requesterName ?? r.userName ?? nested.name ?? '';
        return {
          firstName: r.firstName ?? nested.firstName ?? nested.first_name ?? fullName.split(' ')[0] ?? '',
          lastName:  r.lastName  ?? nested.lastName  ?? nested.last_name  ?? fullName.split(' ').slice(1).join(' ') ?? '',
          email:     r.email     ?? nested.email     ?? r.requesterEmail  ?? r.userEmail ?? '',
        };
      }

      // First pass — build from embedded data
      let mapped: ApiRegistration[] = items.map((r) => {
        const { firstName, lastName, email } = extractUserInfo(r as any);
        return {
          id:          r.id,
          studentUid:  r.requesterUid,
          firstName,
          lastName,
          email,
          state:       r.status as any,
          submittedAt: r.createdAt,
        };
      });

      // Second pass — for items still missing name/email, fetch GET /users/:uid
      const missing = mapped.filter((m) => !m.firstName && !m.email);
      if (missing.length > 0) {
        const userResults = await Promise.allSettled(
          missing.map((m) => getUserById(m.studentUid)),
        );
        userResults.forEach((res, i) => {
          if (res.status !== 'fulfilled') return;
          const u   = res.value.data;
          const idx = mapped.findIndex((m) => m.id === missing[i].id);
          if (idx === -1) return;
          mapped = mapped.map((m, j) =>
            j === idx
              ? { ...m, firstName: u.firstName, lastName: u.lastName, email: u.email }
              : m,
          );
        });
      }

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

  enrolments:        [],   // populated from GET /enrollments (V2 §11.4)
  loadingEnrolments: false,

  fetchEnrollments: async (_status) => {
    set({ loadingEnrolments: true });
    try {
      // Fetch all three status buckets in parallel — a single unfiltered call
      // may omit pending items on some backends (default filter behaviour).
      const [pendingRes, approvedRes, rejectedRes] = await Promise.allSettled([
        listAdminEnrollments({ limit: 50, status: 'pending'  }),
        listAdminEnrollments({ limit: 50, status: 'approved' }),
        listAdminEnrollments({ limit: 50, status: 'rejected' }),
      ]);

      function extract(res: PromiseSettledResult<any>, fallbackState: string): ApiAdminEnrollment[] {
        if (res.status !== 'fulfilled') return [];
        const raw = res.value.data as any;
        const arr: any[] = Array.isArray(raw) ? raw : (raw?.items ?? raw?.enrollments ?? []);
        return arr.map((e: any) => ({
          ...e,
          studentUid: e.studentUid ?? e.userUid ?? '',
          state:      (e.state ?? e.status ?? fallbackState).toLowerCase(),
        }));
      }

      let items: ApiAdminEnrollment[] = [
        ...extract(pendingRes,  'pending'),
        ...extract(approvedRes, 'approved'),
        ...extract(rejectedRes, 'rejected'),
      ];

      // Deduplicate by id (in case backend returned an item in multiple buckets)
      const seen = new Set<string>();
      items = items.filter((e) => {
        if (seen.has(e.id)) return false;
        seen.add(e.id);
        return true;
      });

      // For items missing studentName/email, batch-fetch from GET /users/:uid
      const missing = items.filter((e) => !e.studentName && !e.studentEmail && e.studentUid);
      if (missing.length > 0) {
        const userResults = await Promise.allSettled(
          missing.map((e) => getUserById(e.studentUid)),
        );
        userResults.forEach((res, i) => {
          if (res.status !== 'fulfilled') return;
          const u   = res.value.data;
          const idx = items.findIndex((e) => e.id === missing[i].id);
          if (idx !== -1) {
            items[idx] = {
              ...items[idx],
              studentName:  `${u.firstName} ${u.lastName}`.trim(),
              studentEmail: u.email,
            };
          }
        });
      }

      // Third pass — fetch course titles for items missing courseTitle
      const missingCourse = items.filter(
        (e) => !e.courseTitle && !e.courseName && e.courseId,
      );
      if (missingCourse.length > 0) {
        // Deduplicate courseIds so we don't call the same course twice
        const uniqueCourseIds = [...new Set(missingCourse.map((e) => e.courseId))];
        const courseResults   = await Promise.allSettled(
          uniqueCourseIds.map((id) => getCourseById(id)),
        );
        const courseMap: Record<string, string> = {};
        courseResults.forEach((res, i) => {
          if (res.status === 'fulfilled') {
            const c = res.value.data as any;
            courseMap[uniqueCourseIds[i]] = c.title ?? c.name ?? '';
          }
        });
        items = items.map((e) =>
          courseMap[e.courseId]
            ? { ...e, courseTitle: courseMap[e.courseId] }
            : e,
        );
      }

      set({ enrolments: items });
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
