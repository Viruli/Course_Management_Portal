import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Dimensions, Image, Linking,
  Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  ArrowLeft, Check, ChevronRight, Paperclip, Play, TvMinimalPlay,
} from 'lucide-react-native';

const SCREEN_WIDTH = Dimensions.get('window').width;
const VIDEO_HEIGHT = Math.round((SCREEN_WIDTH - 32) * (9 / 16));
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { Button } from '../../components/Button';
import { Progress } from '../../components/Progress';
import { listLessons, ApiLesson } from '../../services/subjects';
import {
  getSubjectProgress, updateLastAccessed, ApiSubjectProgress,
} from '../../services/progress';
import { DebugPanel } from '../../components/DebugPanel';
import { getAttachmentDownloadUrl } from '../../services/attachments';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  route: {
    params: {
      subject:       any;
      semesterTitle: string;
      batchId?:      string;
    };
  };
  navigation: any;
}

function extractYoutubeId(input: string | null | undefined): string | null {
  if (!input) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(input.trim())) return input.trim();
  const patterns = [
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
  ];
  for (const p of patterns) { const m = input.match(p); if (m) return m[1]; }
  return null;
}

// Returns how many lessons are "done" and which one to resume.
// Backend uses 'state': not_started | in_progress | completed
function computeLessonStates(
  progress: ApiSubjectProgress | null,
  lessons: ApiLesson[],
): { completedSet: Set<string>; resumeIndex: number } {
  if (!progress) return { completedSet: new Set(), resumeIndex: 0 };

  if (progress.state === 'completed') {
    return { completedSet: new Set(lessons.map((l) => l.id)), resumeIndex: lessons.length };
  }
  if (progress.state === 'in_progress') {
    // No per-lesson API — first lesson shown as the resume point
    return { completedSet: new Set(), resumeIndex: 0 };
  }
  return { completedSet: new Set(), resumeIndex: 0 };
}

