import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ArrowLeft, Bookmark, Share2, Star,
  Video, Clock, FileText, Award, Check, CheckCircle, PlayCircle,
  Plus, Play, ChevronDown, ChevronUp, ChevronRight, GraduationCap, BookOpen, Paperclip, TvMinimalPlay,
  CalendarDays, Lock,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { Avatar } from '../../components/Avatar';
import { Tabs } from '../../components/Tabs';
import { CourseCover } from '../../components/CourseCover';
import { Button } from '../../components/Button';
import { LESSON, SAMPLE_BUILDER_COURSE } from '../../data/mock';
import { toast } from '../../store/uiStore';
import { getCourseById, ApiCourseDetail } from '../../services/courses';
import { listLessons, ApiLesson } from '../../services/subjects';
import { listMyEnrollments, ApiEnrollment } from '../../services/studentEnrollments';
import { ApiError } from '../../services/api';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';
import type { Course, BuilderSemester, BuilderLesson } from '../../data/types';

interface Props {
  courseId?: string;
  course?: Course;
  batch?: string;        // batch name — displayed to user
  batchId?: string;      // batch ID — threaded into progress API calls
  onBack: () => void;
  onPlay: () => void;
  onEnrol: () => void;
  onSubject?: (subject: any, semesterTitle: string, batchId?: string) => void;
  isEnrolled?: boolean;
}

