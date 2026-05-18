import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import {
  ArrowLeft, CalendarDays, Users, CheckCircle2, Clock, Lock, AlertCircle,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import {
  listCourseBatches, enrollInCourse,
  ApiCourseBatch,
} from '../../services/studentEnrollments';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  route: {
    params: {
      courseId: string;
      courseTitle: string;
    };
  };
  navigation: any;
}

// Mock batches shown when the API isn't available yet
const MOCK_BATCHES: ApiCourseBatch[] = [
  {
    id: 'b1', courseId: '', name: 'March 2026 Batch',
    intakeStart: '2026-02-01', intakeEnd: '2026-02-28',
    startDate: '2026-03-05', endDate: '2026-08-27',
    capacity: 40, enrolled: 16, state: 'closed',
    createdAt: '', updatedAt: '',
  },
  {
    id: 'b2', courseId: '', name: 'June 2026 Batch',
    intakeStart: '2026-05-01', intakeEnd: '2026-05-31',
    startDate: '2026-06-04', endDate: '2026-11-30',
    capacity: 40, enrolled: 16, state: 'open',
    createdAt: '', updatedAt: '',
  },
  {
    id: 'b3', courseId: '', name: 'July 2026 Batch',
    intakeStart: '2026-06-15', intakeEnd: '2026-06-30',
    startDate: '2026-07-07', endDate: '2026-12-31',
    capacity: 30, enrolled: 0, state: 'open',
    createdAt: '', updatedAt: '',
  },
];

function fmtDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function spotsLeft(b: ApiCourseBatch): number | null {
  if (b.capacity == null || b.enrolled == null) return null;
  return Math.max(0, b.capacity - b.enrolled);
}

