import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  BookOpen, Video, Paperclip, Award, GraduationCap, Lock, ArrowRight,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Button } from '../../components/Button';
import { ProfileCompletionModal, type MissingField } from '../../components/ProfileCompletionModal';
import { useProfileStore } from '../../store/profileStore';
import { useProfileCompletionStore } from '../../store/profileCompletionStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onRequestStudent: () => void;
}

const FEATURES = [
  { Icon: BookOpen,    title: 'Structured courses',     sub: 'Semesters, subjects and lessons' },
  { Icon: Video,       title: 'Video lessons',          sub: 'Watch on the go' },
  { Icon: Paperclip,   title: 'Study material',         sub: 'Download attachments per lesson' },
  { Icon: Award,       title: 'Completion certificates',sub: 'Earn when a course is done' },
];

const FEATURED_COURSES = [
  { title: 'Foundations of Faith', sub: '2 semesters · for new believers' },
  { title: 'Discipleship 101',     sub: '3 semesters · G12 track' },
];

export function MemberBibleScreen({ onRequestStudent }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const apiProfile  = useProfileStore((s) => s.apiProfile);
  const completion  = useProfileCompletionStore();

  const [modalOpen, setModalOpen] = useState(false);

  // Profile-completeness check: read apiProfile first, fall back to the local
  // completion draft (filled via the modal). When the backend adds gender /
  // address / qualifications to GET /me, swap the `false` literals for the
  // matching apiProfile fields.
  const missing: MissingField[] = [];
  if (!apiProfile?.profilePhotoUrl && !completion.photoUri)                          missing.push('photo');
  if (!completion.gender)                                                            missing.push('gender');
  if (!completion.address)                                                           missing.push('address');
  if (!completion.educationalQualificationsFile)                                     missing.push('qualifications');

  const handleRequest = () => {
    if (missing.length > 0) {
      setModalOpen(true);
      return;
    }
    onRequestStudent();
  };

  const handleModalSubmit = () => {
    setModalOpen(false);
    onRequestStudent();
  };

  const displayName =
    `${apiProfile?.firstName ?? ''} ${apiProfile?.lastName ?? ''}`.trim() || 'Member';

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar title="Bible School" />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Hero CTA */}
        <View style={styles.heroCta}>
          <View style={styles.heroCtaBadge}>
            <Text style={styles.heroCtaBadgeText}>Membership</Text>
          </View>
          <Text style={styles.heroCtaTitle}>
            Become a{' '}
            <Text style={styles.heroCtaAccent}>student.</Text>
          </Text>
          <Text style={styles.heroCtaBody}>
            Request student status to enroll in Bible School courses, watch lessons and download study material.
          </Text>
          <Button
            full
            variant="lime"
            rightIcon={<ArrowRight size={16} color={colors.primary} />}
            onPress={handleRequest}
          >
            Request student status
          </Button>
        </View>

        {/* What you'll get */}
        <Text style={styles.sectionLabel}>What you'll get</Text>
        <View style={styles.card}>
          {FEATURES.map((f, i) => (
            <View key={f.title} style={[styles.featureRow, i < FEATURES.length - 1 && styles.featureRowBorder]}>
              <View style={styles.featureIco}><f.Icon size={18} color={colors.primary} /></View>
              <View style={styles.grow}>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureSub}>{f.sub}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Featured courses (locked) */}
        <Text style={styles.sectionLabel}>Featured courses</Text>
        {FEATURED_COURSES.map((c) => (
          <View key={c.title} style={styles.courseCard}>
            <View style={styles.courseCover}>
              <BookOpen size={28} color={colors.accent} />
            </View>
            <View style={styles.courseBody}>
              <Text style={styles.courseTitle}>{c.title}</Text>
              <Text style={styles.courseSub}>{c.sub}</Text>
            </View>
            <Lock size={16} color={colors.bodyGreen} />
          </View>
        ))}
      </ScrollView>

      {/* FAB-style sticky button */}
      <View style={styles.stickyBottom}>
        <Button
          full
          leftIcon={<GraduationCap size={16} color={colors.primary} />}
          onPress={handleRequest}
        >
          Become a student
        </Button>
      </View>

      <ProfileCompletionModal
        visible={modalOpen}
        missing={missing}
        existingPhotoUri={apiProfile?.profilePhotoUrl ?? null}
        existingName={displayName}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
      />
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:            { padding: 16, gap: 14, paddingBottom: 110 },
  heroCta: {
    backgroundColor: colors.brand,
    borderRadius: 20, padding: 18, gap: 12,
  },
  heroCtaBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 9999,
    backgroundColor: 'rgba(188,233,85,0.20)',
  },
  heroCtaBadgeText: { fontSize: 11, fontWeight: '700', color: colors.accent },
  heroCtaTitle:     { fontSize: 22, fontWeight: '700', color: colors.white, letterSpacing: -0.5 },
  heroCtaAccent:    { color: colors.accent },
  heroCtaBody:      { fontSize: 13, color: 'rgba(255,255,255,0.75)', lineHeight: 19 },
  sectionLabel:     { fontSize: 11, fontWeight: '600', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, overflow: 'hidden',
  },
  featureRow:       { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  featureRowBorder: { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  featureIco:       { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  grow:             { flex: 1 },
  featureTitle:     { fontSize: 14, fontWeight: '700', color: colors.primary },
  featureSub:       { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },
  courseCard: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, flexDirection: 'row', alignItems: 'center',
    overflow: 'hidden',
  },
  courseCover:      { width: 80, height: 72, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' },
  courseBody:       { flex: 1, padding: 12 },
  courseTitle:      { fontSize: 14, fontWeight: '700', color: colors.primary },
  courseSub:        { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },
  stickyBottom: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: 16, backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
