import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bell, Play, BookOpen, Users, Award, Send, ChevronRight } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Avatar';
import { IconBtn } from '../../components/IconBtn';
import { Progress } from '../../components/Progress';
import { Stat } from '../../components/Stat';
import { CourseCard } from '../../components/CourseCard';
import { RecCard } from '../../components/RecCard';
import { SectionHeader } from '../../components/SectionHeader';
import { COURSES, LESSON } from '../../data/mock';
import { useProfileStore, fullName } from '../../store/profileStore';
import { useNotificationsStore } from '../../store/notificationsStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';
import type { Course } from '../../data/types';

interface Props {
  onContinue: () => void;
  onCourse: (c: Course) => void;
  onTabChange: (tab: 'home' | 'cells' | 'bible' | 'profile') => void;
  onBell: () => void;
}

const TRACKS = [
  { Icon: BookOpen, label: 'New Believer', color: 'rgba(188,233,85,0.20)' },
  { Icon: Users,    label: 'Discipleship', color: 'rgba(74,222,128,0.15)' },
  { Icon: Award,    label: 'Leadership',   color: 'rgba(253,224,71,0.15)' },
  { Icon: Send,     label: 'Outreach',     color: 'rgba(96,165,250,0.15)' },
];

export function StudentHomeScreen({ onContinue, onCourse, onTabChange, onBell }: Props) {
  const colors   = useColors();
  const styles   = useThemedStyles(createStyles);
  const inProgress  = COURSES.filter((c) => c.progress > 0);
  const recommended = COURSES.filter((c) => c.progress === 0).slice(0, 2);
  const current     = COURSES.find((c) => c.id === 'math')!;
  const profile     = useProfileStore((s) => s.profiles.student);
  const unread      = useNotificationsStore((s) => s.byAudience.student.filter((n) => !n.read).length);

  return (
    <View style={{ flex: 1, backgroundColor: colors.pageBg }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <SafeAreaView edges={['top']} style={styles.hero}>
          <View style={styles.heroGlow} pointerEvents="none" />

          <View style={styles.titleBar}>
            <Text style={styles.brand}>TCCR</Text>
            <View style={styles.titleBarActions}>
              <IconBtn dark badge={unread} onPress={onBell}>
                <Bell size={18} color={colors.white} />
              </IconBtn>
              <Pressable onPress={() => onTabChange('profile')} style={styles.avatarBtn}>
                <Avatar size={36} name={fullName(profile)} variant="lime" photoUri={profile.photoUri} />
              </Pressable>
            </View>
          </View>

          <Text style={styles.h1}>
            Ready to <Text style={{ color: colors.accent }}>keep going?</Text>
          </Text>
          <Text style={styles.heroSub}>
            You've completed{' '}
            <Text style={{ color: colors.white, fontWeight: '700' }}>3 lessons</Text> this week.
          </Text>

          {/* Continue card */}
          <Pressable onPress={onContinue} style={styles.resume}>
            <View style={styles.playWrap}>
              <Play size={22} color={colors.accent} strokeWidth={2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.resumeEyebrow}>CONTINUE LEARNING</Text>
              <Text style={styles.resumeTitle} numberOfLines={1}>{LESSON.title}</Text>
              <Text style={styles.resumeNum}>{LESSON.number}</Text>
              <View style={{ marginTop: 6 }}>
                <Progress pct={current.progress} onDark showLabel={false} />
              </View>
            </View>
          </Pressable>
        </SafeAreaView>

        <View style={styles.body}>
          {/* Stats */}
          <View style={styles.statsRow}>
            <Stat icon="BookOpen" label="Enrolled"  value={profile.enrolled ?? 0} />
            <Stat icon="Clock"    label="Hours"      value={profile.hours ?? 0} />
            <Stat icon="Flame"    label="Day streak" value={profile.streak ?? 0} delta="+1" />
          </View>

          {/* Cell group quick link */}
          <Pressable onPress={() => onTabChange('cells')} style={styles.cellCard}>
            <View style={styles.cellIco}>
              <Users size={18} color={colors.primary} />
            </View>
            <View style={styles.cellBody}>
              <Text style={styles.cellTitle}>Care Cell — Mt Lavinia</Text>
              <Text style={styles.cellSub}>Your cell group · Wed 7:00 PM</Text>
            </View>
            <ChevronRight size={16} color={colors.bodyGreen} />
          </Pressable>

          {/* In progress */}
          <View style={{ gap: 12 }}>
            <SectionHeader title="In progress" actionLabel="View all" onAction={() => onTabChange('bible')} />
            <ScrollView
              horizontal showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingRight: 16 }}
              style={{ marginHorizontal: -16, paddingHorizontal: 16 }}
            >
              {inProgress.map((c) => (
                <View key={c.id} style={{ width: 220 }}>
                  <CourseCard course={c} onPress={() => onCourse(c)} compact />
                </View>
              ))}
            </ScrollView>
          </View>

          {/* Browse by track */}
          <View style={{ gap: 12 }}>
            <SectionHeader title="Browse by track" />
            <View style={styles.trackGrid}>
              {TRACKS.map((t) => (
                <Pressable
                  key={t.label}
                  onPress={() => onTabChange('bible')}
                  style={[styles.trackItem, { backgroundColor: t.color }]}
                >
                  <View style={styles.trackIco}>
                    <t.Icon size={16} color={colors.primary} />
                  </View>
                  <Text style={styles.trackLabel}>{t.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Recommended */}
          <View style={{ gap: 12 }}>
            <SectionHeader title="Recommended for you" actionLabel="View all" onAction={() => onTabChange('bible')} />
            <View style={{ gap: 12 }}>
              {recommended.map((c) => (
                <RecCard key={c.id} course={c} onPress={() => onCourse(c)} />
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  hero: {
    backgroundColor: colors.brand,
    paddingHorizontal: 16, paddingBottom: 24,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute', top: -40, right: -60,
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(188,233,85,0.10)',
  },
  titleBar:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4, marginBottom: 18 },
  brand:           { fontSize: 22, fontWeight: '800', color: colors.white, letterSpacing: -0.4 },
  titleBarActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatarBtn:       { borderRadius: 9999, overflow: 'hidden' },
  h1:              { color: colors.white, fontSize: 22, fontWeight: '700', letterSpacing: -0.5 },
  heroSub:         { color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 6 },
  resume: {
    marginTop: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.10)', borderWidth: 1,
    borderRadius: 16, padding: 12,
    flexDirection: 'row', gap: 12, alignItems: 'center',
  },
  playWrap: {
    width: 52, height: 52, borderRadius: 14,
    backgroundColor: 'rgba(188,233,85,0.14)',
    alignItems: 'center', justifyContent: 'center',
  },
  resumeEyebrow: { fontSize: 10, color: colors.accent, fontWeight: '700', letterSpacing: 0.6 },
  resumeTitle:   { fontSize: 14, fontWeight: '700', color: colors.white, marginTop: 2 },
  resumeNum:     { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  body:          { padding: 16, gap: 20, paddingBottom: 24 },
  statsRow:      { flexDirection: 'row', gap: 8 },

  // Cell group card
  cellCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, padding: 12,
  },
  cellIco: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: 'rgba(188,233,85,0.20)',
    alignItems: 'center', justifyContent: 'center',
  },
  cellBody:  { flex: 1 },
  cellTitle: { fontSize: 14, fontWeight: '700', color: colors.primary },
  cellSub:   { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },

  // Tracks
  trackGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  trackItem: {
    width: '47%',
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, paddingVertical: 14, paddingHorizontal: 12, gap: 8,
  },
  trackIco:   { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.40)', alignItems: 'center', justifyContent: 'center' },
  trackLabel: { fontSize: 13, fontWeight: '700', color: colors.primary },
});
