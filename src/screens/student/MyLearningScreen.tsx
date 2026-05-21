import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { BookOpen, ChevronRight, Flame, Layers } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Tabs } from '../../components/Tabs';
import { EmptyState } from '../../components/EmptyState';
import { Progress } from '../../components/Progress';
import { Button } from '../../components/Button';
import {
  listMyEnrollments,
  ApiEnrollment,
  enrollmentStatus,
} from '../../services/studentEnrollments';
import { getCourseProgress, ApiCourseProgress } from '../../services/progress';
import { getCourseById } from '../../services/courses';
import type { Colors } from '../../theme/colors';
import { shadows } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  refreshToken?: number;
  onCourse:      (courseId: string, batchId?: string) => void;
}

type TabId = 'inProgress' | 'enrolled' | 'pending';

interface CourseRow {
  enrollment:  ApiEnrollment;
  title:       string;
  subjectCount: number;
  batchName:   string;
  progress?:   ApiCourseProgress;
}

export function MyLearningScreen({ refreshToken, onCourse }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [tab,     setTab]     = useState<TabId>('inProgress');
  const [rows,    setRows]    = useState<CourseRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const enrRes = await listMyEnrollments();
        if (cancelled) return;
        const raw = enrRes.data as any;
        const enrollments: ApiEnrollment[] = Array.isArray(raw)
          ? raw
          : (raw?.items ?? []);

        // Fetch course titles + subject counts + progress in parallel
        const courseRows = await Promise.allSettled(
          enrollments.map(async (e): Promise<CourseRow> => {
            const status = enrollmentStatus(e);
            let title    = e.courseTitle ?? e.courseName ?? '';
            let subjectCount = 0;
            let progress: ApiCourseProgress | undefined;

            // Fetch course details
            try {
              const cr = await getCourseById(e.courseId);
              title = cr.data.title ?? title;
              const sems: any[] = Array.isArray((cr.data as any).semesters)
                ? (cr.data as any).semesters : [];
              subjectCount = sems.reduce(
                (n: number, s: any) => n + (s.subjects?.length ?? 0), 0,
              );
            } catch { /* keep defaults */ }

            // Fetch progress for approved enrollments
            if (status === 'approved') {
              try {
                const pr = await getCourseProgress(e.courseId);
                progress = pr.data;
              } catch { /* no progress yet */ }
            }

            return {
              enrollment: e,
              title:      title || `Course ${e.courseId.slice(0, 8)}`,
              subjectCount,
              batchName:  e.batchName ?? '',
              progress,
            };
          }),
        );

        if (cancelled) return;
        const settled: CourseRow[] = courseRows
          .filter((r): r is PromiseFulfilledResult<CourseRow> => r.status === 'fulfilled')
          .map((r) => r.value);
        setRows(settled);
      } catch { /* silent */ } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const approved    = rows.filter((r) => enrollmentStatus(r.enrollment) === 'approved');
  const inProgress  = approved.filter((r) => {
    const p = r.progress;
    // In progress: has progress record, < 100%, and either accessed or > 0%
    return p && p.completionPercent < 100 && (p.completionPercent > 0 || (p as any).lastAccessedSubjectId != null);
  });
  const enrolled    = approved.filter((r) => {
    const p = r.progress;
    // Not started: no progress record or 0% and never accessed
    return !p || (p.completionPercent === 0 && !(p as any).lastAccessedSubjectId);
  });
  const pending     = rows.filter((r) => enrollmentStatus(r.enrollment) === 'pending');

  const stats = [
    { label: 'Enrolled',    value: approved.length,   icon: BookOpen },
    { label: 'In progress', value: inProgress.length, icon: Flame    },
    { label: 'Done',        value: approved.filter((r) => (r.progress?.completionPercent ?? 0) >= 100).length, icon: Layers },
    { label: 'Pending',     value: pending.length,    icon: ChevronRight },
  ];

  const displayRows: CourseRow[] =
    tab === 'inProgress' ? inProgress :
    tab === 'enrolled'   ? enrolled   :
    pending;

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar title="My Learning" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        {/* Stats bar */}
        <View style={styles.statsRow}>
          {stats.map((s) => (
            <View key={s.label} style={styles.statCard}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Tabs */}
        <Tabs
          items={[
            { id: 'inProgress', label: 'In progress', count: inProgress.length },
            { id: 'enrolled',   label: 'Enrolled',    count: enrolled.length   },
            { id: 'pending',    label: 'Pending',      count: pending.length   },
          ]}
          active={tab}
          onChange={(id) => setTab(id as TabId)}
        />

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : displayRows.length === 0 ? (
          <EmptyState
            icon="BookOpen"
            title={
              tab === 'inProgress' ? 'No courses in progress'
              : tab === 'enrolled' ? 'No enrolled courses'
              : 'No pending requests'
            }
            body={
              tab === 'inProgress' ? 'Start a course to see it here.'
              : tab === 'enrolled' ? 'Approved courses you have not started yet will appear here.'
              : 'Enrollment requests awaiting admin approval will appear here.'
            }
          />
        ) : (
          <View style={styles.list}>
            {displayRows.map((row) => (
              <CourseCard
                key={row.enrollment.id}
                row={row}
                tab={tab}
                onPress={() => onCourse(row.enrollment.courseId, row.enrollment.batchId ?? undefined)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

function CourseCard({
  row, tab, onPress,
}: { row: CourseRow; tab: TabId; onPress: () => void }) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const pct     = Math.round(row.progress?.completionPercent ?? 0);
  const isPend  = tab === 'pending';

  return (
    <Pressable
      style={[styles.card, shadows.card]}
      onPress={onPress}
    >
      {/* Cover */}
      <View style={styles.cover}>
        <BookOpen size={32} color="rgba(188,233,85,0.70)" />
      </View>

      <View style={styles.cardBody}>
        {/* Eyebrow */}
        <Text style={styles.eyebrow}>
          {row.batchName || 'BIBLE SCHOOL'}
        </Text>

        {/* Title */}
        <Text style={styles.courseTitle} numberOfLines={2}>{row.title}</Text>

        {/* Subject count */}
        {row.subjectCount > 0 && (
          <View style={styles.metaRow}>
            <Layers size={12} color={colors.bodyGreen} />
            <Text style={styles.metaText}>
              {row.subjectCount} subject{row.subjectCount !== 1 ? 's' : ''}
            </Text>
          </View>
        )}

        {/* Pending state */}
        {isPend && (
          <Text style={styles.pendingText}>Awaiting admin approval</Text>
        )}

        {/* In-progress state */}
        {tab === 'inProgress' && (
          <View style={styles.progressWrap}>
            <Progress pct={pct} />
          </View>
        )}

        {/* CTA button */}
        {!isPend && (
          <View style={styles.btnRow}>
            <Button
              variant={tab === 'inProgress' ? 'lime' : 'primary'}
              size="sm"
              onPress={onPress}
              rightIcon={
                tab === 'inProgress'
                  ? <ChevronRight size={14} color={colors.primary} />
                  : undefined
              }
            >
              {tab === 'inProgress' ? `${pct}% · Continue` : 'Start course'}
            </Button>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body: { padding: 16, gap: 14, paddingBottom: 40 },

  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderColor: colors.stroke,
    borderWidth: 1,
    overflow: 'hidden',
  },
  statCard: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 2,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.stroke,
  },
  statValue: { fontSize: 18, fontWeight: '800', color: colors.primary },
  statLabel: { fontSize: 10, fontWeight: '600', color: colors.bodyGreen },

  list: { gap: 12 },

  card: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderColor: colors.stroke,
    borderWidth: 1,
    flexDirection: 'row',
  },
  cover: {
    width: 90,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
  },
  cardBody: {
    flex: 1,
    padding: 14,
    gap: 6,
  },

  eyebrow: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.bodyGreen,
  },
  courseTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: -0.2,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: { fontSize: 11, color: colors.bodyGreen },

  pendingText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.warning,
    paddingTop: 2,
  },

  progressWrap: { marginTop: 4 },

  btnRow: { marginTop: 6 },
});
