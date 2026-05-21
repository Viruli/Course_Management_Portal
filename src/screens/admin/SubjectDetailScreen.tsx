import React from 'react';
import {
  Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import {
  ArrowLeft, Paperclip, ChevronRight, PlayCircle,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { DebugPanel } from '../../components/DebugPanel';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';
import type { ApiSubjectInTree, ApiAttachmentInTree } from '../../services/courses';
import type { ApiLesson } from '../../services/subjects';

interface Props {
  route: {
    params: {
      semesterTitle: string;
      subject:       ApiSubjectInTree & { lessons: ApiLesson[] };
    };
  };
  navigation: any;
}


export function SubjectDetailScreen({ route, navigation }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const { semesterTitle, subject } = route.params;

  const openLesson = (lesson: ApiLesson) => {
    navigation.navigate('LessonDetail', {
      semesterTitle,
      subjectTitle: subject.title,
      lesson,
    });
  };

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title={subject.title}
        subtitle={semesterTitle}
        leading={<IconBtn onPress={() => navigation.goBack()}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Subject description */}
        {subject.description ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Description</Text>
            <Text style={styles.body2}>{subject.description}</Text>
          </View>
        ) : null}

        {/* Subject attachments */}
        {(subject.attachments?.length ?? 0) > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Attachments</Text>
            <View style={{ gap: 8 }}>
              {subject.attachments!.map((att: ApiAttachmentInTree) => {
                const name = att.fileName ?? att.filename ?? 'Attachment';
                const sizeMB = (att.sizeBytes / (1024 * 1024)).toFixed(1);
                return (
                  <View key={att.id} style={styles.attachRow}>
                    <Paperclip size={14} color={colors.primary} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.attachName} numberOfLines={1}>{name}</Text>
                      <Text style={styles.attachMeta}>{att.mimeType} · {sizeMB} MB</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* Lessons */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            Lessons ({subject.lessons.length})
          </Text>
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
                      {lesson.title || 'Untitled lesson'}
                    </Text>
                    {lesson.description ? (
                      <Text style={styles.lessonDesc} numberOfLines={1}>{lesson.description}</Text>
                    ) : null}
                    {(lesson.youtubeVideoId ?? lesson.url) ? (
                      <View style={styles.lessonMeta}>
                        <PlayCircle size={10} color={colors.error} />
                        <Text style={styles.lessonMetaText}>Video</Text>
                      </View>
                    ) : null}
                  </View>
                  <ChevronRight size={16} color={colors.muted} />
                </Pressable>
              ))}
            </View>
          )}
        </View>
        <DebugPanel tags={['lessons.list', 'courses.getById']} title="Subject debug" />
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body: { padding: 16, gap: 16, paddingBottom: 40 },
  section: {
    gap: 10,
    padding: 14,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 16,
  },
  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: colors.bodyGreen,
    letterSpacing: 0.6, textTransform: 'uppercase',
  },
  body2: { fontSize: 14, color: colors.primary, lineHeight: 21 },
  muted: { fontSize: 13, color: colors.muted },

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
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: colors.brand,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  lessonNumText:  { fontSize: 12, fontWeight: '700', color: colors.white },
  lessonTitle:    { fontSize: 13, fontWeight: '700', color: colors.primary },
  lessonDesc:     { fontSize: 11, color: colors.bodyGreen, marginTop: 2 },
  lessonMeta:     { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  lessonMetaText: { fontSize: 10, color: colors.bodyGreen },
});
