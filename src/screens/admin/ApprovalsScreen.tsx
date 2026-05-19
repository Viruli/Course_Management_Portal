import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Search, Check, X, Clock, CheckCheck, GraduationCap, BookOpen, CalendarDays } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { Tabs } from '../../components/Tabs';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { RejectReasonModal } from '../../components/RejectReasonModal';
import { useApprovalsStore } from '../../store/approvalsStore';
import type { ApiAdminEnrollment } from '../../services/enrollments';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

type QueueTab   = 'student' | 'enrolments';
type FilterStatus = 'pending' | 'approved' | 'rejected';

// ─── Mock student-role requests (UI-only) ────────────────────────────────────
const MOCK_STUDENT_REQUESTS = [
  {
    id: 'sr1', firstName: 'Maya', lastName: 'Rodrigo',
    email: 'maya@gmail.com', cell: 'Care · Mt Lavinia',
    memberSince: 'May 2, 2026', state: 'pending' as const,
  },
  {
    id: 'sr2', firstName: 'Pradeep', lastName: 'De Silva',
    email: 'pradeep@gmail.com', cell: 'G12 Youth · Dehiwala',
    memberSince: 'Apr 28, 2026', state: 'pending' as const,
  },
];

export function ApprovalsScreen() {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  // ── Queue tab ──────────────────────────────────────────────────────────────
  const [queueTab, setQueueTab] = useState<QueueTab>('student');

  // ── Enrolments (course enrolment requests) ────────────────────────────────
  const enrolments          = useApprovalsStore((s) => s.enrolments);
  const loadingEnrolments   = useApprovalsStore((s) => s.loadingEnrolments);
  const fetchEnrollments    = useApprovalsStore((s) => s.fetchEnrollments);
  const approveEnrolment    = useApprovalsStore((s) => s.approveEnrolment);
  const rejectEnrolment     = useApprovalsStore((s) => s.rejectEnrolment);
  const approveAllEnrolments = useApprovalsStore((s) => s.approveAllEnrolments);

  const [enrFilter,    setEnrFilter]    = useState<FilterStatus>('pending');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => { fetchEnrollments(); }, []);

  const enrCounts = useMemo(() => ({
    pending:  enrolments.filter((e) => e.state === 'pending').length,
    approved: enrolments.filter((e) => e.state === 'approved').length,
    rejected: enrolments.filter((e) => e.state === 'rejected').length,
  }), [enrolments]);

  const filteredEnr = useMemo(
    () => enrolments.filter((e) => e.state === enrFilter),
    [enrolments, enrFilter],
  );

  const handleApprove = async (id: string, name: string, course: string) => {
    setProcessingId(id);
    try {
      await approveEnrolment(id);
      toast.success(`Approved ${name} → ${course}.`);
    } catch { toast.error('Could not approve. Please try again.'); }
    finally  { setProcessingId(null); }
  };

  const handleRejectConfirm = async (reason?: string) => {
    if (!rejectTarget) return;
    const { id, name } = rejectTarget;
    setRejectTarget(null);
    setProcessingId(id);
    try {
      await rejectEnrolment(id, reason);
      toast.success(`Rejected ${name}'s enrolment.`);
    } catch { toast.error('Could not reject. Please try again.'); }
    finally  { setProcessingId(null); }
  };

  const handleBulkApprove = async () => {
    if (enrCounts.pending === 0) { toast.info('No pending enrolments to approve.'); return; }
    const { approved, failed } = await approveAllEnrolments();
    if (failed === 0) toast.success(`${approved} enrolment${approved === 1 ? '' : 's'} approved.`);
    else toast.info(`${approved} approved. ${failed} failed.`);
  };

  // ── Student requests (UI-only mock) ───────────────────────────────────────
  const [studentReqs, setStudentReqs] = useState(MOCK_STUDENT_REQUESTS);

  const handleApproveStudent = (id: string, name: string) => {
    setStudentReqs((prev) => prev.filter((r) => r.id !== id));
    toast.success(`Approved ${name}'s student request.`);
  };
  const handleRejectStudent = (id: string, name: string) => {
    setStudentReqs((prev) => prev.filter((r) => r.id !== id));
    toast.info(`Rejected ${name}'s student request.`);
  };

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
              onPress={() => {
                setStudentReqs([]);
                toast.success('All student requests approved.');
              }}
            >
              Approve all
            </Button>
          )}

          {studentReqs.length === 0 ? (
            <EmptyState icon="CheckCheck" title="All caught up!" body="No pending student requests right now." />
          ) : (
            <View style={{ gap: 10 }}>
              {studentReqs.map((r) => {
                const name = `${r.firstName} ${r.lastName}`;
                return (
                  <View key={r.id} style={styles.card}>
                    <View style={styles.cardHead}>
                      <Avatar size={46} name={name} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.name}>{name}</Text>
                        <Text style={styles.email}>{r.email}</Text>
                        <View style={styles.pillRow}>
                          <View style={styles.pill}><Text style={styles.pillText}>Member since {r.memberSince}</Text></View>
                          <View style={styles.pill}><Text style={styles.pillText}>{r.cell}</Text></View>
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
                        <Button variant="secondary" size="sm" full leftIcon={<X size={14} color={colors.primary} />} onPress={() => handleRejectStudent(r.id, name)}>Reject</Button>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Button size="sm" full leftIcon={<Check size={14} color={colors.white} />} onPress={() => handleApproveStudent(r.id, name)}>Approve</Button>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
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
              onPress={handleBulkApprove}
            >
              Approve all pending
            </Button>
          ) : null}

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
                            onPress={() => setRejectTarget({ id: e.id, name: displayName })}
                          >Reject</Button>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Button
                            size="sm" full
                            leftIcon={<Check size={14} color={colors.white} />}
                            disabled={isProcessing}
                            onPress={() => handleApprove(e.id, displayName, displayCourse)}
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
        title="Reject enrolment"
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
