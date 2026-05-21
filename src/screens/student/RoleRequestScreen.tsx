import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, BookOpen, CheckCircle, Clock, XCircle } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { DebugPanel } from '../../components/DebugPanel';
import {
  requestStudentRole,
  getMyRoleRequests,
  ApiRoleRequest,
} from '../../services/roleRequests';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBack: () => void;
  onApproved?: () => void;
}

type ViewState = 'loading' | 'idle' | 'pending' | 'approved' | 'rejected';

export function RoleRequestScreen({ onBack, onApproved }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [viewState,   setViewState]   = useState<ViewState>('loading');
  const [request,     setRequest]     = useState<ApiRoleRequest | null>(null);
  const [submitting,  setSubmitting]  = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const result = await getMyRoleRequests();
        if (cancelled) return;
        const raw = result.data as any;
        const items: ApiRoleRequest[] = Array.isArray(raw)
          ? raw
          : (raw?.items ?? []);
        // Find latest student role request
        const latest = items
          .filter((r) => r.requestedRole === 'student')
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
        if (!latest) {
          setViewState('idle');
        } else {
          setRequest(latest);
          setViewState(latest.status);
        }
      } catch {
        setViewState('idle');
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const handleApply = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const result = await requestStudentRole();
      setRequest(result.data);
      setViewState('pending');
    } catch (err) {
      if (err instanceof ApiError && err.code === 'ROLE_REQUEST_PENDING') {
        // Already pending — show pending state without error toast
        setViewState('pending');
      } else if (err instanceof ApiError) {
        toast.error(err.message);
      } else {
        toast.error('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer edges={['top', 'bottom']} bg={colors.pageBg}>
      <AppBar
        title="Bible School"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <View style={styles.body}>
        {viewState === 'loading' && (
          <View style={styles.center}>
            <Text style={styles.subText}>Loading…</Text>
          </View>
        )}

        {/* Idle — no request yet */}
        {viewState === 'idle' && (
          <View style={styles.center}>
            <View style={styles.iconRing}>
              <BookOpen size={36} color={colors.primary} />
            </View>
            <Text style={styles.title}>Join Bible School</Text>
            <Text style={styles.sub}>
              Apply to become a student and gain access to structured Bible learning —
              video lessons, study materials, and semester-based courses.
            </Text>
            <Button
              full
              size="lg"
              disabled={submitting}
              onPress={handleApply}
            >
              {submitting ? 'Submitting…' : 'Apply for Bible School'}
            </Button>
          </View>
        )}

        {/* Pending */}
        {viewState === 'pending' && (
          <View style={styles.center}>
            <View style={[styles.iconRing, styles.iconRingWarning]}>
              <Clock size={36} color={colors.warning} />
            </View>
            <Text style={styles.title}>Application Under Review</Text>
            <Text style={styles.sub}>
              Your application to join Bible School has been submitted. An administrator
              will review and approve it shortly.
            </Text>
            {request?.createdAt && (
              <Text style={styles.meta}>
                Submitted {new Date(request.createdAt).toLocaleDateString('en-US', {
                  day: 'numeric', month: 'long', year: 'numeric',
                })}
              </Text>
            )}
          </View>
        )}

        {/* Approved */}
        {viewState === 'approved' && (
          <View style={styles.center}>
            <View style={[styles.iconRing, styles.iconRingSuccess]}>
              <CheckCircle size={36} color={colors.success} />
            </View>
            <Text style={styles.title}>You're a Student!</Text>
            <Text style={styles.sub}>
              Your application was approved. You can now browse courses, select a
              batch, and enroll.
            </Text>
            {request?.decisionByName && (
              <Text style={styles.meta}>Approved by {request.decisionByName}</Text>
            )}
            <Button full size="lg" onPress={onApproved ?? onBack}>
              Go to Bible School
            </Button>
          </View>
        )}

        {/* Rejected */}
        {viewState === 'rejected' && (
          <View style={styles.center}>
            <View style={[styles.iconRing, styles.iconRingError]}>
              <XCircle size={36} color={colors.error} />
            </View>
            <Text style={styles.title}>Application Not Approved</Text>
            {request?.decisionNote ? (
              <View style={styles.noteCard}>
                <Text style={styles.noteLabel}>Reviewer note</Text>
                <Text style={styles.noteText}>{request.decisionNote}</Text>
              </View>
            ) : (
              <Text style={styles.sub}>
                Your application was not approved at this time. Please contact
                your administrator for more information.
              </Text>
            )}
            <Button
              full
              size="lg"
              disabled={submitting}
              onPress={handleApply}
            >
              {submitting ? 'Submitting…' : 'Apply again'}
            </Button>
          </View>
        )}

        <DebugPanel tags={['roleRequests.mine', 'roleRequests.create']} title="Role request debug" />
      </View>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:   { flex: 1, padding: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },

  iconRing: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 8,
  },
  iconRingWarning: { backgroundColor: colors.warningBg },
  iconRingSuccess: { backgroundColor: colors.successBg },
  iconRingError:   { backgroundColor: colors.errorBg },

  title:    { fontSize: 22, fontWeight: '700', color: colors.primary, textAlign: 'center', letterSpacing: -0.4 },
  sub:      { fontSize: 14, color: colors.bodyGreen, textAlign: 'center', lineHeight: 21, maxWidth: 300 },
  subText:  { fontSize: 14, color: colors.bodyGreen },
  meta:     { fontSize: 12, color: colors.muted, textAlign: 'center' },

  noteCard: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, padding: 14, gap: 4, width: '100%',
  },
  noteLabel: { fontSize: 11, fontWeight: '700', color: colors.bodyGreen, textTransform: 'uppercase', letterSpacing: 0.6 },
  noteText:  { fontSize: 14, color: colors.primary, lineHeight: 20 },
});
