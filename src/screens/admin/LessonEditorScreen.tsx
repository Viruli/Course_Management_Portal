import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import {
  ArrowLeft, Check, Trash2, Paperclip, TvMinimalPlay, Plus,
  FileText, File as FileIco, Image as ImageIco, Video as VideoIco,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { Button } from '../../components/Button';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';
import { useCourseBuilderStore } from '../../store/courseBuilderStore';
import { toast } from '../../store/uiStore';
import {
  createLesson,
  updateLesson as apiUpdateLesson,
  deleteLesson as apiDeleteLesson,
  youtubeIdFromInput, lessonVideoId, toYoutubeApiUrl,
} from '../../services/subjects';
import {
  uploadAttachment, deleteAttachment as apiDeleteAttachment,
  isAttachmentTypeAccepted, ATTACHMENT_MAX_BYTES,
} from '../../services/attachments';
import * as DocumentPicker from 'expo-document-picker';
import { ApiError } from '../../services/api';
import { DebugPanel } from '../../components/DebugPanel';
import type { BuilderAttachment } from '../../data/types';

type Props = {
  route: {
    params: {
      semesterId: string;
      subjectId: string;
      lessonId?: string;       // omitted → create mode
    };
  };
  navigation: any;
};

const attachmentIcon = (kind: BuilderAttachment['kind']) => {
  if (kind === 'pdf')   return FileText;
  if (kind === 'doc')   return FileIco;
  if (kind === 'image') return ImageIco;
  if (kind === 'video') return VideoIco;
  return FileIco;
};

function useDebouncedPatch(lessonId: string | undefined) {
  const timer   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<Parameters<typeof apiUpdateLesson>[1]>({});

  // On unmount just clear the timer — flush() must be called explicitly before
  // navigating away so the pending patch isn't silently dropped.
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const flush = () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    const body = pending.current;
    pending.current = {};
    if (lessonId && Object.keys(body).length > 0) {
      console.log('[LessonEditor DEBUG] flush pending patch →', body);
      apiUpdateLesson(lessonId, body).catch((e) => {
        console.log('[LessonEditor DEBUG] flush PATCH failed →', e?.message);
      });
    }
  };

  const patch = (p: Parameters<typeof apiUpdateLesson>[1]) => {
    if (!lessonId) return;
    pending.current = { ...pending.current, ...p };
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const body = pending.current;
      pending.current = {};
      console.log('[LessonEditor DEBUG] debounce fired →', body);
      apiUpdateLesson(lessonId, body).catch(() => {/* surface via debug panel */});
    }, 600);
  };

  return { patch, flush };
}