export function BatchSelectScreen({ route, navigation }: Props) {
  const colors  = useColors();
  const styles  = useThemedStyles(createStyles);
  const { courseId, courseTitle } = route.params;

  const [batches,    setBatches]    = useState<ApiCourseBatch[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [selected,   setSelected]   = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    listCourseBatches(courseId)
      .then((r) => { if (!cancelled) setBatches(r.data); })
      .catch(() => {
        // API not available — fall back to mock data for UI development
        if (!cancelled) setBatches(MOCK_BATCHES.map((b) => ({ ...b, courseId })));
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [courseId]);

  const openBatches = batches.filter((b) => b.state === 'open');

  const handleSubmit = async () => {
    if (!selected || submitting) return;
    setSubmitting(true);
    try {
      await enrollInCourse(courseId, selected);
      toast.success('Enrolment request submitted. Admin will review shortly.');
      navigation.goBack();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === 'ENROLLMENT_PENDING' || err.code === 'ALREADY_ENROLLED') {
          toast.info('You already have an active or pending enrolment for this course.');
          navigation.goBack();
        } else if (err.code === 'COOLOFF_ACTIVE') {
          toast.error('You must wait before re-enrolling after a rejection.');
        } else if (err.code === 'NETWORK_ERROR' || err.code === 'TIMEOUT') {
          toast.error("Couldn't reach the server. Check your connection.");
        } else {
          toast.error(err.message);
        }
      } else {
        toast.error('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer edges={['top']} bg={colors.surface2}>
      <AppBar
        title="Select a batch"
        subtitle={courseTitle}
        leading={
          <IconBtn onPress={() => navigation.goBack()}>
            <ArrowLeft size={20} color={colors.primary} />
          </IconBtn>
        }
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : batches.length === 0 ? (
          <View style={styles.emptyCard}>
            <AlertCircle size={28} color={colors.muted} />
            <Text style={styles.emptyTitle}>No batches available</Text>
            <Text style={styles.emptySub}>There are no intake batches open for this course right now. Check back later.</Text>
          </View>
        ) : (
          <>
            {openBatches.length === 0 && (
              <View style={styles.infoCard}>
                <AlertCircle size={16} color={colors.warning} />
                <Text style={styles.infoText}>
                  All batches are currently closed. Only open batches can be selected for enrolment.
                </Text>
              </View>
            )}

            {batches.map((batch) => {
              const isOpen     = batch.state === 'open';
              const isSelected = selected === batch.id;
              const spots      = spotsLeft(batch);
              const full       = spots !== null && spots === 0;
              const selectable = isOpen && !full;

              return (
                <Pressable
                  key={batch.id}
                  style={[
                    styles.batchCard,
                    isSelected && styles.batchCardSelected,
                    !selectable && styles.batchCardDisabled,
                  ]}
                  onPress={() => selectable && setSelected(batch.id)}
                  disabled={!selectable}
                >
                  {/* Card header */}
                  <View style={styles.cardHead}>
                    {/* Radio */}
                    <View style={[styles.radio, isSelected && styles.radioSelected]}>
                      {isSelected && <View style={styles.radioDot} />}
                    </View>

                    <View style={styles.grow}>
                      <Text style={styles.batchName}>{batch.name}</Text>
                    </View>

                    {batch.state === 'open'   && !full && <Badge tone="success">Open</Badge>}
                    {batch.state === 'open'   &&  full && <Badge tone="warning">Full</Badge>}
                    {batch.state === 'closed'          && <Badge tone="error">Closed</Badge>}
                    {batch.state === 'draft'           && <Badge tone="warning">Coming soon</Badge>}
                  </View>

                  {/* Enrollment window */}
                  <View style={styles.infoRow}>
                    <View style={styles.infoBlock}>
                      <View style={styles.infoLabel}>
                        <CalendarDays size={12} color={colors.bodyGreen} />
                        <Text style={styles.infoLabelText}>Enrolment window</Text>
                      </View>
                      <Text style={styles.infoValue}>
                        {fmtDate(batch.intakeStart)} – {fmtDate(batch.intakeEnd)}
                      </Text>
                    </View>
                  </View>

                  {/* Course dates */}
                  {(batch.startDate || batch.endDate) ? (
                    <View style={styles.infoRow}>
                      <View style={styles.infoBlock}>
                        <View style={styles.infoLabel}>
                          <Clock size={12} color={colors.bodyGreen} />
                          <Text style={styles.infoLabelText}>Course duration</Text>
                        </View>
                        <Text style={styles.infoValue}>
                          {batch.startDate ? fmtDate(batch.startDate) : '—'}
                          {' – '}
                          {batch.endDate ? fmtDate(batch.endDate) : '—'}
                        </Text>
                      </View>
                    </View>
                  ) : null}

                  {/* Capacity */}
                  {batch.capacity != null ? (
                    <View style={styles.capacityRow}>
                      <Users size={12} color={isOpen && !full ? colors.successDeep : colors.muted} />
                      {spots !== null ? (
                        <Text style={[styles.capacityText, { color: full ? colors.error : colors.bodyGreen }]}>
                          {full ? 'No spots remaining' : `${spots} of ${batch.capacity} spots remaining`}
                        </Text>
                      ) : (
                        <Text style={styles.capacityText}>{batch.capacity} seat{batch.capacity === 1 ? '' : 's'}</Text>
                      )}
                    </View>
                  ) : null}

                  {/* Locked overlay hint */}
                  {!selectable && (
                    <View style={styles.lockedRow}>
                      <Lock size={11} color={colors.muted} />
                      <Text style={styles.lockedText}>
                        {full ? 'This batch is full' : 'This batch is not open for enrolment'}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </>
        )}
      </ScrollView>

      {/* Sticky footer */}
      {!loading && batches.length > 0 && (
        <View style={styles.footer}>
          {selected ? (
            <View style={styles.footerSelected}>
              <CheckCircle2 size={16} color={colors.successDeep} />
              <Text style={styles.footerSelectedText} numberOfLines={1}>
                {batches.find((b) => b.id === selected)?.name}
              </Text>
            </View>
          ) : (
            <Text style={styles.footerHint}>Select a batch above to continue.</Text>
          )}
          <Button
            full
            disabled={!selected || submitting}
            onPress={handleSubmit}
          >
            {submitting ? 'Submitting…' : 'Request enrolment'}
          </Button>
        </View>
      )}
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:              { padding: 16, gap: 12, paddingBottom: 120 },

  // Empty / info states
  emptyCard: {
    alignItems: 'center', gap: 12, padding: 32,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 16,
  },
  emptyTitle:  { fontSize: 16, fontWeight: '700', color: colors.primary },
  emptySub:    { fontSize: 13, color: colors.bodyGreen, textAlign: 'center', lineHeight: 19 },
  infoCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    padding: 12, borderRadius: 12,
    backgroundColor: colors.warningBg,
  },
  infoText:    { flex: 1, fontSize: 12, color: colors.bodyGreen, lineHeight: 18 },

  // Batch card
  batchCard: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1.5,
    borderRadius: 16, padding: 14, gap: 12,
  },
  batchCardSelected: {
    borderColor: colors.brand, borderWidth: 2,
    backgroundColor: 'rgba(21,42,36,0.04)',
  },
  batchCardDisabled: { opacity: 0.55 },

  cardHead:       { flexDirection: 'row', alignItems: 'center', gap: 10 },
  radio: {
    width: 20, height: 20, borderRadius: 10,
    borderColor: colors.stroke, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  radioSelected:  { borderColor: colors.brand },
  radioDot:       { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.brand },
  grow:           { flex: 1 },
  batchName:      { fontSize: 15, fontWeight: '700', color: colors.primary, letterSpacing: -0.2 },

  // Info rows
  infoRow:        { paddingLeft: 30 },
  infoBlock:      { gap: 3 },
  infoLabel:      { flexDirection: 'row', alignItems: 'center', gap: 4 },
  infoLabelText:  { fontSize: 11, fontWeight: '600', color: colors.bodyGreen, textTransform: 'uppercase', letterSpacing: 0.4 },
  infoValue:      { fontSize: 13, fontWeight: '700', color: colors.primary },

  // Capacity
  capacityRow:    { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 30 },
  capacityText:   { fontSize: 12, fontWeight: '600', color: colors.bodyGreen },

  // Locked
  lockedRow:      { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 30 },
  lockedText:     { fontSize: 11, color: colors.muted },

  // Footer
  footer: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    padding: 16, gap: 10,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerSelected: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    padding: 10, borderRadius: 10,
    backgroundColor: 'rgba(61,181,95,0.12)',
  },
  footerSelectedText: { flex: 1, fontSize: 13, fontWeight: '700', color: colors.primary },
  footerHint:         { fontSize: 13, color: colors.muted, textAlign: 'center' },
});
