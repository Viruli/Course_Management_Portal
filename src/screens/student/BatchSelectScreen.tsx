import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import {
  ArrowLeft, CalendarDays, CheckCircle2, Clock, AlertCircle,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import {
  listCourseBatches, enrollInCourse, ApiCourseBatch,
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

// Mock batches — fallback when API isn't available.
// Only open batches are included (closed ones are never shown to students).
const MOCK_BATCHES: ApiCourseBatch[] = [
  {
    id: 'b2', courseId: '', name: 'June 2026 Batch',
    intakeStart: '2026-05-01', intakeEnd: '2026-05-31',
    startDate: '2026-06-04', endDate: '2026-11-30',
    state: 'open', createdAt: '', updatedAt: '',
  },
  {
    id: 'b3', courseId: '', name: 'July 2026 Batch',
    intakeStart: '2026-06-15', intakeEnd: '2026-06-30',
    startDate: '2026-07-07', endDate: '2026-12-31',
    state: 'open', createdAt: '', updatedAt: '',
  },
];

function fmtDate(iso: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export function BatchSelectScreen({ route, navigation }: Props) {
  const colors  = useColors();
  const styles  = useThemedStyles(createStyles);
  const { courseId, courseTitle } = route.params;

  const [allBatches, setAllBatches] = useState<ApiCourseBatch[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [selected,   setSelected]   = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    listCourseBatches(courseId)
      .then((r) => { if (!cancelled) setAllBatches(r.data); })
      .catch(() => {
        if (!cancelled) setAllBatches(MOCK_BATCHES.map((b) => ({ ...b, courseId })));
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [courseId]);

  // Only show batches that are currently open for enrolment
  const openBatches = allBatches.filter((b) => b.state === 'open');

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
        ) : openBatches.length === 0 ? (
          <View style={styles.emptyCard}>
            <AlertCircle size={28} color={colors.muted} />
            <Text style={styles.emptyTitle}>No batches open right now</Text>
            <Text style={styles.emptySub}>
              Enrolment for this course is not currently open. Check back later for upcoming batches.
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.hint}>
              Select the batch you'd like to join. Anyone can request to enrol during the enrolment window.
            </Text>

            {openBatches.map((batch) => {
              const isSelected = selected === batch.id;
              return (
                <Pressable
                  key={batch.id}
                  style={[styles.batchCard, isSelected && styles.batchCardSelected]}
                  onPress={() => setSelected(batch.id)}
                >
                  {/* Card header */}
                  <View style={styles.cardHead}>
                    <View style={[styles.radio, isSelected && styles.radioSelected]}>
                      {isSelected && <View style={styles.radioDot} />}
                    </View>
                    <View style={styles.grow}>
                      <Text style={styles.batchName}>{batch.name}</Text>
                    </View>
                    <Badge tone="success">Open</Badge>
                  </View>

                  {/* Enrolment window */}
                  <View style={styles.infoRow}>
                    <View style={styles.infoLabel}>
                      <CalendarDays size={12} color={colors.bodyGreen} />
                      <Text style={styles.infoLabelText}>Enrolment window</Text>
                    </View>
                    <Text style={styles.infoValue}>
                      {fmtDate(batch.intakeStart)} – {fmtDate(batch.intakeEnd)}
                    </Text>
                  </View>

                  {/* Course duration */}
                  {(batch.startDate || batch.endDate) && (
                    <View style={styles.infoRow}>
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
                  )}
                </Pressable>
              );
            })}
          </>
        )}
      </ScrollView>

      {/* Sticky footer */}
      {!loading && openBatches.length > 0 && (
        <View style={styles.footer}>
          {selected ? (
            <View style={styles.footerSelected}>
              <CheckCircle2 size={16} color={colors.successDeep} />
              <Text style={styles.footerSelectedText} numberOfLines={1}>
                {openBatches.find((b) => b.id === selected)?.name}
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
  body:  { padding: 16, gap: 14, paddingBottom: 120 },
  hint:  { fontSize: 13, color: colors.bodyGreen, lineHeight: 19 },

  // Empty state
  emptyCard: {
    alignItems: 'center', gap: 12, padding: 32,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 16,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.primary },
  emptySub:   { fontSize: 13, color: colors.bodyGreen, textAlign: 'center', lineHeight: 19 },

  // Batch card
  batchCard: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1.5,
    borderRadius: 16, padding: 16, gap: 14,
  },
  batchCardSelected: {
    borderColor: colors.brand, borderWidth: 2,
    backgroundColor: 'rgba(21,42,36,0.04)',
  },

  // Header row
  cardHead:      { flexDirection: 'row', alignItems: 'center', gap: 10 },
  radio: {
    width: 20, height: 20, borderRadius: 10,
    borderColor: colors.stroke, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.brand },
  radioDot:      { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.brand },
  grow:          { flex: 1 },
  batchName:     { fontSize: 15, fontWeight: '700', color: colors.primary, letterSpacing: -0.2 },

  // Info rows
  infoRow:       { paddingLeft: 30, gap: 3 },
  infoLabel:     { flexDirection: 'row', alignItems: 'center', gap: 5 },
  infoLabelText: { fontSize: 11, fontWeight: '600', color: colors.bodyGreen, textTransform: 'uppercase', letterSpacing: 0.4 },
  infoValue:     { fontSize: 14, fontWeight: '700', color: colors.primary },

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
