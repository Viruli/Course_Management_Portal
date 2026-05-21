import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import {
  ArrowLeft, BookOpen, CalendarDays, Check, CheckCircle,
  ChevronDown, ChevronRight, ChevronUp, GraduationCap,
  Lock, Paperclip, Play, PlayCircle, Plus, TvMinimalPlay,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { Tabs } from '../../components/Tabs';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { DebugPanel } from '../../components/DebugPanel';
import { getCourseById, ApiCourseDetail } from '../../services/courses';
import { getCourseProgress } from '../../services/progress';
import { listLessons, ApiLesson } from '../../services/subjects';
import {
  listMyEnrollments, ApiEnrollment, enrollmentStatus,
} from '../../services/studentEnrollments';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  courseId?:   string;
  batchId?:    string;
  onBack:      () => void;
  onPlay:      (lastSubjectId?: string) => void;
  onEnrol:     (courseTitle: string) => void;
  onSubject?:  (subject: any, semesterTitle: string, batchId?: string) => void;
  isEnrolled?: boolean;
}

export function CourseDetailScreen({
  courseId, batchId, onBack, onPlay, onEnrol, onSubject, isEnrolled,
}: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [tab,            setTab]            = useState<'overview' | 'curriculum'>('overview');
  const [apiCourse,      setApiCourse]      = useState<ApiCourseDetail | null>(null);
  const [enrolment,      setEnrolment]      = useState<ApiEnrollment | null>(null);
  const [lessonsMap,     setLessonsMap]     = useState<Record<string, ApiLesson[]>>({});
  const [loading,        setLoading]        = useState(true);
  const [courseProgress, setCourseProgress] = useState<any>(null);

  // Fetch course + lessons
  useEffect(() => {
    if (!courseId) { setLoading(false); return; }
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const r = await getCourseById(courseId);
        if (cancelled) return;
        setApiCourse(r.data);

        const sems: any[] = Array.isArray((r.data as any).semesters)
          ? (r.data as any).semesters : [];
        const allSubjects = sems.flatMap((s: any) => s.subjects ?? []);

        const results = await Promise.allSettled(
          allSubjects.map((sub: any) => listLessons(sub.id)),
        );
        if (cancelled) return;
        const map: Record<string, ApiLesson[]> = {};
        allSubjects.forEach((sub: any, idx: number) => {
          const res = results[idx];
          const raw = res.status === 'fulfilled' ? (res.value.data as any) : [];
          map[sub.id] = Array.isArray(raw) ? raw : (raw?.items ?? []);
        });
        setLessonsMap(map);
      } catch (err) {
        if (!cancelled) {
          if (err instanceof ApiError && err.code === 'COURSE_NOT_FOUND') {
            toast.error('This course is no longer available.');
            onBack();
          } else {
            toast.error('Failed to load course details.');
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [courseId]);

  // Fetch enrollment state
  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;
    listMyEnrollments()
      .then((r) => {
        if (cancelled) return;
        const raw   = r.data as any;
        const items: ApiEnrollment[] = Array.isArray(raw) ? raw : (raw?.items ?? []);
        const match = items.find((e) => e.courseId === courseId);
        if (match) setEnrolment(match);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [courseId]);

  // Fetch course progress when enrolled
  const enrStatusForProgress = enrolment ? enrollmentStatus(enrolment) : null;
  const approvedForProgress   = enrStatusForProgress === 'approved' || !!isEnrolled;
  useEffect(() => {
    if (!courseId || !approvedForProgress) return;
    let cancelled = false;
    getCourseProgress(courseId)
      .then((r) => { if (!cancelled) setCourseProgress(r.data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [courseId, approvedForProgress]);

  const semesters    = (apiCourse?.semesters ?? []) as any[];
  const totalLessons = useMemo(
    () => semesters.reduce((n: number, sem: any) =>
      (sem.subjects ?? []).reduce((m: number, s: any) =>
        m + (lessonsMap[s.id]?.length ?? s.lessons?.length ?? 0), n), 0),
    [semesters, lessonsMap],
  );

  const enrStatus = enrolment ? enrollmentStatus(enrolment) : null;
  const approved  = enrStatus === 'approved' || !!isEnrolled;
  const pending   = enrStatus === 'pending';

  if (loading) {
    return (
      <ScreenContainer edges={['top']} bg={colors.pageBg}>
        <AppBar
          leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        />
        <ActivityIndicator color={colors.primary} style={{ marginTop: 60 }} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        transparent
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Cover */}
        <View style={styles.coverBox}>
          <View style={styles.coverPlaceholder}>
            <BookOpen size={48} color="rgba(188,233,85,0.60)" />
          </View>
        </View>

        {/* Header */}
        <View style={styles.head}>
          <Text style={styles.title}>{apiCourse?.title ?? '—'}</Text>

          {/* Semester + lesson count */}
          <View style={styles.metaRow}>
            <View style={styles.metaChip}>
              <GraduationCap size={11} color={colors.primary} />
              <Text style={styles.metaChipText}>
                {semesters.length} semester{semesters.length !== 1 ? 's' : ''}
              </Text>
            </View>
            <View style={styles.metaChip}>
              <BookOpen size={11} color={colors.primary} />
              <Text style={styles.metaChipText}>
                {totalLessons} lesson{totalLessons !== 1 ? 's' : ''}
              </Text>
            </View>
            {approved && batchId && (
              <View style={[styles.metaChip, { backgroundColor: 'rgba(188,233,85,0.20)' }]}>
                <CalendarDays size={11} color={colors.primary} />
                <Text style={styles.metaChipText}>Enrolled</Text>
              </View>
            )}
          </View>

          {/* Status pill */}
          {pending && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingBadgeText}>⏳ Awaiting admin approval</Text>
            </View>
          )}
        </View>

        {/* Tabs */}
        <View style={styles.tabsWrap}>
          <Tabs
            items={[
              { id: 'overview',   label: 'Overview'   },
              { id: 'curriculum', label: 'Curriculum', count: totalLessons },
            ]}
            active={tab}
            onChange={(id) => setTab(id as any)}
          />
        </View>

        <View style={styles.tabContent}>
          {/* ── Overview ────────────────────────────────────────────────────── */}
          {tab === 'overview' && (
            <>
              {apiCourse?.description ? (
                <Text style={styles.desc}>{apiCourse.description}</Text>
              ) : null}

              {/* Feature tiles */}
              <View style={styles.featureGrid}>
                {[
                  { label: 'Semesters',   val: semesters.length },
                  { label: 'Lessons',     val: totalLessons },
                  { label: 'Certificate', val: 'On completion' },
                  { label: 'Access',      val: 'Lifetime' },
                ].map((f) => (
                  <View key={f.label} style={styles.featureTile}>
                    <Text style={styles.featureVal}>{String(f.val)}</Text>
                    <Text style={styles.featureLabel}>{f.label}</Text>
                  </View>
                ))}
              </View>

              {/* Semester overview */}
              {semesters.length > 0 && (
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Course structure</Text>
                  {semesters.map((sem: any, i: number) => (
                    <View
                      key={sem.id ?? i}
                      style={[styles.semRow, i < semesters.length - 1 && styles.semRowBorder]}
                    >
                      <View style={styles.semIco}>
                        <GraduationCap size={14} color={colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.semName}>
                          {sem.title ?? sem.name ?? `Semester ${i + 1}`}
                        </Text>
                        <Text style={styles.semMeta}>
                          {(sem.subjects ?? []).length} subject{(sem.subjects ?? []).length !== 1 ? 's' : ''}
                        </Text>
                      </View>
                      <Check size={14} color={colors.success} />
                    </View>
                  ))}
                </View>
              )}
            </>
          )}

          {/* ── Curriculum ──────────────────────────────────────────────────── */}
          {tab === 'curriculum' && (
            semesters.length === 0 ? (
              <EmptyState icon="BookOpen" title="No curriculum yet" body="Semesters and subjects will appear here once added." />
            ) : (
              <>
                {!approved && (
                  <View style={styles.lockedBanner}>
                    <Lock size={16} color={colors.muted} />
                    <Text style={styles.lockedBannerText}>
                      Enroll in this course to access lessons and subjects.
                    </Text>
                  </View>
                )}
                <CurriculumTree
                  semesters={semesters}
                  lessonsMap={lessonsMap}
                  enrolled={approved}
                  courseId={courseId}
                  onPlayActive={onPlay}
                  onSubject={approved && onSubject
                    ? (sub, semTitle) => onSubject(sub, semTitle, batchId)
                    : undefined}
                />
              </>
            )
          )}

          <DebugPanel tags={['courses.getById', 'enrollment.list']} title="Course debug" />
        </View>
      </ScrollView>

      {/* Sticky action bar */}
      {/* Sticky bar — only show for non-enrolled courses (Enroll / Pending) */}
      {!approved && (
        <View style={styles.stickyBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.barLabel}>
              {pending ? 'Awaiting approval' : 'Request to enroll'}
            </Text>
            <Text style={styles.barSub}>
              {pending
                ? 'Admin will review your request shortly'
                : 'Select a batch to get started'}
            </Text>
          </View>
          {pending ? (
            <Button size="lg" variant="secondary" disabled>Pending</Button>
          ) : (
            <Button
              size="lg"
              leftIcon={<Plus size={16} color={colors.white} />}
              onPress={() => onEnrol(apiCourse?.title ?? '')}
            >
              Enroll
            </Button>
          )}
        </View>
      )}
    </ScreenContainer>
  );
}

// ── Semester status helpers ───────────────────────────────────────────────────

type SemStatus = 'active' | 'upcoming' | 'disabled';

function getSemStatus(sem: any): SemStatus {
  const now  = new Date();
  const open = sem.openDate ? new Date(sem.openDate) : null;
  const end  = sem.endDate  ? new Date(sem.endDate)  : null;
  if (end)  end.setHours(23, 59, 59, 999);
  if (open && now < open) return 'upcoming';
  if (end  && now > end)  return 'disabled';
  return 'active';
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

// ── CurriculumTree ────────────────────────────────────────────────────────────

function CurriculumTree({
  semesters, lessonsMap, enrolled, courseId, onPlayActive, onSubject,
}: {
  semesters:    any[];
  lessonsMap:   Record<string, ApiLesson[]>;
  enrolled:     boolean;
  courseId?:    string;
  onPlayActive: () => void;
  onSubject?:   (subject: any, semesterTitle: string) => void;
}) {
  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    const first = semesters.find((s) => getSemStatus(s) === 'active') ?? semesters[0];
    if (first?.id) init[first.id] = true;
    return init;
  });

  return (
    <View style={{ gap: 10 }}>
      {semesters.map((sem: any, i: number) => {
        const semId     = sem.id ?? String(i);
        const status    = getSemStatus(sem);
        const locked    = !enrolled;
        const isOpen    = !locked && !!open[semId];
        const subjects  = sem.subjects ?? [];
        const semTitle  = sem.title ?? sem.name ?? `Semester ${i + 1}`;
        const lessonCount = subjects.reduce(
          (n: number, s: any) => n + (lessonsMap[s.id]?.length ?? s.lessons?.length ?? 0), 0,
        );

        return (
          <SemesterBlock
            key={semId}
            semId={semId}
            semTitle={semTitle}
            status={status}
            locked={locked}
            isOpen={isOpen}
            subjects={subjects}
            lessonCount={lessonCount}
            lessonsMap={lessonsMap}
            onToggle={() => setOpen((p) => ({ ...p, [semId]: !isOpen }))}
            onPlayActive={onPlayActive}
            onSubject={onSubject ? (sub: any) => onSubject!(
              // Inject courseId + semesterId so StudentSubjectScreen can call progress APIs
              { ...sub, courseId: courseId ?? sub.courseId, semesterId: semId },
              semTitle,
            ) : undefined}
            sem={sem}
          />
        );
      })}
    </View>
  );
}

function SemesterBlock({
  semId, semTitle, status, locked, isOpen, subjects, lessonCount,
  lessonsMap, onToggle, onPlayActive, onSubject, sem,
}: any) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.semBlock, locked && styles.semBlockLocked]}>
      <Pressable
        onPress={locked ? undefined : onToggle}
        style={styles.semHead}
        disabled={locked}
      >
        <View style={[styles.semHeadIco, locked && styles.semHeadIcoLocked]}>
          {locked
            ? <Lock size={14} color={colors.muted} />
            : <GraduationCap size={16} color={colors.accent} />}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.semHeadTitle, locked && styles.semHeadTitleLocked]}>
            {semTitle}
          </Text>
          {status === 'upcoming' && sem.openDate ? (
            <Text style={styles.semHeadNote}>Opens {fmtDate(sem.openDate)}</Text>
          ) : status === 'disabled' && sem.endDate ? (
            <Text style={styles.semHeadNote}>Closed {fmtDate(sem.endDate)}</Text>
          ) : (
            <Text style={[styles.semHeadMeta, locked && styles.semHeadMetaLocked]}>
              {subjects.length} subject{subjects.length !== 1 ? 's' : ''} · {lessonCount} lesson{lessonCount !== 1 ? 's' : ''}
            </Text>
          )}
        </View>
        {!locked && (
          isOpen
            ? <ChevronUp   size={18} color="rgba(255,255,255,0.8)" />
            : <ChevronDown size={18} color="rgba(255,255,255,0.8)" />
        )}
      </Pressable>

      {isOpen && (
        <View style={styles.semBody}>
          {subjects.length === 0 ? (
            <Text style={styles.emptySubText}>No subjects yet.</Text>
          ) : (
            subjects.map((sub: any) => {
              const lessons: ApiLesson[] = lessonsMap[sub.id] ?? [];
              return (
                <View key={sub.id} style={styles.subjectBlock}>
                  <Pressable
                    style={styles.subjectHead}
                    onPress={onSubject ? () => onSubject!(sub) : undefined}
                  >
                    <View style={styles.subjectIco}>
                      <BookOpen size={13} color={colors.primary} />
                    </View>
                    <Text style={styles.subjectTitle}>{sub.title ?? sub.name ?? 'Subject'}</Text>
                    <View style={styles.subjectCountBadge}>
                      <Text style={styles.subjectCountText}>{lessons.length}</Text>
                    </View>
                    {onSubject && <ChevronRight size={14} color={colors.bodyGreen} />}
                  </Pressable>

                  {lessons.map((lesson: any, idx: number) => (
                    <LessonRow
                      key={lesson.id ?? idx}
                      index={idx + 1}
                      lesson={lesson}
                    />
                  ))}
                </View>
              );
            })
          )}
        </View>
      )}
    </View>
  );
}

