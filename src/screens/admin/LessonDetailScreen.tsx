import React, { useState, useMemo } from 'react';
import {
  ActivityIndicator, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import {
  ArrowLeft, TvMinimalPlay, Paperclip, Download,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';
import type { ApiLesson } from '../../services/subjects';
import { lessonVideoId } from '../../services/subjects';
import { getAttachmentDownloadUrl } from '../../services/attachments';
import { toast } from '../../store/uiStore';

interface Props {
  route: {
    params: {
      semesterTitle: string;
      subjectTitle:  string;
      lesson:        ApiLesson;
    };
  };
  navigation: any;
}


export function LessonDetailScreen({ route, navigation }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const { semesterTitle, subjectTitle, lesson } = route.params;

  // lessonVideoId reads youtubeVideoId first, then falls back to legacy url field.
  const ytId = lessonVideoId(lesson);

  const openVideo = () => {
    if (ytId) Linking.openURL(`https://www.youtube.com/watch?v=${ytId}`);
  };

  return (
    <ScreenContainer edges={['top']} bg={colors.surface2}>
      <AppBar
        title={lesson.title || 'Lesson'}
        subtitle={`${semesterTitle} · ${subjectTitle}`}
        leading={<IconBtn onPress={() => navigation.goBack()}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Breadcrumb */}
        <View style={styles.breadcrumb}>
          <Text style={styles.breadcrumbText} numberOfLines={1}>
            {semesterTitle}  ›  {subjectTitle}  ›  {lesson.title}
          </Text>
        </View>

        {/* Video */}
        {ytId ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Video</Text>
            <Pressable onPress={openVideo} style={styles.videoCard}>
              <Image
                source={{ uri: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` }}
                style={styles.thumbnail}
                resizeMode="cover"
              />
              <View style={styles.playOverlay}>
                <TvMinimalPlay size={40} color={colors.white} fill={colors.error} />
              </View>
              <View style={styles.watchBadge}>
                <TvMinimalPlay size={11} color={colors.white} />
                <Text style={styles.watchBadgeText}>Watch on YouTube</Text>
              </View>
            </Pressable>
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Video</Text>
            <Text style={styles.muted}>No video attached to this lesson.</Text>
          </View>
        )}

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Description</Text>
          {lesson.description ? (
            <Text style={styles.descText}>{lesson.description}</Text>
          ) : (
            <Text style={styles.muted}>No description added.</Text>
          )}
        </View>

        {/* Attachments */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            Attachments ({lesson.attachmentIds?.length ?? 0})
          </Text>
          {(lesson.attachmentIds?.length ?? 0) === 0 ? (
            <Text style={styles.muted}>No attachments.</Text>
          ) : (
            <View style={{ gap: 8 }}>
              {(lesson.attachmentIds ?? []).map((id, i) => (
                <AttachmentDownloadRow key={id} attachmentId={id} index={i} />
              ))}
            </View>
          )}
        </View>

        {/* Lesson meta */}
        <View style={styles.metaCard}>
          <MetaRow label="Lesson ID" value={lesson.id} mono />
          <MetaRow label="Subject" value={subjectTitle} />
          <MetaRow label="Semester" value={semesterTitle} />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function AttachmentDownloadRow({ attachmentId, index }: { attachmentId: string; index: number }) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const [loading, setLoading] = useState(false);

  const download = async () => {
    setLoading(true);
    try {
      const r = await getAttachmentDownloadUrl(attachmentId);
      await Linking.openURL(r.data.downloadUrl);
    } catch {
      toast.error('Could not get download link. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Pressable style={styles.attachRow} onPress={download} disabled={loading}>
      {loading
        ? <ActivityIndicator size="small" color={colors.primary} style={{ width: 18 }} />
        : <Paperclip size={14} color={colors.primary} />}
      <Text style={styles.attachName}>
        {loading ? 'Preparing download…' : `Attachment ${index + 1}`}
      </Text>
      {!loading && <Download size={14} color={colors.muted} />}
    </Pressable>
  );
}

function MetaRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.metaRow}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={[styles.metaValue, mono && { fontFamily: 'monospace' as any }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body: { padding: 16, gap: 14, paddingBottom: 40 },

  breadcrumb: {
    paddingHorizontal: 4,
  },
  breadcrumbText: {
    fontSize: 11, color: colors.muted, fontWeight: '500',
  },

  section: {
    gap: 10, padding: 14,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 16,
  },
  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: colors.bodyGreen,
    letterSpacing: 0.6, textTransform: 'uppercase',
  },
  descText: { fontSize: 14, color: colors.primary, lineHeight: 21 },
  muted:    { fontSize: 13, color: colors.muted },

  // Video
  videoCard: {
    borderRadius: 14, overflow: 'hidden',
    backgroundColor: colors.brand, aspectRatio: 16 / 9,
    justifyContent: 'center', alignItems: 'center',
  },
  thumbnail: { ...StyleSheet.absoluteFillObject },
  playOverlay: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
  },
  watchBadge: {
    position: 'absolute', bottom: 10, right: 10,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99,
  },
  watchBadgeText: { fontSize: 11, fontWeight: '700', color: colors.white },

  linkCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, borderRadius: 12, backgroundColor: colors.lightGray,
  },
  linkUrl: { flex: 1, fontSize: 13, color: colors.bodyGreen, lineHeight: 18 },

  // Attachment download row
  attachRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, borderRadius: 12,
    backgroundColor: colors.lightGray,
  },
  attachName: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.primary },
  attachMeta: { fontSize: 11, color: colors.bodyGreen, marginTop: 2 },

  // Meta card
  metaCard: {
    padding: 14, borderRadius: 16,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    gap: 10,
  },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  metaLabel: { fontSize: 12, color: colors.bodyGreen, fontWeight: '600' },
  metaValue: { fontSize: 12, color: colors.primary, fontWeight: '700', flexShrink: 1, maxWidth: '65%', textAlign: 'right' },
});
