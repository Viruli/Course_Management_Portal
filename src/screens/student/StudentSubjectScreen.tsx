import React from 'react';
import {
  Image, Linking, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import {
  ArrowLeft, TvMinimalPlay, Paperclip, ChevronRight, PlayCircle, CheckCircle,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';
import type { BuilderSubject, BuilderLesson } from '../../data/types';

interface Props {
  route: {
    params: {
      subject: BuilderSubject;
      semesterTitle: string;
    };
  };
  navigation: any;
}

function youtubeThumbnail(id: string) {
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
}
function youtubeUrl(id: string) {
  return `https://www.youtube.com/watch?v=${id}`;
}

export function StudentSubjectScreen({ route, navigation }: Props) {
  const colors  = useColors();
  const styles  = useThemedStyles(createStyles);
  const { subject, semesterTitle } = route.params;

  const ytId = subject.youtubeVideoId ?? null;

  const openLesson = (lesson: BuilderLesson) => {
    navigation.navigate('LessonPlayer');
  };

  return (
    <ScreenContainer edges={['top']} bg={colors.surface2}>
      <AppBar
        title={subject.title}
        subtitle={semesterTitle}
        leading={
          <IconBtn onPress={() => navigation.goBack()}>
            <ArrowLeft size={20} color={colors.primary} />
          </IconBtn>
        }
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>

        {/* Intro video */}
        {ytId ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Intro video</Text>
            <Pressable
              onPress={() => Linking.openURL(youtubeUrl(ytId))}
              style={styles.videoCard}
            >
              <Image
                source={{ uri: youtubeThumbnail(ytId) }}
                style={StyleSheet.absoluteFillObject}
                resizeMode="cover"
              />
              <View style={styles.playOverlay}>
                <TvMinimalPlay size={36} color="#fff" fill="rgba(255,0,0,0.85)" />
              </View>
              <View style={styles.watchBadge}>
                <TvMinimalPlay size={11} color="#fff" />
                <Text style={styles.watchBadgeText}>Watch on YouTube</Text>
              </View>
            </Pressable>
          </View>
        ) : null}

        {/* Description */}
        {subject.description ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Description</Text>
            <Text style={styles.bodyText}>{subject.description}</Text>
          </View>
        ) : null}

        {/* Attachments */}
        {subject.lessons.some((l) => l.attachments.length > 0) ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Study material</Text>
            <View style={{ gap: 8 }}>
              {subject.lessons.flatMap((l) => l.attachments).map((att) => (
                <View key={att.id} style={styles.attachRow}>
                  <Paperclip size={14} color={colors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.attachName} numberOfLines={1}>{att.name}</Text>
                    <Text style={styles.attachMeta}>{att.kind.toUpperCase()}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Lessons */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Lessons ({subject.lessons.length})</Text>
          {subject.lessons.length === 0 ? (
            <Text style={styles.muted}>No lessons added yet.</Text>
          ) : (
            <View style={{ gap: 8 }}>
              {subject.lessons.map((lesson, idx) => (
                <Pressable
                  key={lesson.id}
                  style={styles.lessonRow}
                  onPress={() => openLesson(lesson)}
                >
                  <View style={styles.lessonNum}>
                    <Text style={styles.lessonNumText}>{idx + 1}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.lessonTitle} numberOfLines={1}>
                      {lesson.title || `Lesson ${idx + 1}`}
                    </Text>
                    <View style={styles.lessonMeta}>
                      {lesson.url ? (
                        <View style={styles.metaChip}>
                          <PlayCircle size={10} color={colors.error} />
                          <Text style={styles.metaChipText}>Video</Text>
                        </View>
                      ) : null}
                      {lesson.attachments.length > 0 ? (
                        <View style={styles.metaChip}>
                          <Paperclip size={10} color={colors.bodyGreen} />
                          <Text style={styles.metaChipText}>{lesson.attachments.length} file{lesson.attachments.length === 1 ? '' : 's'}</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                  <ChevronRight size={16} color={colors.muted} />
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body: { padding: 16, gap: 14, paddingBottom: 40 },
  section: {
    gap: 12, padding: 14,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 16,
  },
  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: colors.bodyGreen,
    letterSpacing: 0.6, textTransform: 'uppercase',
  },
  bodyText:  { fontSize: 14, color: colors.primary, lineHeight: 22 },
  muted:     { fontSize: 13, color: colors.muted },

  // Video
  videoCard: {
    borderRadius: 14, overflow: 'hidden',
    backgroundColor: colors.brand,
    aspectRatio: 16 / 9,
    justifyContent: 'center', alignItems: 'center',
  },
  playOverlay: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.40)',
    justifyContent: 'center', alignItems: 'center',
  },
  watchBadge: {
    position: 'absolute', bottom: 10, right: 10,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99,
  },
  watchBadgeText: { fontSize: 11, fontWeight: '700', color: '#fff' },

  // Attachments
  attachRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 10, borderRadius: 10, backgroundColor: colors.lightGray,
  },
  attachName: { fontSize: 13, fontWeight: '600', color: colors.primary },
  attachMeta: { fontSize: 11, color: colors.bodyGreen, marginTop: 2 },

  // Lessons
  lessonRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, borderRadius: 12,
    borderColor: colors.stroke, borderWidth: 1,
    backgroundColor: colors.surface,
  },
  lessonNum: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: colors.brand,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  lessonNumText: { fontSize: 12, fontWeight: '700', color: colors.white },
  lessonTitle:   { fontSize: 13, fontWeight: '700', color: colors.primary },
  lessonMeta:    { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  metaChip: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 9999,
    backgroundColor: colors.lightGray,
  },
  metaChipText: { fontSize: 10, fontWeight: '600', color: colors.bodyGreen },
});