function LessonRow({ index, lesson }: { index: number; lesson: ApiLesson }) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const hasVideo = !!(lesson.youtubeVideoId ?? (lesson as any).url);
  const hasFiles = !!((lesson as any).attachmentIds?.length || (lesson as any).attachments?.length);

  return (
    <View style={styles.lessonRow}>
      <View style={styles.lessonIco}>
        <PlayCircle size={14} color={colors.muted} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.lessonStep}>Lesson {index}</Text>
        <Text style={styles.lessonTitle} numberOfLines={2}>{lesson.title}</Text>
        <View style={styles.lessonMeta}>
          {hasVideo && (
            <View style={styles.lessonChip}>
              <TvMinimalPlay size={10} color={colors.error} />
              <Text style={styles.lessonChipText}>Video</Text>
            </View>
          )}
          {hasFiles && (
            <View style={styles.lessonChip}>
              <Paperclip size={10} color={colors.bodyGreen} />
              <Text style={styles.lessonChipText}>Files</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const createStyles = (colors: Colors) => StyleSheet.create({
  coverBox:        { height: 180, backgroundColor: colors.brand, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  coverPlaceholder:{ width: 96, height: 96, borderRadius: 24, backgroundColor: 'rgba(188,233,85,0.12)', alignItems: 'center', justifyContent: 'center' },

  head:            { paddingHorizontal: 16, paddingTop: 16, gap: 10 },
  title:           { fontSize: 22, fontWeight: '700', color: colors.primary, letterSpacing: -0.4, lineHeight: 26 },

  metaRow:         { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaChip:        { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 9999, backgroundColor: colors.lightGray },
  metaChipText:    { fontSize: 11, fontWeight: '600', color: colors.primary },

  pendingBadge:    { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 9999, backgroundColor: colors.warningBg, alignSelf: 'flex-start' },
  pendingBadgeText:{ fontSize: 12, fontWeight: '600', color: colors.warning },

  tabsWrap:        { paddingHorizontal: 16, marginTop: 16 },
  tabContent:      { padding: 16, gap: 14 },

  desc:            { fontSize: 14, color: colors.bodyGreen, lineHeight: 21 },

  featureGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  featureTile:     { width: '47%', padding: 14, backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14, gap: 4 },
  featureVal:      { fontSize: 18, fontWeight: '700', color: colors.primary },
  featureLabel:    { fontSize: 11, color: colors.bodyGreen },

  card:            { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14, padding: 14, gap: 4 },
  cardTitle:       { fontSize: 14, fontWeight: '700', color: colors.primary, marginBottom: 6 },
  semRow:          { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  semRowBorder:    { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  semIco:          { width: 32, height: 32, borderRadius: 9, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  semName:         { fontSize: 13, fontWeight: '700', color: colors.primary },
  semMeta:         { fontSize: 11, color: colors.bodyGreen, marginTop: 1 },

  // Curriculum
  semBlock:        { backgroundColor: colors.brand, borderRadius: 14, overflow: 'hidden' },
  semBlockLocked:  { backgroundColor: colors.lightGray },
  semHead:         { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  semHeadIco:      { width: 32, height: 32, borderRadius: 9, backgroundColor: 'rgba(188,233,85,0.16)', alignItems: 'center', justifyContent: 'center' },
  semHeadIcoLocked:{ backgroundColor: colors.stroke },
  semHeadTitle:    { fontSize: 14, fontWeight: '700', color: colors.white, letterSpacing: -0.2 },
  semHeadTitleLocked:{ color: colors.muted },
  semHeadMeta:     { fontSize: 11, color: 'rgba(255,255,255,0.55)', marginTop: 2 },
  semHeadMetaLocked:{ color: colors.muted },
  semHeadNote:     { fontSize: 11, color: colors.muted, marginTop: 2, fontStyle: 'italic' },
  semBody:         { paddingHorizontal: 8, paddingBottom: 8, gap: 8 },
  emptySubText:    { fontSize: 12, color: 'rgba(255,255,255,0.55)', paddingHorizontal: 4, paddingBottom: 4 },

  subjectBlock:    { backgroundColor: colors.surface, borderRadius: 12, padding: 8, gap: 6 },
  subjectHead:     { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4, paddingTop: 4 },
  subjectIco:      { width: 24, height: 24, borderRadius: 7, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  subjectTitle:    { flex: 1, fontSize: 13, fontWeight: '700', color: colors.primary },
  subjectCountBadge:{ paddingHorizontal: 7, paddingVertical: 2, borderRadius: 9999, backgroundColor: colors.lightGray },
  subjectCountText: { fontSize: 10, fontWeight: '700', color: colors.primary },

  lessonRow:       { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 10, backgroundColor: colors.lightGray, borderRadius: 10 },
  lessonIco:       { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  lessonStep:      { fontSize: 10, color: colors.bodyGreen, fontWeight: '600', letterSpacing: 0.3 },
  lessonTitle:     { fontSize: 13, fontWeight: '700', color: colors.primary, marginTop: 1 },
  lessonMeta:      { flexDirection: 'row', gap: 4, marginTop: 4 },
  lessonChip:      { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 9999, backgroundColor: colors.surface },
  lessonChipText:  { fontSize: 9, fontWeight: '700', color: colors.bodyGreen },

  lockedBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.lightGray,
    borderRadius: 10, padding: 12, marginBottom: 4,
  },
  lockedBannerText: { flex: 1, fontSize: 12, color: colors.muted, fontWeight: '500' },

  stickyBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: 1,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  barLabel:        { fontSize: 14, fontWeight: '700', color: colors.primary },
  barSub:          { fontSize: 11, color: colors.bodyGreen, marginTop: 2 },
});