export function CourseDetailScreen({ courseId, course, batch, batchId, onBack, onPlay, onEnrol, onSubject, isEnrolled }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const [tab,        setTab]        = useState('overview');
  const [bookmarked, setBookmarked] = useState(false);
  const [apiCourse,  setApiCourse]  = useState<ApiCourseDetail | null>(null);
  const [enrolment,  setEnrolment]  = useState<ApiEnrollment | null>(null);
  const [lessonsMap, setLessonsMap] = useState<Record<string, ApiLesson[]>>({});

  // Fetch course detail + per-subject lessons
  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;
    getCourseById(courseId).then(async (r) => {
      if (cancelled) return;
      setApiCourse(r.data);
      const sems: any[] = Array.isArray((r.data as any).semesters) ? (r.data as any).semesters : [];
      const allSubjects = sems.flatMap((s: any) => s.subjects ?? []);
      const results = await Promise.allSettled(
        allSubjects.map((sub: any) => listLessons(sub.id)),
      );
      if (cancelled) return;
      const map: Record<string, ApiLesson[]> = {};
      allSubjects.forEach((sub: any, idx: number) => {
        const r2 = results[idx];
        map[sub.id] = r2.status === 'fulfilled' ? (r2.value.data ?? []) : [];
      });
      setLessonsMap(map);
    }).catch((err) => {
      if (!cancelled) {
        if (err instanceof ApiError && err.code === 'COURSE_NOT_FOUND') {
          toast.error('This course is no longer available.');
        } else {
          toast.error('Failed to load course details.');
        }
      }
    });
    return () => { cancelled = true; };
  }, [courseId]);

  // Fetch real enrollment state for this course
  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;
    listMyEnrollments().then((r) => {
      if (!cancelled) {
        const match = r.data.items.find((e) => e.courseId === courseId);
        if (match) setEnrolment(match);
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [courseId]);

  const title       = apiCourse?.title ?? course?.title ?? '';
  const hasProgress = (course?.progress ?? 0) > 0;
  // enrolled = API says approved, OR has mock progress, OR opened from enrolled bucket
  const enrolled    = enrolment?.state === 'approved' || hasProgress || !!isEnrolled;

  const handleBookmark = () => {
    setBookmarked((b) => {
      const next = !b;
      toast.info(next ? `Bookmarked "${title}".` : 'Removed bookmark.');
      return next;
    });
  };
  const handleShare = () => toast.info(`Sharing "${title}"…`);

  const curriculum   = apiCourse?.semesters ?? (SAMPLE_BUILDER_COURSE.semesters as any[]);
  const totalLessons = useMemo(
    () => curriculum.reduce((n: number, sem: any) =>
      n + (sem.subjects ?? []).reduce((m: number, s: any) =>
        m + (s.lessons?.length ?? 0), 0), 0),
    [curriculum],
  );

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        transparent
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={
          <>
            <IconBtn onPress={handleBookmark}>
              <Bookmark size={18} color={bookmarked ? colors.successDeep : colors.primary} fill={bookmarked ? colors.success : 'none'} />
            </IconBtn>
            <IconBtn onPress={handleShare}><Share2 size={18} color={colors.primary} /></IconBtn>
          </>
        }
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.coverWrap}>
          <CourseCover kind={course?.kind ?? 'cs'} emblem={course?.emblem ?? '📘'} tag={course?.tag ?? ''} height={180} />
        </View>

        <View style={styles.head}>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.meta}>
            <Star size={12} color={colors.warning} />
            <Text style={styles.metaB}>{course?.rating ?? '—'}</Text>
            <View style={styles.dotSep} />
            <Text style={styles.metaT}>{(course?.students ?? 0).toLocaleString() || '—'} students</Text>
            <View style={styles.dotSep} />
            <Text style={styles.metaT}>{course?.lessons ?? (apiCourse?.semesters?.length ?? 0)} {course ? 'lessons' : 'semesters'}</Text>
          </View>

          {/* Batch label — only shown when student is enrolled in a specific batch */}
          {batch ? (
            <View style={styles.batchRow}>
              <CalendarDays size={13} color={colors.primary} />
              <Text style={styles.batchText}>{batch}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.tabsWrap}>
          <Tabs
            items={[
              { id: 'overview',   label: 'Overview' },
              { id: 'curriculum', label: 'Curriculum', count: totalLessons },
            ]}
            active={tab}
            onChange={setTab}
          />
        </View>

        <View style={styles.tabContent}>
          {tab === 'overview' && (
            <>
              <Text style={styles.desc}>
                {apiCourse?.description ?? (course ? `A practical, paced introduction to ${course.tag?.toLowerCase() ?? 'this subject'}. ${LESSON.desc}` : '')}
              </Text>
              <View style={styles.featureGrid}>
                {[
                  { Icon: Video,    label: 'Video lessons', val: course?.lessons ?? totalLessons },
                  { Icon: Clock,    label: 'Total time',    val: course?.time ?? `${apiCourse?.semesters?.length ?? 0} semesters` },
                  { Icon: FileText, label: 'Worksheets',    val: 8 },
                  { Icon: Award,    label: 'Certificate',   val: 'On completion' },
                ].map(f => (
                  <View key={f.label} style={styles.feature}>
                    <View style={styles.featureIcon}>
                      <f.Icon size={14} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.featureLabel}>{f.label}</Text>
                      <Text style={styles.featureVal}>{String(f.val)}</Text>
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.card}>
                <Text style={styles.cardTitle}>What you'll learn</Text>
                {[
                  'Solid biblical foundations for daily life',
                  'Understanding of God\'s word through structured study',
                  'Practical application of faith in community',
                  'Deeper connection through cell groups',
                ].map(line => (
                  <View key={line} style={styles.learnRow}>
                    <Check size={14} color={colors.success} />
                    <Text style={styles.learnText}>{line}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {tab === 'curriculum' && (
            <CurriculumTree
              semesters={curriculum}
              lessonsMap={lessonsMap}
              onPlayActive={onPlay}
              onSubject={onSubject ? (sub, semTitle) => onSubject(sub, semTitle, batchId) : undefined}
            />
          )}

        </View>
      </ScrollView>

      <View style={styles.stickyBar}>
        <View style={{ flex: 1 }}>
          <Text style={styles.barLabelTop}>Course access</Text>
          <Text style={styles.barValue}>
            {enrolment?.state === 'approved'
              ? hasProgress ? `In progress · ${course?.progress ?? 0}%` : 'Enrolled · not started'
              : enrolment?.state === 'pending'
              ? 'Awaiting approval'
              : hasProgress ? `In progress · ${course?.progress ?? 0}%`
              : enrolled    ? 'Enrolled · not started'
              :               'Free with approval'}
          </Text>
        </View>
        {hasProgress || enrolment?.state === 'approved' ? (
          <Button size="lg" leftIcon={<Play size={16} color={colors.white} />} onPress={onPlay}>
            {hasProgress ? 'Resume' : 'Start'}
          </Button>
        ) : enrolled ? (
          <Button size="lg" leftIcon={<Play size={16} color={colors.white} />} onPress={onPlay}>Start</Button>
        ) : enrolment?.state === 'pending' ? (
          <Button size="lg" variant="secondary" disabled>Pending approval</Button>
        ) : (
          <Button
            size="lg"
            leftIcon={<Plus size={16} color={colors.white} />}
            onPress={onEnrol}
          >
            Request enrol
          </Button>
        )}
      </View>
    </ScreenContainer>
  );
}

// ── Semester date-gate helpers ────────────────────────────────────────────────
type SemesterStatus = 'active' | 'upcoming' | 'disabled';

function getSemesterStatus(sem: any): SemesterStatus {
  const now      = new Date();
  const openDate = sem.openDate ? new Date(sem.openDate) : null;
  const endDate  = sem.endDate  ? new Date(sem.endDate)  : null;
  if (endDate) { endDate.setHours(23, 59, 59, 999); }
  if (openDate && now < openDate) return 'upcoming';
  if (endDate  && now > endDate)  return 'disabled';
  return 'active';
}

function fmtSemDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function CurriculumTree({
  semesters, lessonsMap, onPlayActive, onSubject,
}: {
  semesters: BuilderSemester[];
  lessonsMap: Record<string, ApiLesson[]>;
  onPlayActive: () => void;
  onSubject?: (subject: any, semesterTitle: string) => void;
}) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  // Open the first active semester by default (skip locked ones)
  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    const firstActive = semesters.find((s) => getSemesterStatus(s) === 'active');
    if (firstActive) init[firstActive.id] = true;
    else if (semesters[0]) init[semesters[0].id] = true;
    return init;
  });

  return (
    <View style={{ gap: 10 }}>
      {semesters.map((sem, i) => {
        const semStatus    = getSemesterStatus(sem);
        const isLocked     = semStatus !== 'active';
        const isOpen       = !isLocked && !!open[sem.id];
        const subjects     = (sem as any).subjects ?? [];
        const subjectCount = subjects.length;
        const lessonCount  = subjects.reduce((n: number, s: any) => {
          const fetched = lessonsMap[s.id];
          return n + (fetched !== undefined ? fetched.length : (s.lessons?.length ?? 0));
        }, 0);
        const semTitle     = (sem as any).title ?? (sem as any).name ?? '';

        return (
          <View
            key={sem.id}
            style={[styles.curSemester, isLocked && styles.curSemesterLocked]}
          >
            <Pressable
              onPress={() => !isLocked && setOpen((p) => ({ ...p, [sem.id]: !isOpen }))}
              style={styles.curSemHead}
              disabled={isLocked}
            >
              <View style={[styles.curSemIco, isLocked && styles.curSemIcoLocked]}>
                {isLocked
                  ? <Lock size={14} color={isLocked ? colors.muted : colors.accent} />
                  : <GraduationCap size={16} color={colors.accent} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.curSemName, isLocked && styles.curSemNameLocked]}>
                  {semTitle}
                </Text>
                {semStatus === 'upcoming' && (sem as any).openDate ? (
                  <Text style={styles.curSemDateNote}>
                    Opens {fmtSemDate((sem as any).openDate)}
                  </Text>
                ) : semStatus === 'disabled' && (sem as any).endDate ? (
                  <Text style={styles.curSemDateNote}>
                    Closed after {fmtSemDate((sem as any).endDate)}
                  </Text>
                ) : (
                  <Text style={[styles.curSemMeta, isLocked && styles.curSemMetaLocked]}>
                    {subjectCount} subject{subjectCount === 1 ? '' : 's'} · {lessonCount} lesson{lessonCount === 1 ? '' : 's'}
                  </Text>
                )}
              </View>
              {isLocked ? null : isOpen
                ? <ChevronUp   size={18} color={colors.white} />
                : <ChevronDown size={18} color={colors.white} />}
            </Pressable>

            {isOpen && (
              <View style={styles.curSemBody}>
                {subjects.map((sub: any) => {
                  const lessons: any[] = lessonsMap[sub.id] ?? sub.lessons ?? [];
                  return (
                    <View key={sub.id} style={styles.curSubject}>
                      <Pressable
                        style={styles.curSubjectHead}
                        onPress={onSubject ? () => onSubject(sub, semTitle) : undefined}
                      >
                        <View style={styles.curSubjectIco}>
                          <BookOpen size={13} color={colors.primary} />
                        </View>
                        <Text style={styles.curSubjectTitle}>{sub.title}</Text>
                        <Text style={styles.curSubjectCount}>{lessons.length}</Text>
                        {onSubject && <ChevronRight size={14} color={colors.bodyGreen} />}
                      </Pressable>
                      {lessons.map((lesson: any, lessonIdx: number) => (
                        <CurriculumLesson
                          key={lesson.id}
                          index={lessonIdx + 1}
                          lesson={lesson}
                          isActive={i === 1 && lessonIdx === 0}
                          onPress={i === 1 && lessonIdx === 0 ? onPlayActive : undefined}
                        />
                      ))}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

function CurriculumLesson({
  index, lesson, isActive, onPress,
}: { index: number; lesson: BuilderLesson; isActive?: boolean; onPress?: () => void }) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const Icon      = isActive ? PlayCircle : CheckCircle;
  const iconColor = isActive ? colors.successDeep : colors.muted;
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.curLesson,
        isActive && { backgroundColor: 'rgba(188,233,85,0.10)', borderColor: 'rgba(188,233,85,0.40)' },
      ]}
    >
      <View style={styles.curLessonIco}>
        <Icon size={14} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.curLessonStep}>Lesson {index}</Text>
        <Text style={styles.curLessonTitle} numberOfLines={1}>{lesson.title}</Text>
        <View style={styles.curLessonMeta}>
          {lesson.url ? (
            <View style={styles.metaChip}>
              <TvMinimalPlay size={10} color={colors.error} />
              <Text style={styles.metaChipText}>Video</Text>
            </View>
          ) : null}
          {(lesson.attachments?.length ?? 0) > 0 ? (
            <View style={styles.metaChip}>
              <Paperclip size={10} color={colors.bodyGreen} />
              <Text style={styles.metaChipText}>{lesson.attachments!.length}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  coverWrap:      { paddingHorizontal: 16 },
  head:           { paddingHorizontal: 16, paddingTop: 16 },
  title:          { fontSize: 22, fontWeight: '700', color: colors.primary, letterSpacing: -0.4, lineHeight: 26 },
  meta:           { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  metaB:          { fontSize: 11, fontWeight: '700', color: colors.primary },
  metaT:          { fontSize: 11, fontWeight: '500', color: colors.bodyGreen },
  dotSep:         { width: 3, height: 3, borderRadius: 2, backgroundColor: colors.muted, marginHorizontal: 2 },
  batchRow:       { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 9999, backgroundColor: 'rgba(188,233,85,0.20)' },
  batchText:      { fontSize: 12, fontWeight: '700', color: colors.primary },
  tabsWrap:       { paddingHorizontal: 16, marginTop: 20 },
  tabContent:     { padding: 16, gap: 14 },
  desc:           { fontSize: 14, color: colors.bodyGreen, lineHeight: 20 },
  featureGrid:    { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  feature:        { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 12, width: '48%' },
  featureIcon:    { width: 32, height: 32, borderRadius: 9, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  featureLabel:   { fontSize: 11, color: colors.bodyGreen },
  featureVal:     { fontSize: 13, fontWeight: '700', color: colors.primary },
  card:           { padding: 14, gap: 8, backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14 },
  cardTitle:      { fontSize: 14, fontWeight: '700', color: colors.primary },
  learnRow:       { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  learnText:      { flex: 1, fontSize: 13, color: colors.bodyGreen, lineHeight: 18 },
  curSemester:        { backgroundColor: colors.brand, borderRadius: 14, overflow: 'hidden' },
  curSemesterLocked:  { backgroundColor: colors.lightGray },
  curSemHead:         { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  curSemIco:          { width: 32, height: 32, borderRadius: 9, backgroundColor: 'rgba(188,233,85,0.16)', alignItems: 'center', justifyContent: 'center' },
  curSemIcoLocked:    { backgroundColor: colors.stroke },
  curSemName:         { color: colors.white, fontSize: 14, fontWeight: '700', letterSpacing: -0.2 },
  curSemNameLocked:   { color: colors.muted },
  curSemMeta:         { color: 'rgba(255,255,255,0.55)', fontSize: 11, marginTop: 2 },
  curSemMetaLocked:   { color: colors.muted },
  curSemDateNote:     { fontSize: 11, color: colors.muted, marginTop: 2, fontStyle: 'italic' },
  curSemBody:     { paddingHorizontal: 8, paddingBottom: 8, gap: 8 },
  curSubject:     { backgroundColor: colors.surface, borderRadius: 12, padding: 8, gap: 6 },
  curSubjectHead: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4, paddingTop: 4 },
  curSubjectIco:  { width: 24, height: 24, borderRadius: 7, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  curSubjectTitle:{ flex: 1, fontSize: 13, fontWeight: '700', color: colors.primary, letterSpacing: -0.1 },
  curSubjectCount:{ fontSize: 10, fontWeight: '700', color: colors.primary, paddingHorizontal: 7, paddingVertical: 2, backgroundColor: colors.lightGray, borderRadius: 9999 },
  curLesson:      { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 10, backgroundColor: colors.lightGray, borderColor: 'transparent', borderWidth: 1, borderRadius: 10 },
  curLessonIco:   { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  curLessonStep:  { fontSize: 10, color: colors.bodyGreen, fontWeight: '600', letterSpacing: 0.3 },
  curLessonTitle: { fontSize: 13, fontWeight: '700', color: colors.primary, marginTop: 1 },
  curLessonMeta:  { flexDirection: 'row', gap: 4, marginTop: 4 },
  metaChip:       { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 9999, backgroundColor: colors.surface },
  metaChipText:   { fontSize: 9, fontWeight: '700', color: colors.bodyGreen },
  stickyBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: 1,
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  barLabelTop: { fontSize: 11, color: colors.bodyGreen, fontWeight: '500' },
  barValue:    { fontSize: 14, fontWeight: '700', color: colors.primary },
});