export function LessonEditorScreen({ route, navigation }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const { semesterId, subjectId, lessonId } = route.params;

  const lesson = useCourseBuilderStore((s) =>
    !lessonId ? null :
      s.course.semesters
        .find((x) => x.id === semesterId)?.subjects
        .find((x) => x.id === subjectId)?.lessons
        .find((x) => x.id === lessonId) ?? null
  );
  const addLesson         = useCourseBuilderStore((s) => s.addLesson);
  const updateLessonLocal = useCourseBuilderStore((s) => s.updateLesson);
  const removeLesson      = useCourseBuilderStore((s) => s.removeLesson);
  const addAttachment     = useCourseBuilderStore((s) => s.addAttachment);
  const removeAttachment  = useCourseBuilderStore((s) => s.removeAttachment);

  const isCreateMode = !lesson;

  // ── Create-mode local state ───────────────────────────────────────────────
  const [draft, setDraft] = useState({ title: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [createError, setCreateError] = useState('');

  // ── Edit-mode infrastructure ──────────────────────────────────────────────
  const [uploading, setUploading] = useState(false);
  const { patch, flush } = useDebouncedPatch(lessonId);

  // URL input is kept as a full URL string for UX, but stored/sent as a bare
  // YouTube video ID. Initialise from the lesson's stored ID (edit mode) or
  // empty (create mode). Falls back to the legacy `url` field for lessons that
  // were created before the youtubeVideoId migration.
  const [urlInput, setUrlInput] = useState(() => {
    if (!lesson) return '';
    const id = lessonVideoId(lesson);
    return id ? `https://youtu.be/${id}` : '';
  });

  // The form binds to either the draft (create) or the lesson (edit).
  const formTitle = isCreateMode ? draft.title       : (lesson!.title ?? '');
  const formDesc  = isCreateMode ? draft.description : (lesson!.description ?? '');
  const formUrl   = urlInput;

  const ytId = useMemo(() => youtubeIdFromInput(formUrl), [formUrl]);

  const onChangeTitle = (v: string) => {
    if (isCreateMode) {
      setDraft((d) => ({ ...d, title: v }));
      setCreateError('');
    } else {
      updateLessonLocal(semesterId, subjectId, lessonId!, { title: v });
      patch({ title: v });
    }
  };
  const onChangeDescription = (v: string) => {
    if (isCreateMode) {
      setDraft((d) => ({ ...d, description: v }));
      setCreateError('');
    } else {
      updateLessonLocal(semesterId, subjectId, lessonId!, { description: v });
      patch({ description: v });
    }
  };
  const onChangeUrl = (v: string) => {
    setUrlInput(v);
    if (isCreateMode) {
      setCreateError('');
    } else {
      if (v.trim() === '') {
        // User cleared the field — remove the video
        updateLessonLocal(semesterId, subjectId, lessonId!, { youtubeVideoId: null });
        patch({ youtubeVideoId: null });
        console.log('[LessonEditor DEBUG] cleared youtubeVideoId');
      } else {
        const id      = youtubeIdFromInput(v);
        const fullUrl = toYoutubeApiUrl(v) ?? undefined;
        if (id && fullUrl) {
          // Only update once we have a valid ID (not mid-typing).
          // Store the bare ID locally; send the full URL to the API.
          updateLessonLocal(semesterId, subjectId, lessonId!, { youtubeVideoId: id });
          patch({ youtubeVideoId: fullUrl });
          console.log('[LessonEditor DEBUG] youtubeVideoId debounced → id:', id, 'url:', fullUrl);
        }
      }
    }
  };

  const handleCreateLesson = async () => {
    if (!draft.title.trim()) { setCreateError('Title is required.'); return; }
    setSaving(true); setCreateError('');
    try {
      const title          = draft.title.trim();
      const description    = draft.description.trim();
      // Backend validates youtubeVideoId as a full URL — send the full URL, not the bare ID.
      const youtubeVideoId = toYoutubeApiUrl(urlInput) ?? undefined;

      console.log('[LessonEditor DEBUG] createLesson payload →', { title, description, youtubeVideoId });
      const r = await createLesson(subjectId, { title, description, youtubeVideoId });
      console.log('[LessonEditor DEBUG] createLesson response →', r.data);

      // addLesson creates a blank entry; immediately populate it with the
      // actual values so the lesson row in the builder shows the correct title.
      addLesson(semesterId, subjectId, r.data.id);
      updateLessonLocal(semesterId, subjectId, r.data.id, {
        title,
        description,
        // lessonVideoId extracts the bare ID from whatever format the backend returns
        youtubeVideoId: lessonVideoId(r.data),
      });

      toast.success(`Lesson "${title}" created.`);
      navigation.goBack();   // return to builder — tap the lesson row to edit further
    } catch (err) {
      if (err instanceof ApiError) setCreateError(`[${err.code}] ${err.message}`);
      else setCreateError('Failed to create lesson. Try again.');
    } finally { setSaving(false); }
  };

  const handleDeleteLesson = () => {
    if (isCreateMode) { navigation.goBack(); return; }
    apiDeleteLesson(lessonId!).catch(() => {});
    removeLesson(semesterId, subjectId, lessonId!);
    navigation.goBack();
  };

  const handlePickAttachment = async () => {
    if (isCreateMode) {
      toast.info('Save the lesson first to add attachments.');
      return;
    }
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (result.canceled || !result.assets?.length) return;
    const asset = result.assets[0];
    const mimeType = asset.mimeType ?? '';
    if (!isAttachmentTypeAccepted(mimeType)) {
      toast.error('Only PDF, DOC, and DOCX files are accepted.');
      return;
    }
    if (asset.size && asset.size > ATTACHMENT_MAX_BYTES) {
      toast.error('File exceeds the 25 MB limit.');
      return;
    }
    setUploading(true);
    try {
      const uploaded = await uploadAttachment(subjectId, {
        uri: asset.uri, name: asset.name, type: mimeType,
      });
      console.log('[LessonEditor DEBUG] uploaded attachment →', uploaded.data.id, uploaded.data.filename);

      addAttachment(semesterId, subjectId, lessonId!, {
        id:   uploaded.data.id,
        name: uploaded.data.filename,
        kind: mimeType.includes('pdf') ? 'pdf' : 'doc',
        size: `${Math.round((asset.size ?? 0) / 1024)} KB`,
      });

      // Read the FRESH store state (not the stale React closure) so concurrent
      // uploads don't overwrite each other's IDs.
      const freshLesson = useCourseBuilderStore.getState().course.semesters
        .find((s) => s.id === semesterId)?.subjects
        .find((s) => s.id === subjectId)?.lessons
        .find((l) => l.id === lessonId);
      console.log('[LessonEditor DEBUG] semesterId:', semesterId, 'subjectId:', subjectId, 'lessonId:', lessonId);
      console.log('[LessonEditor DEBUG] store attachments after add:', freshLesson ? freshLesson.attachments.length : 'LESSON NOT FOUND IN STORE');
      const allIds = (freshLesson?.attachments ?? []).map((a) => a.id);
      console.log('[LessonEditor DEBUG] syncing attachmentIds to lesson →', allIds);
      try {
        await apiUpdateLesson(lessonId!, { attachmentIds: allIds });
        console.log('[LessonEditor DEBUG] attachmentIds synced ✓');
      } catch (e: any) {
        console.log('[LessonEditor DEBUG] attachmentIds sync FAILED →', e?.message, e?.code);
        toast.error('Attachment uploaded but could not link to lesson. Try saving again.');
      }

      toast.success('Attachment uploaded.');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === 'UNSUPPORTED_MEDIA_TYPE') toast.error('Only PDF, DOC, and DOCX are accepted.');
        else if (err.code === 'FILE_TOO_LARGE') toast.error('File exceeds the 25 MB limit.');
        else toast.error(err.message);
      } else {
        toast.error('Upload failed. Please try again.');
      }
    } finally { setUploading(false); }
  };

  const handleDeleteAttachment = (attachmentId: string) => {
    if (isCreateMode) return;
    apiDeleteAttachment(attachmentId).catch(() => {});
    removeAttachment(semesterId, subjectId, lessonId!, attachmentId);
    // Read fresh store state after removeAttachment to get the correct remaining IDs.
    const freshLesson = useCourseBuilderStore.getState().course.semesters
      .find((s) => s.id === semesterId)?.subjects
      .find((s) => s.id === subjectId)?.lessons
      .find((l) => l.id === lessonId);
    const remaining = (freshLesson?.attachments ?? []).map((a) => a.id);
    console.log('[LessonEditor DEBUG] removing attachment, remaining ids →', remaining);
    apiUpdateLesson(lessonId!, { attachmentIds: remaining }).catch((e) => {
      console.log('[LessonEditor DEBUG] attachmentIds sync failed →', e?.message);
    });
  };

  const attachments = lesson?.attachments ?? [];

  return (
    <ScreenContainer edges={['top']} bg={colors.surface2}>
      <AppBar
        title={isCreateMode ? 'New lesson' : (lesson!.title || 'Lesson')}
        leading={<IconBtn onPress={() => { flush(); navigation.goBack(); }}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={
          <Pressable
            hitSlop={6}
            onPress={handleDeleteLesson}
            style={{ paddingHorizontal: 6 }}
          >
            <Trash2 size={18} color={colors.error} />
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Lesson title + description */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Lesson details</Text>
          <View style={{ gap: 12 }}>
            <Field label="Title *">
              <TextInput
                value={formTitle}
                onChangeText={onChangeTitle}
                placeholder="e.g. Slope-intercept form"
                placeholderTextColor={colors.muted}
                style={styles.input}
                maxLength={200}
              />
            </Field>

            <Field label="Description">
              <TextInput
                value={formDesc}
                onChangeText={onChangeDescription}
                placeholder="What is this lesson about?"
                placeholderTextColor={colors.muted}
                multiline
                style={[styles.input, styles.textarea]}
                textAlignVertical="top"
                maxLength={2000}
              />
            </Field>
          </View>
        </View>

        {/* Video */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Video</Text>
          <Field label="Video URL (YouTube URL or video ID)">
            <View style={styles.ytRow}>
              <View style={styles.ytIco}>
                <TvMinimalPlay size={18} color={colors.error} />
              </View>
              <TextInput
                value={formUrl}
                onChangeText={onChangeUrl}
                placeholder="https://www.youtube.com/watch?v=…"
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                style={[styles.input, { flex: 1 }]}
              />
            </View>
          </Field>

          {ytId ? (
            <View style={styles.ytPreview}>
              <Pressable
                style={styles.ytThumb}
                onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${ytId}`)}
              >
                <Image
                  source={{ uri: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` }}
                  style={StyleSheet.absoluteFillObject}
                  resizeMode="cover"
                />
                <View style={styles.ytPlayBtn}>
                  <TvMinimalPlay size={32} color={colors.white} fill={colors.error} />
                </View>
                <View style={styles.ytWatchBadge}>
                  <TvMinimalPlay size={11} color={colors.white} />
                  <Text style={styles.ytWatchBadgeText}>Tap to preview</Text>
                </View>
              </Pressable>
              <Text style={styles.ytHelp}>Video ID: {ytId}</Text>
            </View>
          ) : formUrl ? (
            <View style={styles.ytPreview}>
              <Text style={styles.muted}>URL entered — paste a YouTube link or bare video ID.</Text>
            </View>
          ) : null}
        </View>

        {/* Attachments */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionLabel}>Attachments</Text>
            <Text style={styles.muted}>
              {attachments.length} file{attachments.length === 1 ? '' : 's'}
            </Text>
          </View>

          {attachments.map((a) => {
            const Icon = attachmentIcon(a.kind);
            return (
              <View key={a.id} style={styles.attachment}>
                <View style={styles.attachmentIco}>
                  <Icon size={16} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.attachmentName} numberOfLines={1}>{a.name}</Text>
                  <Text style={styles.attachmentSize}>{a.size}</Text>
                </View>
                <Pressable
                  hitSlop={8}
                  onPress={() => handleDeleteAttachment(a.id)}
                >
                  <Trash2 size={14} color={colors.muted} />
                </Pressable>
              </View>
            );
          })}

          <Pressable
            style={[styles.addAttachment, (uploading || isCreateMode) && { opacity: 0.5 }]}
            onPress={uploading ? undefined : handlePickAttachment}
            disabled={uploading}
          >
            {uploading
              ? <ActivityIndicator size="small" color={colors.primary} />
              : <Paperclip size={14} color={colors.primary} />}
            <Text style={styles.addAttachmentText}>
              {uploading ? 'Uploading…' : isCreateMode ? 'Save lesson to add attachments' : 'Add attachment'}
            </Text>
            {!uploading && !isCreateMode && <Plus size={14} color={colors.primary} />}
          </Pressable>

          <Text style={styles.muted}>
            PDF, DOC, or DOCX. Max 25 MB per file.
          </Text>
        </View>

        {createError ? (
          <Text style={styles.errorText}>{createError}</Text>
        ) : null}

        <DebugPanel
          tags={['lessons.create', 'lessons.update', 'lessons.delete', 'attachments.delete']}
          title="Lesson debug"
        />
      </ScrollView>

      <View style={styles.stickyBar}>
        <Button
          full
          size="lg"
          disabled={saving}
          leftIcon={<Check size={16} color={colors.white} />}
          onPress={isCreateMode ? handleCreateLesson : () => { flush(); navigation.goBack(); }}
        >
          {isCreateMode ? (saving ? 'Saving…' : 'Save lesson') : 'Done'}
        </Button>
      </View>
    </ScreenContainer>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body: { padding: 16, gap: 14, paddingBottom: 110 },
  section: {
    padding: 14, gap: 12,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 16,
  },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: colors.bodyGreen, letterSpacing: 0.6, textTransform: 'uppercase' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  muted: { fontSize: 11, color: colors.muted },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: colors.primary },
  errorText: { fontSize: 12, color: colors.error, fontWeight: '600', paddingHorizontal: 4 },

  input: {
    backgroundColor: colors.lightGray,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 12,
    paddingHorizontal: 14, height: 46,
    fontSize: 14, color: colors.primary,
  },
  textarea: { height: 100, paddingTop: 12, paddingBottom: 12 },

  ytRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ytIco: {
    width: 36, height: 46, borderRadius: 12,
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center',
  },
  ytPreview: { gap: 6 },
  ytThumb: {
    height: 160, borderRadius: 12, overflow: 'hidden',
    backgroundColor: colors.brand,
    alignItems: 'center', justifyContent: 'center',
  },
  ytPlayBtn: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center', justifyContent: 'center',
  },
  ytWatchBadge: {
    position: 'absolute' as const, bottom: 10, right: 10,
    flexDirection: 'row' as const, alignItems: 'center' as const, gap: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99,
  },
  ytWatchBadgeText: { fontSize: 11, fontWeight: '700', color: colors.white },
  ytHelp: { fontSize: 11, color: colors.bodyGreen },

  attachment: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 10,
    backgroundColor: colors.lightGray, borderRadius: 12,
  },
  attachmentIco: {
    width: 36, height: 36, borderRadius: 9,
    backgroundColor: colors.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  attachmentName: { fontSize: 13, fontWeight: '700', color: colors.primary },
  attachmentSize: { fontSize: 11, color: colors.bodyGreen, marginTop: 2 },

  addAttachment: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 12,
    borderColor: colors.stroke, borderWidth: 1, borderStyle: 'dashed', borderRadius: 12,
  },
  addAttachmentText: { fontSize: 13, fontWeight: '700', color: colors.primary },

  stickyBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: 1,
  },
});
