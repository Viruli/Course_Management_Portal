import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Check, X, Clock, CheckCheck, GraduationCap, BookOpen, CalendarDays } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Tabs } from '../../components/Tabs';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { RejectReasonModal } from '../../components/RejectReasonModal';
import { DebugPanel } from '../../components/DebugPanel';
import { useApprovalsStore } from '../../store/approvalsStore';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

type QueueTab   = 'student' | 'enrolments';
type FilterStatus = 'pending' | 'approved' | 'rejected';
type RejectKind   = 'student' | 'enrolment';

export function ApprovalsScreen() {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  // ── Queue tab ──────────────────────────────────────────────────────────────
  const [queueTab, setQueueTab] = useState<QueueTab>('student');

  // ── Student-role registrations ────────────────────────────────────────────
  const registrationsByStatus      = useApprovalsStore((s) => s.registrationsByStatus);
  const loadingRegistrations       = useApprovalsStore((s) => s.loadingRegistrations);
  const fetchRegistrations         = useApprovalsStore((s) => s.fetchRegistrations);
  const approveRegistration        = useApprovalsStore((s) => s.approveRegistration);
  const rejectRegistration         = useApprovalsStore((s) => s.rejectRegistration);
  const bulkApproveAllRegistrations = useApprovalsStore((s) => s.bulkApproveAllRegistrations);

  // ── Enrolments (course enrolment requests) ────────────────────────────────
  const enrolments          = useApprovalsStore((s) => s.enrolments);
  const loadingEnrolments   = useApprovalsStore((s) => s.loadingEnrolments);
  const fetchEnrollments    = useApprovalsStore((s) => s.fetchEnrollments);
  const approveEnrolment    = useApprovalsStore((s) => s.approveEnrolment);
  const rejectEnrolment     = useApprovalsStore((s) => s.rejectEnrolment);
  const approveAllEnrolments = useApprovalsStore((s) => s.approveAllEnrolments);

  const [enrFilter,    setEnrFilter]    = useState<FilterStatus>('pending');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<{ id: string; name: string; kind: RejectKind } | null>(null);

  // Refetch BOTH queues on every focus
  useFocusEffect(
    useCallback(() => {
      fetchRegistrations('pending');
      fetchEnrollments();
    }, [fetchRegistrations, fetchEnrollments]),
  );

  // Also refetch enrollments whenever the admin switches to the enrolments tab
  useEffect(() => {
    if (queueTab === 'enrolments') fetchEnrollments();
  }, [queueTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const enrCounts = useMemo(() => ({
    pending:  enrolments.filter((e) => e.state === 'pending').length,
    approved: enrolments.filter((e) => e.state === 'approved').length,
    rejected: enrolments.filter((e) => e.state === 'rejected').length,
  }), [enrolments]);

  const filteredEnr = useMemo(
    () => enrolments.filter((e) => e.state === enrFilter),
    [enrolments, enrFilter],
  );

  const handleApproveEnrolment = async (id: string, name: string, course: string) => {
    setProcessingId(id);
    try {
      await approveEnrolment(id);
      toast.success(`Approved ${name} → ${course}.`);
    } catch { toast.error('Could not approve. Please try again.'); }
    finally  { setProcessingId(null); }
  };

  const handleApproveStudent = async (id: string, name: string) => {
    setProcessingId(id);
    try {
      await approveRegistration(id);
      toast.success(`Approved ${name}'s student request.`);
    } catch { toast.error('Could not approve. Please try again.'); }
    finally  { setProcessingId(null); }
  };

  const handleRejectConfirm = async (reason?: string) => {
    if (!rejectTarget) return;
    const { id, name, kind } = rejectTarget;
    setRejectTarget(null);
    setProcessingId(id);
    try {
      if (kind === 'student') {
        await rejectRegistration(id, reason);
        toast.success(`Rejected ${name}'s student request.`);
      } else {
        await rejectEnrolment(id, reason);
        toast.success(`Rejected ${name}'s enrolment.`);
      }
    } catch { toast.error('Could not reject. Please try again.'); }
    finally  { setProcessingId(null); }
  };

  const handleBulkApproveEnrolments = async () => {
    if (enrCounts.pending === 0) { toast.info('No pending enrolments to approve.'); return; }
    const { approved, failed } = await approveAllEnrolments();
    if (failed === 0) toast.success(`${approved} enrolment${approved === 1 ? '' : 's'} approved.`);
    else toast.info(`${approved} approved. ${failed} failed.`);
  };

  const handleBulkApproveStudents = async () => {
    const { approved, failed } = await bulkApproveAllRegistrations();
    if (approved === 0 && failed === 0) {
      toast.info('No pending student requests to approve.');
    } else if (failed === 0) {
      toast.success(`${approved} request${approved === 1 ? '' : 's'} approved.`);
    } else {
      toast.info(`${approved} approved. ${failed} failed — they may have already been processed.`);
    }
  };

  const studentReqs = registrationsByStatus.pending;
  const totalPending = studentReqs.length + enrCounts.pending;

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Approvals"
        subtitle={`${totalPending} pending`}
      />

      {/* Top-level queue tab switcher */}
      <View style={styles.queueTabBar}>
        <TabPill
          label="Student requests"
          count={studentReqs.length}
          active={queueTab === 'student'}
          onPress={() => setQueueTab('student')}
          colors={colors}
        />
        <TabPill
          label="Enrolments"
          count={enrCounts.pending}
          active={queueTab === 'enrolments'}
          onPress={() => setQueueTab('enrolments')}
          colors={colors}
        />
      </View>

      {/* ── Student requests pane ─────────────────────────────────────────── */}
      {queueTab === 'student' && (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          {studentReqs.length > 1 && (
            <Button
              variant="secondary" size="sm"
              leftIcon={<CheckCheck size={14} color={colors.primary} />}
              onPress={handleBulkApproveStudents}
            >
              Approve all
            </Button>
          )}

          {loadingRegistrations ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: 32 }} />
          ) : studentReqs.length === 0 ? (
            <EmptyState icon="CheckCheck" title="All caught up!" body="No pending student requests right now." />
          ) : (
            <View style={{ gap: 10 }}>
              {studentReqs.map((r) => {
                const name = `${r.firstName} ${r.lastName}`.trim() || r.email;
                const isProcessing = processingId === r.id;
                const submitted = new Date(r.submittedAt).toLocaleDateString();
                return (
                  <View key={r.id} style={styles.card}>
                    <View style={styles.cardHead}>
                      <Avatar size={46} name={name} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.name}>{name}</Text>
                        <Text style={styles.email}>{r.email}</Text>
                        <View style={styles.pillRow}>
                          <View style={styles.pill}><Text style={styles.pillText}>Submitted {submitted}</Text></View>
                        </View>
                      </View>
                      <Badge tone="warning" icon={<Clock size={11} color={colors.warning} />}>Pending</Badge>
                    </View>
                    <View style={styles.reqInfo}>
                      <GraduationCap size={14} color={colors.bodyGreen} />
                      <Text style={styles.reqInfoText}>Requesting student status to join Bible School</Text>
                    </View>
                    <View style={styles.actions}>
                      <View style={{ flex: 1 }}>
                        <Button
                          variant="secondary" size="sm" full
                          leftIcon={<X size={14} color={colors.primary} />}
                          disabled={isProcessing}
                          onPress={() => setRejectTarget({ id: r.id, name, kind: 'student' })}
                        >Reject</Button>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Button
                          size="sm" full
                          leftIcon={<Check size={14} color={colors.white} />}
                          disabled={isProcessing}
                          onPress={() => handleApproveStudent(r.id, name)}
                        >
                          {isProcessing ? 'Approving…' : 'Approve'}
                        </Button>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
          <DebugPanel tags={['roleRequests.list', 'roleRequests.approve', 'roleRequests.reject']} title="Student requests debug" />
        </ScrollView>
      )}

      {/* ── Enrolments pane ───────────────────────────────────────────────── */}
      {queueTab === 'enrolments' && (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <Tabs
            items={[
              { id: 'pending',  label: 'Pending',  count: enrCounts.pending  },
              { id: 'approved', label: 'Approved', count: enrCounts.approved },
              { id: 'rejected', label: 'Rejected', count: enrCounts.rejected },
            ]}
            active={enrFilter}
            onChange={(id) => setEnrFilter(id as FilterStatus)}
          />

          {enrFilter === 'pending' && filteredEnr.length > 0 ? (
            <Button
              variant="secondary" size="sm"
              leftIcon={<CheckCheck size={14} color={colors.primary} />}
              onPress={handleBulkApproveEnrolments}
            >
              Approve all pending
            </Button>
          ) : null}

          <DebugPanel tags={['enrollments.list']} title="Enrollments debug" />

          {loadingEnrolments ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: 32 }} />
          ) : filteredEnr.length === 0 ? (
            <EmptyState
              icon="CheckCheck"
              title={enrFilter === 'pending' ? 'All caught up!' : `No ${enrFilter} enrolments`}
              body={enrFilter === 'pending' ? 'No pending enrolments right now.' : `Enrolments you've ${enrFilter === 'approved' ? 'approved' : 'rejected'} show up here.`}
            />
          ) : (
            <View style={{ gap: 10 }}>
              {filteredEnr.map((e) => {
                const isProcessing  = processingId === e.id;
                const displayName   = e.studentName  ?? `User ${e.studentUid.slice(0, 8)}…`;
                const displayEmail  = e.studentEmail ?? '';
                const displayCourse = e.courseTitle  ?? `Course ${e.courseId.slice(0, 8)}…`;
                const displayBatch  = e.batchName    ?? null;
                const displayDate   = new Date(e.submittedAt ?? e.createdAt).toLocaleDateString();
                return (
                  <View key={e.id} style={styles.card}>
                    {/* Student row */}
                    <View style={styles.cardHead}>
                      <Avatar size={42} name={displayName} variant="dark" />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.name}>{displayName}</Text>
                        {displayEmail ? <Text style={styles.email}>{displayEmail}</Text> : null}
                      </View>
                      {e.state === 'pending'  && <Badge tone="warning" icon={<Clock size={11} color={colors.warning} />}>Pending</Badge>}
                      {e.state === 'approved' && <Badge tone="success">Approved</Badge>}
                      {e.state === 'rejected' && <Badge tone="error">Rejected</Badge>}
                    </View>

                    {/* Course + batch + date info strip */}
                    <View style={styles.infoStrip}>
                      <View style={styles.infoRow}>
                        <View style={styles.infoIcon}>
                          <BookOpen size={13} color={colors.accent} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.infoLabel}>Course</Text>
                          <Text style={styles.infoValue} numberOfLines={1}>{displayCourse}</Text>
                        </View>
                      </View>
                      {displayBatch ? (
                        <View style={[styles.infoRow, styles.infoRowBorder]}>
                          <View style={styles.infoIcon}>
                            <CalendarDays size={13} color={colors.accent} />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.infoLabel}>Batch</Text>
                            <Text style={styles.infoValue} numberOfLines={1}>{displayBatch}</Text>
                          </View>
                        </View>
                      ) : null}
                      <View style={[styles.infoRow, styles.infoRowBorder]}>
                        <View style={styles.infoIcon}>
                          <Clock size={13} color={colors.accent} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.infoLabel}>Submitted</Text>
                          <Text style={styles.infoValue}>{displayDate}</Text>
                        </View>
                      </View>
                    </View>

                    {e.state === 'rejected' && e.reason ? (
                      <View style={styles.reasonRow}>
                        <Text style={styles.reasonLabel}>Reason: </Text>
                        <Text style={styles.reasonText}>{e.reason}</Text>
                      </View>
                    ) : null}

                    {enrFilter === 'pending' && (
                      <View style={styles.actions}>
                        <View style={{ flex: 1 }}>
                          <Button
                            variant="secondary" size="sm" full
                            leftIcon={<X size={14} color={colors.primary} />}
                            disabled={isProcessing}
                            onPress={() => setRejectTarget({ id: e.id, name: displayName, kind: 'enrolment' })}
                          >Reject</Button>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Button
                            size="sm" full
                            leftIcon={<Check size={14} color={colors.white} />}
                            disabled={isProcessing}
                            onPress={() => handleApproveEnrolment(e.id, displayName, displayCourse)}
                          >
                            {isProcessing ? 'Approving…' : 'Approve'}
                          </Button>
                        </View>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}

      <RejectReasonModal
        visible={rejectTarget !== null}
        title={rejectTarget?.kind === 'student' ? 'Reject student request' : 'Reject enrolment'}
        onConfirm={handleRejectConfirm}
        onCancel={() => setRejectTarget(null)}
      />
    </ScreenContainer>
  );
}

function TabPill({ label, count, active, onPress, colors }: {
  label: string; count: number; active: boolean; onPress: () => void; colors: Colors;
}) {
  return (
    <View
      style={{
        flex: 1, paddingVertical: 10, paddingHorizontal: 12,
        borderRadius: 12, margin: 2,
        backgroundColor: active ? colors.brand : colors.lightGray,
        alignItems: 'center',
      }}
    >
      <Text
        onPress={onPress}
        style={{ fontSize: 13, fontWeight: '700', color: active ? colors.white : colors.bodyGreen }}
      >
        {label}{count > 0 ? ` · ${count}` : ''}
      </Text>
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  queueTabBar: { flexDirection: 'row', padding: 10, backgroundColor: colors.surface, borderBottomColor: colors.stroke, borderBottomWidth: StyleSheet.hairlineWidth },
  body:        { padding: 16, gap: 14, paddingBottom: 100 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, padding: 14, gap: 12,
  },
  cardHead:    { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  pillRow:     { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  pill:        { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999, backgroundColor: 'rgba(188,233,85,0.18)' },
  pillText:    { fontSize: 11, fontWeight: '600', color: colors.primary },
  reqInfo:     { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, backgroundColor: colors.lightGray, borderRadius: 10 },
  reqInfoText: { fontSize: 12, color: colors.bodyGreen, flex: 1 },
  name:        { fontSize: 14, fontWeight: '700', color: colors.primary },
  email:       { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },
  actions:     { flexDirection: 'row', gap: 8 },

  // Enrolment info strip — course / batch / date
  infoStrip: {
    backgroundColor: colors.lightGray,
    borderRadius: 12, overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 12, paddingVertical: 10,
  },
  infoRowBorder: { borderTopColor: colors.stroke2, borderTopWidth: StyleSheet.hairlineWidth },
  infoIcon: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: colors.brand,
    alignItems: 'center', justifyContent: 'center',
  },
  infoLabel: { fontSize: 10, fontWeight: '600', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.4 },
  infoValue: { fontSize: 13, fontWeight: '700', color: colors.primary, marginTop: 1 },
  reasonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
  reasonLabel: { fontSize: 11, fontWeight: '700', color: colors.bodyGreen },
  reasonText: { fontSize: 11, color: colors.bodyGreen, flex: 1 },
});