export function StudentSubjectScreen({ route, navigation }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const { subject, semesterTitle, batchId } = route.params;

  const [lessons,       setLessons]       = useState<ApiLesson[]>([]);
  const [progress,      setProgress]      = useState<ApiSubjectProgress | null>(null);
  const [loading,       setLoading]       = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const subjectId   = subject?.id as string | undefined;
  const courseId    = subject?.courseId as string | undefined;
  const semesterId  = subject?.semesterId as string | undefined;
  const title       = subject?.title ?? subject?.name ?? 'Subject';
  const description = subject?.description ?? null;
  const ytId        = extractYoutubeId(subject?.youtubeVideoId ?? subject?.url);
  const attachments: any[] = subject?.attachments ?? [];

  // Derive subject index from semester if available
  const subjectIndex = subject?.order ?? subject?.sortOrder ?? null;

  useEffect(() => {
    if (!subjectId) { setLoading(false); return; }
    let cancelled = false;

    const load = async () => {
      console.log('[Subject] Loading — subjectId:', subjectId, 'courseId:', courseId, 'semesterId:', semesterId);

      const [lessonsResult, progressResult] = await Promise.allSettled([
        listLessons(subjectId),
        getSubjectProgress(subjectId),
      ]);

      if (cancelled) return;

      if (lessonsResult.status === 'fulfilled') {
        const raw = lessonsResult.value.data as any;
        const items = Array.isArray(raw) ? raw : (raw?.items ?? raw?.lessons ?? []);
        console.log('[Subject] Lessons loaded:', items.length);
        setLessons(items);
      } else {
        console.warn('[Subject] Lessons FAILED:', (lessonsResult as any).reason?.message);
      }

      if (progressResult.status === 'fulfilled') {
        console.log('[Subject] Progress loaded:', JSON.stringify(progressResult.value.data));
        setProgress(progressResult.value.data);
      } else {
        console.warn('[Subject] Progress FAILED (404 is normal on first access):', (progressResult as any).reason?.message);
      }

      setLoading(false);
    };
    load();

    // Fire-and-forget last accessed — logs success/failure
    if (courseId && semesterId) {
      console.log('[Subject] Calling updateLastAccessed — subjectId:', subjectId, 'courseId:', courseId, 'semesterId:', semesterId);
      updateLastAccessed(subjectId, { courseId, semesterId })
        .then((r) => console.log('[Subject] updateLastAccessed OK:', JSON.stringify(r.data)))
        .catch((e) => console.warn('[Subject] updateLastAccessed FAILED:', e?.message ?? e));
    } else {
      console.warn('[Subject] updateLastAccessed SKIPPED — missing courseId or semesterId', { courseId, semesterId });
    }

    return () => { cancelled = true; };
  }, [subjectId]);

  // Refetch subject progress on focus (e.g. returning from LessonPlayer after mark complete)
  useFocusEffect(
    useCallback(() => {
      if (!subjectId) return;
      console.log('[Subject] useFocusEffect — refetching progress for subjectId:', subjectId);
      getSubjectProgress(subjectId)
        .then((r) => {
          console.log('[Subject] Focus refetch progress:', JSON.stringify(r.data));
          setProgress(r.data);
        })
        .catch((e) => console.warn('[Subject] Focus refetch FAILED (404=normal):', e?.message ?? e));
    }, [subjectId]),
  );

  const { completedSet, resumeIndex } = computeLessonStates(progress, lessons);
  const doneCount = completedSet.size;
  const nextLesson = lessons[resumeIndex];

  const handleLessonPress = (lesson: ApiLesson, idx: number) => {
    navigation.navigate('LessonPlayer', {
      lesson,
      lessonIndex:  idx,
      lessons,
      subjectTitle: title,
      subjectId,
      courseId,
      semesterId,
      batchId,
      completedLessons: Array.from(completedSet), // pass as array, Screen converts back to Set
    });
  };

  const handleDownload = async (attachmentId: string) => {
    setDownloadingId(attachmentId);
    try {
      const res = await getAttachmentDownloadUrl(attachmentId);
      await Linking.openURL(res.data.downloadUrl);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'FORBIDDEN') {
        toast.error('Enroll in this course to access attachments.');
      } else {
        toast.error('Could not open attachment. Please try again.');
      }
    } finally {
      setDownloadingId(null);
    }
  };

  const subtitleText = subjectIndex != null
    ? `${semesterTitle} · Subject ${subjectIndex}`
    : semesterTitle;

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title={title}
        subtitle={subtitleText}
        leading={
          <IconBtn onPress={() => navigation.goBack()}>
            <ArrowLeft size={20} color={colors.primary} />
          </IconBtn>
        }
      />

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        {/* YouTube video — thumbnail tap-to-play */}
        {ytId ? (
          <Pressable
            style={[styles.videoCard, { height: VIDEO_HEIGHT }]}
            onPress={() => {
              const appUrl = `youtube://watch?v=${ytId}`;
              const webUrl = `https://www.youtube.com/watch?v=${ytId}`;
              Linking.canOpenURL(appUrl)
                .then((ok) => Linking.openURL(ok ? appUrl : webUrl))
                .catch(() => Linking.openURL(webUrl));
            }}
          >
            <Image
              source={{ uri: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
            <View style={styles.videoOverlay} />
            <View style={styles.ytPlayBtn}>
              <TvMinimalPlay size={28} color="#fff" />
            </View>
            <View style={styles.youtubeBadge}>
              <Text style={styles.youtubeBadgeText}>▶ YOUTUBE</Text>
            </View>
            <View style={styles.tapHint}>
              <Text style={styles.tapHintText}>Tap to watch</Text>
            </View>
          </Pressable>
        ) : (
          <View style={[styles.videoCard, { height: VIDEO_HEIGHT }, styles.videoCardEmpty]}>
            <TvMinimalPlay size={28} color="rgba(255,255,255,0.25)" />
            <Text style={styles.noVideoText}>No video for this subject</Text>
          </View>
        )}

        {/* ── DEBUG CARD ── remove after testing ───────────────────────── */}
        <View style={{ backgroundColor: '#0d1117', borderRadius: 10, padding: 10, gap: 3 }}>
          <Text style={{ fontSize: 9, fontWeight: '700', color: '#BCE955', letterSpacing: 0.6 }}>SUBJECT DEBUG</Text>
          <Text style={{ fontSize: 9, color: '#8b949e', fontFamily: 'monospace' }}>subjectId:  {subjectId ?? 'undefined'}</Text>
          <Text style={{ fontSize: 9, color: '#8b949e', fontFamily: 'monospace' }}>courseId:   {courseId  ?? 'undefined'}</Text>
          <Text style={{ fontSize: 9, color: '#8b949e', fontFamily: 'monospace' }}>semesterId: {semesterId ?? 'undefined'}</Text>
          <Text style={{ fontSize: 9, color: '#8b949e', fontFamily: 'monospace' }}>lessons:    {lessons.length}</Text>
          <Text style={{ fontSize: 9, color: '#8b949e', fontFamily: 'monospace' }}>progress.state: {progress?.state ?? 'null (not fetched yet)'}</Text>
          <Text style={{ fontSize: 9, color: '#8b949e', fontFamily: 'monospace' }}>doneCount:  {doneCount} / {lessons.length}</Text>
        </View>
        <DebugPanel tags={['progress.subject', 'progress.access', 'progress.complete', 'lessons.list']} title="Progress debug" />
        {/* ────────────────────────────────────────────────────────────── */}

        {/* Description */}
        {description ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>About this subject</Text>
            <Text style={styles.bodyText}>{description}</Text>
          </View>
        ) : null}

        {/* Progress summary */}
        {!loading && lessons.length > 0 && (
          <View style={styles.progressCard}>
            <View style={styles.progressMeta}>
              <Text style={styles.progressText}>
                {lessons.length} lesson{lessons.length !== 1 ? 's' : ''}
              </Text>
              <Text style={styles.progressText}>
                {doneCount} / {lessons.length} done
              </Text>
            </View>
            <Progress
              pct={lessons.length > 0 ? Math.round((doneCount / lessons.length) * 100) : 0}
            />
          </View>
        )}

        {/* Lesson list */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            Lessons {loading ? '' : `(${lessons.length})`}
          </Text>

          {loading ? (
            <ActivityIndicator color={colors.primary} />
          ) : lessons.length === 0 ? (
            <Text style={styles.muted}>No lessons added yet.</Text>
          ) : (
            <View style={{ gap: 8 }}>
              {lessons.map((lesson, idx) => {
                const isDone       = completedSet.has(lesson.id);
                const isResume = !isDone && idx === resumeIndex && progress?.state === 'in_progress';
                const hasVideo     = !!(lesson.youtubeVideoId ?? (lesson as any).url);
                const attachCount  = (lesson.attachmentIds?.length ?? 0);

                return (
                  <Pressable
                    key={lesson.id}
                    style={[styles.lessonRow, isDone && styles.lessonRowDone]}
                    onPress={() => handleLessonPress(lesson, idx)}
                  >
                    {/* Status icon */}
                    {isDone ? (
                      <View style={styles.lessonIconDone}>
                        <Check size={14} color="#fff" />
                      </View>
                    ) : isResume ? (
                      <View style={styles.lessonIconResume}>
                        <Play size={12} color={colors.primary} fill={colors.primary} />
                      </View>
                    ) : (
                      <View style={styles.lessonIconNum}>
                        <Text style={styles.lessonNumText}>{idx + 1}</Text>
                      </View>
                    )}

                    {/* Content */}
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={styles.lessonTitle} numberOfLines={2}>
                        {lesson.title || `Lesson ${idx + 1}`}
                      </Text>
                      <View style={styles.lessonMeta}>
                        {hasVideo && (
                          <Text style={styles.metaChip}>Video</Text>
                        )}
                        {attachCount > 0 && (
                          <Text style={styles.metaChip}>Attachments {attachCount}</Text>
                        )}
                      </View>
                    </View>

                    {/* Right side */}
                    {isDone ? (
                      <View style={styles.doneBadge}>
                        <Text style={styles.doneBadgeText}>Done</Text>
                      </View>
                    ) : isResume ? (
                      <View style={styles.resumeBtn}>
                        <Play size={11} color={colors.primary} fill={colors.primary} />
                        <Text style={styles.resumeBtnText}>Resume</Text>
                      </View>
                    ) : (
                      <ChevronRight size={16} color={colors.muted} />
                    )}
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* Subject-level attachments */}
        {attachments.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Study material</Text>
            <View style={{ gap: 8 }}>
              {attachments.map((att: any) => {
                const attId   = att.id;
                const attName = att.filename ?? att.fileName ?? att.name ?? 'File';
                const isLoading = downloadingId === attId;
                return (
                  <Pressable
                    key={attId}
                    style={styles.attachRow}
                    onPress={() => handleDownload(attId)}
                    disabled={isLoading}
                  >
                    <Paperclip size={14} color={colors.primary} />
                    <Text style={styles.attachName} numberOfLines={1}>{attName}</Text>
                    {isLoading
                      ? <ActivityIndicator size="small" color={colors.primary} />
                      : <ChevronRight size={14} color={colors.muted} />}
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Sticky bottom bar — continue button */}
      {!loading && nextLesson && lessons.length > 0 && (
        <View style={styles.stickyBar}>
          <Button
            full
            variant="lime"
            size="lg"
            leftIcon={<Play size={16} color={colors.primary} fill={colors.primary} />}
            onPress={() => handleLessonPress(nextLesson, resumeIndex)}
          >
            {progress?.state === 'in_progress'
              ? `Continue lesson ${resumeIndex + 1}`
              : `Start lesson 1`}
          </Button>
        </View>
      )}
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body: { padding: 16, gap: 14, paddingBottom: 40 },

  videoCard: {
    borderRadius: 16, overflow: 'hidden',
    backgroundColor: '#000',
    justifyContent: 'center', alignItems: 'center',
  },
  videoCardEmpty: { backgroundColor: colors.brand },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  ytPlayBtn: {
    width: 68, height: 48, borderRadius: 12,
    backgroundColor: '#FF0000',
    alignItems: 'center', justifyContent: 'center',
  },
  youtubeBadge: {
    position: 'absolute', top: 10, right: 10,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
  },
  youtubeBadgeText: { fontSize: 10, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },
  tapHint: {
    position: 'absolute', bottom: 10, left: 0, right: 0, alignItems: 'center',
  },
  tapHintText:  { fontSize: 11, color: 'rgba(255,255,255,0.75)', fontWeight: '600' },
  noVideoText:  { fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 8 },

  section: {
    gap: 12, padding: 14,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 16,
  },
  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: colors.bodyGreen,
    letterSpacing: 0.6, textTransform: 'uppercase',
  },
  bodyText: { fontSize: 14, color: colors.primary, lineHeight: 22 },
  muted:    { fontSize: 13, color: colors.muted },

  progressCard: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 16,
    padding: 14, gap: 8,
  },
  progressMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  progressText: { fontSize: 11, fontWeight: '600', color: colors.bodyGreen },

  lessonRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, borderRadius: 12,
    borderColor: colors.stroke, borderWidth: 1,
    backgroundColor: colors.surface,
  },
  lessonRowDone: { backgroundColor: colors.successBg, borderColor: 'rgba(61,181,95,0.20)' },

  lessonIconDone: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.success,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  lessonIconResume: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  lessonIconNum: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  lessonNumText:  { fontSize: 13, fontWeight: '700', color: colors.primary },
  lessonTitle:    { fontSize: 13, fontWeight: '700', color: colors.primary },
  lessonMeta:     { flexDirection: 'row', gap: 6 },
  metaChip:       { fontSize: 10, color: colors.bodyGreen, fontWeight: '600' },

  doneBadge: {
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 9999,
    backgroundColor: colors.success,
  },
  doneBadgeText: { fontSize: 10, fontWeight: '700', color: '#fff' },

  resumeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 9999,
    backgroundColor: colors.accent,
  },
  resumeBtnText: { fontSize: 11, fontWeight: '700', color: colors.primary },

  attachRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, borderRadius: 12,
    backgroundColor: colors.lightGray,
  },
  attachName: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.primary },

  stickyBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 28,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: 1,
  },
});
