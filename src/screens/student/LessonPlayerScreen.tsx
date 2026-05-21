import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Dimensions, Image, Linking,
  Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import {
  ArrowLeft, Check, ChevronLeft, ChevronRight, Download, MoreVertical, Paperclip, TvMinimalPlay,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { Button } from '../../components/Button';
import { markSubjectComplete, updateLastAccessed } from '../../services/progress';
import { getAttachmentDownloadUrl } from '../../services/attachments';
import { ApiLesson } from '../../services/subjects';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

const SCREEN_WIDTH  = Dimensions.get('window').width;
const VIDEO_HEIGHT  = Math.round((SCREEN_WIDTH - 32) * (9 / 16)); // 16:9, accounting for padding

interface Props {
  route?: {
    params?: {
      lesson?:           ApiLesson;
      lessonIndex?:      number;
      lessons?:          ApiLesson[];
      subjectTitle?:     string;
      subjectId?:        string;
      courseId?:         string;
      semesterId?:       string;
      batchId?:          string;
      completedLessons?: string[]; // array of lesson IDs
    };
  };
  onBack:     () => void;
  onComplete: () => void;
}

function openYoutube(videoId: string) {
  const appUrl = `youtube://watch?v=${videoId}`;
  const webUrl = `https://www.youtube.com/watch?v=${videoId}`;
  Linking.canOpenURL(appUrl)
    .then((supported) => Linking.openURL(supported ? appUrl : webUrl))
    .catch(() => Linking.openURL(webUrl));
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

export function LessonPlayerScreen({ route, onBack, onComplete }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const params         = route?.params;
  const lessons        = params?.lessons       ?? [];
  const subjectTitle   = params?.subjectTitle  ?? 'Subject';
  const subjectId      = params?.subjectId;
  const courseId       = params?.courseId;
  const semesterId     = params?.semesterId;
  const batchId        = params?.batchId;
  const passedCompleted = params?.completedLessons;

  const [currentIdx,    setCurrentIdx]    = useState(params?.lessonIndex ?? 0);
  const [completedSet,  setCompletedSet]  = useState<Set<string>>(
    () => new Set(passedCompleted ?? []),
  );
  const [marking,       setMarking]       = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const lesson = lessons[currentIdx] ?? params?.lesson;

  const ytId = useMemo(() => {
    if (!lesson) return null;
    const raw = lesson as any;
    const candidate =
      raw.youtubeVideoId ?? raw.youtubeUrl ?? raw.videoId ??
      raw.videoUrl ?? raw.url ?? raw.video ?? raw.youtube_video_id ?? null;
    return extractYoutubeId(typeof candidate === 'string' ? candidate : null);
  }, [lesson]);

  const isCompleted = !!(lesson && completedSet.has(lesson.id));
  const isFirst     = currentIdx === 0;
  const isLast      = currentIdx >= lessons.length - 1;

  // Fire-and-forget last accessed on subject change
  useEffect(() => {
    if (!subjectId || !courseId || !semesterId) return;
    updateLastAccessed(subjectId, { courseId, semesterId }).catch(() => {});
  }, [subjectId, currentIdx]);

  const handleMarkComplete = async () => {
    if (!lesson || marking || isCompleted) {
      console.warn('[Lesson] markComplete SKIPPED — missing data or already marking', { hasLesson: !!lesson, subjectId, courseId, semesterId, marking, isCompleted });
      return;
    }
    if (!subjectId || !courseId || !semesterId) {
      console.error('[Lesson] markComplete BLOCKED — missing context:', { subjectId, courseId, semesterId });
      toast.error('Missing course context — cannot save progress.');
      return;
    }
    console.log('[Lesson] Calling markSubjectComplete —', { subjectId, courseId, semesterId });
    setMarking(true);
    try {
      const result = await markSubjectComplete(subjectId, { courseId, semesterId });
      console.log('[Lesson] markSubjectComplete OK:', JSON.stringify(result.data));
      setCompletedSet((prev) => new Set([...prev, lesson.id]));
      toast.success('Subject marked complete! ✓');
      // Navigate back to subject screen so the student sees the tick + updated progress
      setTimeout(() => {
        onComplete();
      }, 700);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'SEMESTER_DISABLED') {
        toast.error('This semester has ended — progress cannot be recorded.');
      } else {
        toast.error('Could not mark complete. Please try again.');
      }
    } finally {
      setMarking(false);
    }
  };

  const handleDownload = async (attachmentId: string, fileName?: string) => {
    if (downloadingId) return;
    setDownloadingId(attachmentId);
    try {
      // 1. Get the signed download URL
      const res         = await getAttachmentDownloadUrl(attachmentId);
      const downloadUrl = res.data.downloadUrl;

      // 2. Derive a safe local filename
      const ext       = fileName?.split('.').pop() ?? 'pdf';
      const localName = fileName ?? `attachment_${attachmentId.slice(-8)}.${ext}`;
      const localUri  = `${FileSystem.cacheDirectory ?? ''}${localName}`;

      // 3. Download to device cache
      toast.info('Downloading…');
      const result = await FileSystem.downloadAsync(downloadUrl, localUri);

      if (result.status !== 200) {
        toast.error('Download failed. Please try again.');
        return;
      }

      // 4. Share / save via native share sheet
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(result.uri, {
          mimeType:   result.headers?.['content-type'] ?? 'application/octet-stream',
          dialogTitle: `Save ${localName}`,
          UTI:        ext === 'pdf' ? 'com.adobe.pdf' : 'public.item',
        });
      } else {
        toast.info('File saved to cache. Sharing not available on this device.');
      }
    } catch (err) {
      if (err instanceof ApiError && (err.code === 'FORBIDDEN' || err.code === 'ENROLLMENT_REQUIRED')) {
        toast.error('Enroll in this course to access attachments.');
      } else {
        toast.error('Download failed. Please try again.');
      }
    } finally {
      setDownloadingId(null);
    }
  };

  if (!lesson) {
    return (
      <ScreenContainer edges={['top']} bg={colors.pageBg}>
        <AppBar
          leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        />
        <ActivityIndicator color={colors.primary} style={{ marginTop: 60 }} />
      </ScreenContainer>
    );
  }

  const attachmentIds: string[] = (lesson as any).attachmentIds ?? [];
  const lessonNumber = currentIdx + 1;

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title={`Lesson ${lessonNumber}`}
        subtitle={lesson.title}
        leading={
          <IconBtn onPress={onBack}>
            <ArrowLeft size={20} color={colors.primary} />
          </IconBtn>
        }
        trailing={
          <IconBtn onPress={() => {}}>
            <MoreVertical size={20} color={colors.primary} />
          </IconBtn>
        }
      />

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        {/* YouTube video — thumbnail tap-to-play (opens YouTube app or browser) */}
        {ytId ? (
          <Pressable
            style={[styles.videoCard, { height: VIDEO_HEIGHT }]}
            onPress={() => openYoutube(ytId)}
          >
            <Image
              source={{ uri: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
            {/* Dark overlay */}
            <View style={styles.videoOverlay} />
            {/* Red YouTube play button */}
            <View style={styles.ytPlayBtn}>
              <View style={styles.ytPlayBtnInner}>
                <TvMinimalPlay size={28} color="#fff" />
              </View>
            </View>
            {/* YouTube badge */}
            <View style={styles.youtubeBadge}>
              <Text style={styles.youtubeBadgeText}>▶ YOUTUBE</Text>
            </View>
            {/* Tap hint */}
            <View style={styles.tapHint}>
              <Text style={styles.tapHintText}>Tap to watch</Text>
            </View>
          </Pressable>
        ) : (
          <View style={[styles.videoCard, { height: VIDEO_HEIGHT }, styles.videoCardEmpty]}>
            <TvMinimalPlay size={32} color="rgba(255,255,255,0.30)" />
            <Text style={styles.noVideoText}>No video for this lesson</Text>
          </View>
        )}

        {/* ── DEBUG CARD ── remove after testing ───────────────────────── */}
        <View style={{ backgroundColor: '#0d1117', borderRadius: 10, padding: 10, gap: 3 }}>
          <Text style={{ fontSize: 9, fontWeight: '700', color: '#BCE955', letterSpacing: 0.6 }}>LESSON DEBUG</Text>
          <Text style={{ fontSize: 9, color: '#8b949e', fontFamily: 'monospace' }}>subjectId:  {subjectId ?? 'undefined ⚠️'}</Text>
          <Text style={{ fontSize: 9, color: '#8b949e', fontFamily: 'monospace' }}>courseId:   {courseId  ?? 'undefined ⚠️'}</Text>
          <Text style={{ fontSize: 9, color: '#8b949e', fontFamily: 'monospace' }}>semesterId: {semesterId ?? 'undefined ⚠️'}</Text>
          <Text style={{ fontSize: 9, color: '#8b949e', fontFamily: 'monospace' }}>lesson.id:  {lesson?.id ?? 'undefined'}</Text>
          <Text style={{ fontSize: 9, color: '#8b949e', fontFamily: 'monospace' }}>isCompleted: {String(isCompleted)}</Text>
          <Text style={{ fontSize: 9, color: '#8b949e', fontFamily: 'monospace' }}>lessons in subject: {lessons.length}</Text>
        </View>
        {/* ────────────────────────────────────────────────────────────── */}

        {/* Lesson metadata row */}
        <View style={styles.metaRow}>
          <View style={styles.metaChip}>
            <TvMinimalPlay size={12} color={colors.bodyGreen} />
            <Text style={styles.metaChipText}>Video lesson</Text>
          </View>
          <View style={styles.metaChip}>
            <Text style={styles.metaChipText}>
              {subjectTitle}
            </Text>
          </View>
        </View>

        {/* Lesson title */}
        <Text style={styles.lessonTitle}>{lesson.title}</Text>

        {/* Lesson number in context */}
        {lessons.length > 1 && (
          <Text style={styles.lessonContext}>
            Lesson {lessonNumber} of {lessons.length}
          </Text>
        )}

        {/* Description */}
        {lesson.description ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>About this lesson</Text>
            <Text style={styles.descText}>{lesson.description}</Text>
          </View>
        ) : null}

        {/* Attachments */}
        {attachmentIds.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>
              Attachments ({attachmentIds.length})
            </Text>
            <View style={{ gap: 8 }}>
              {attachmentIds.map((attId, i) => {
                // Try to get filename from lesson attachments array if embedded
                const attachObj = (lesson as any).attachments?.find((a: any) => a.id === attId);
                const fileName  = attachObj?.filename ?? attachObj?.fileName ?? attachObj?.name;
                return (
                  <View key={attId} style={styles.attachCard}>
                    <View style={styles.attachIcon}>
                      <Paperclip size={16} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.attachName} numberOfLines={1}>
                        {fileName ?? `Attachment ${i + 1}`}
                      </Text>
                      {attachObj?.sizeBytes ? (
                        <Text style={styles.attachMeta}>
                          {(attachObj.sizeBytes / 1024).toFixed(0)} KB
                        </Text>
                      ) : null}
                    </View>
                    <Pressable
                      style={styles.saveBtn}
                      onPress={() => handleDownload(attId, fileName)}
                      disabled={downloadingId === attId}
                    >
                      {downloadingId === attId ? (
                        <ActivityIndicator size="small" color={colors.primary} />
                      ) : (
                        <>
                          <Download size={13} color={colors.primary} />
                          <Text style={styles.saveBtnText}>Save</Text>
                        </>
                      )}
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Lesson navigation — inline prev/next within subject */}
        {lessons.length > 1 && (
          <View style={styles.inlinePrevNext}>
            <Pressable
              style={[styles.inlineNavBtn, isFirst && styles.inlineNavBtnDisabled]}
              onPress={() => !isFirst && setCurrentIdx(currentIdx - 1)}
              disabled={isFirst}
            >
              <ChevronLeft size={16} color={isFirst ? colors.muted : colors.primary} />
              <Text style={[styles.inlineNavText, isFirst && { color: colors.muted }]}>
                Prev
              </Text>
            </Pressable>

            <View style={styles.inlineDots}>
              {lessons.map((_, i) => (
                <Pressable
                  key={i}
                  onPress={() => setCurrentIdx(i)}
                  style={[styles.dot, i === currentIdx && styles.dotActive]}
                />
              ))}
            </View>

            <Pressable
              style={[styles.inlineNavBtn, isLast && styles.inlineNavBtnDisabled]}
              onPress={() => !isLast && setCurrentIdx(currentIdx + 1)}
              disabled={isLast}
            >
              <Text style={[styles.inlineNavText, isLast && { color: colors.muted }]}>
                Next
              </Text>
              <ChevronRight size={16} color={isLast ? colors.muted : colors.primary} />
            </Pressable>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Sticky bottom bar */}
      <View style={styles.stickyBar}>
        <Pressable
          style={[styles.prevBtn, isFirst && styles.prevBtnDisabled]}
          onPress={() => !isFirst && setCurrentIdx(currentIdx - 1)}
          disabled={isFirst}
        >
          <ChevronLeft size={18} color={isFirst ? colors.muted : colors.primary} />
          <Text style={[styles.prevBtnText, isFirst && { color: colors.muted }]}>Prev</Text>
        </Pressable>

        <View style={{ flex: 1 }}>
          <Button
            full
            size="lg"
            variant={isCompleted ? 'secondary' : 'primary'}
            disabled={marking || isCompleted}
            onPress={handleMarkComplete}
            leftIcon={
              isCompleted
                ? <Check size={16} color={colors.success} />
                : marking
                  ? undefined
                  : <Check size={16} color={colors.white} />
            }
            loading={marking}
          >
            {isCompleted ? 'Completed' : 'Mark as complete'}
          </Button>
        </View>
      </View>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body: { padding: 16, gap: 14, paddingBottom: 40 },

  debugCard: {
    backgroundColor: '#1a1a2e', borderRadius: 10, padding: 10, gap: 3,
  },
  debugTitle: { fontSize: 10, fontWeight: '700', color: '#BCE955', letterSpacing: 0.6, marginBottom: 4 },
  debugText:  { fontSize: 10, color: '#aaa', fontFamily: 'monospace' },

  videoCard: {
    borderRadius: 16, overflow: 'hidden',
    backgroundColor: '#000',
    justifyContent: 'center', alignItems: 'center',
  },
  videoCardEmpty:  { backgroundColor: colors.brand },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  ytPlayBtn: {
    width: 68, height: 48, borderRadius: 12,
    backgroundColor: '#FF0000',
    alignItems: 'center', justifyContent: 'center',
  },
  ytPlayBtnInner: { marginLeft: 3 },
  youtubeBadge: {
    position: 'absolute', top: 10, right: 10,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
  },
  youtubeBadgeText: { fontSize: 10, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },
  tapHint: {
    position: 'absolute', bottom: 10, left: 0, right: 0,
    alignItems: 'center',
  },
  tapHintText: { fontSize: 11, color: 'rgba(255,255,255,0.75)', fontWeight: '600' },
  noVideoText: { fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 10 },

  metaRow: {
    flexDirection: 'row', gap: 8, flexWrap: 'wrap',
  },
  metaChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 9999,
    backgroundColor: colors.lightGray,
  },
  metaChipText: { fontSize: 11, fontWeight: '600', color: colors.bodyGreen },

  lessonTitle: {
    fontSize: 20, fontWeight: '800', color: colors.primary,
    letterSpacing: -0.4, lineHeight: 26,
  },
  lessonContext: { fontSize: 12, color: colors.muted, marginTop: -6 },

  section: {
    gap: 10, padding: 14,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 16,
  },
  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: colors.bodyGreen,
    letterSpacing: 0.6, textTransform: 'uppercase',
  },
  descText: { fontSize: 14, color: colors.primary, lineHeight: 22 },

  attachCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, borderRadius: 12, backgroundColor: colors.lightGray,
  },
  attachIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center',
  },
  attachName: { fontSize: 13, fontWeight: '600', color: colors.primary },
  attachMeta: { fontSize: 11, color: colors.bodyGreen, marginTop: 2 },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 9999,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    minWidth: 64,
  },
  saveBtnText: { fontSize: 12, fontWeight: '700', color: colors.primary },

  inlinePrevNext: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 14,
    padding: 12,
  },
  inlineNavBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9999,
    backgroundColor: colors.lightGray,
  },
  inlineNavBtnDisabled: { opacity: 0.4 },
  inlineNavText:  { fontSize: 13, fontWeight: '700', color: colors.primary },
  inlineDots:     { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 5 },
  dot:            { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.lightGray },
  dotActive:      { backgroundColor: colors.brand, width: 14 },

  stickyBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 28,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: 1,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  prevBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 9999,
    backgroundColor: colors.lightGray,
    borderColor: colors.stroke, borderWidth: 1,
  },
  prevBtnDisabled: { opacity: 0.4 },
  prevBtnText:     { fontSize: 13, fontWeight: '700', color: colors.primary },
});
