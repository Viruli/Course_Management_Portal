import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bell, BookOpen, Users, ChevronRight, GraduationCap } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Avatar';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { useProfileStore, fullName } from '../../store/profileStore';
import { useNotificationsStore } from '../../store/notificationsStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBell: () => void;
  onGoToCells: () => void;
  onGoToBible: () => void;
  onTabChange: (tab: 'home' | 'cells' | 'bible' | 'profile') => void;
}

const ANNOUNCEMENTS = [
  { id: '1', title: 'Sunday service — 10:00 AM', body: 'This week: "The Great Commission" — Pastor Roshan.', when: '2 h ago' },
  { id: '2', title: 'Cell group leaders meeting', body: 'All leaders are invited to a special meeting this Friday at 7 PM.', when: '1 d ago' },
];

export function MemberHomeScreen({ onBell, onGoToCells, onGoToBible, onTabChange }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const profile = useProfileStore((s) => s.profiles.student);
  const unread  = useNotificationsStore((s) => s.byAudience.student.filter((n) => !n.read).length);

  const firstName = profile?.firstName ?? fullName(profile).split(' ')[0] ?? 'there';

  return (
    <View style={{ flex: 1, backgroundColor: colors.pageBg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Hero */}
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
            Welcome, <Text style={{ color: colors.accent }}>{firstName}.</Text>
          </Text>
          <Text style={styles.heroSub}>Your TCCR home — what's happening this week.</Text>

          <View style={styles.statsRow}>
            <View style={styles.statTile}>
              <View style={styles.statIco}><Users size={14} color={colors.accent} /></View>
              <Text style={styles.statVal}>1</Text>
              <Text style={styles.statLbl}>Cell group</Text>
            </View>
            <View style={styles.statTile}>
              <View style={styles.statIco}><BookOpen size={14} color={colors.accent} /></View>
              <Text style={styles.statVal}>—</Text>
              <Text style={styles.statLbl}>Not a student yet</Text>
            </View>
          </View>
        </SafeAreaView>

        {/* Quick actions */}
        <View style={styles.body}>
          <SectionHeader title="Quick actions" />
          <View style={styles.card}>
            <Pressable style={styles.listRow} onPress={onGoToBible}>
              <View style={styles.icoTile}><GraduationCap size={18} color={colors.primary} /></View>
              <View style={styles.grow}>
                <Text style={styles.rowTitle}>Become a student</Text>
                <Text style={styles.rowSub}>Request to join Bible School</Text>
              </View>
              <ChevronRight size={18} color={colors.bodyGreen} />
            </Pressable>
            <View style={styles.divider} />
            <Pressable style={styles.listRow} onPress={onGoToCells}>
              <View style={styles.icoTile}><Users size={18} color={colors.primary} /></View>
              <View style={styles.grow}>
                <Text style={styles.rowTitle}>Browse cell groups</Text>
                <Text style={styles.rowSub}>See all cell groups</Text>
              </View>
              <ChevronRight size={18} color={colors.bodyGreen} />
            </Pressable>
          </View>

          {/* Announcements */}
          <SectionHeader title="Announcements" />
          {ANNOUNCEMENTS.map((a) => (
            <View key={a.id} style={[styles.card, styles.announcementCard]}>
              <Text style={styles.announceTitle}>{a.title}</Text>
              <Text style={styles.announceBody}>{a.body}</Text>
              <Text style={styles.announceWhen}>{a.when}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  hero: {
    backgroundColor: colors.brand,
    paddingHorizontal: 16, paddingBottom: 22,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute', top: -50, right: -40,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(188,233,85,0.10)',
  },
  titleBar:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4, marginBottom: 16 },
  brand:           { fontSize: 22, fontWeight: '800', color: colors.white, letterSpacing: -0.4 },
  titleBarActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatarBtn:       { borderRadius: 9999, overflow: 'hidden' },
  h1:              { color: colors.white, fontSize: 22, fontWeight: '700', letterSpacing: -0.5 },
  heroSub:         { color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 6 },
  statsRow:        { flexDirection: 'row', gap: 10, marginTop: 16 },
  statTile: {
    flex: 1, padding: 12, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.10)', borderWidth: 1,
  },
  statIco:  { width: 26, height: 26, borderRadius: 8, backgroundColor: 'rgba(188,233,85,0.16)', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  statVal:  { fontSize: 22, fontWeight: '700', color: colors.white, letterSpacing: -0.5 },
  statLbl:  { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  body:     { padding: 16, gap: 12, paddingTop: 16 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, overflow: 'hidden',
  },
  listRow:     { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  divider:     { height: StyleSheet.hairlineWidth, backgroundColor: colors.stroke2, marginHorizontal: 14 },
  icoTile:     { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  grow:        { flex: 1 },
  rowTitle:    { fontSize: 14, fontWeight: '700', color: colors.primary },
  rowSub:      { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },
  announcementCard: { padding: 14 },
  announceTitle: { fontSize: 14, fontWeight: '700', color: colors.primary },
  announceBody:  { fontSize: 13, color: colors.bodyGreen, marginTop: 4, lineHeight: 18 },
  announceWhen:  { fontSize: 11, color: colors.muted, marginTop: 6 },
});
