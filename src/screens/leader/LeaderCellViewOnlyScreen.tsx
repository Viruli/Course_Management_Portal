import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, Eye, Lock, ShieldCheck, Users } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { IconBtn } from '../../components/IconBtn';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBack: () => void;
}

const MEMBERS = [
  { initials: 'TJ', name: 'Tharushi Jayawardena', role: 'Cell leader', dark: true },
  { initials: 'CM', name: 'Chamara M.',            role: 'Member' },
  { initials: 'DP', name: 'Dimuthu Pieris',        role: 'Member' },
  { initials: 'SH', name: 'Shanika H.',            role: 'Member' },
  { initials: 'NK', name: 'Nilantha K.',           role: 'Member' },
  { initials: 'AM', name: 'Anuradha Munasinghe',   role: 'Member' },
];

export function LeaderCellViewOnlyScreen({ onBack }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Outreach — Ratmalana N."
        subtitle="Outreach · 15 members"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={
          <View style={styles.viewOnlyChip}>
            <Eye size={11} color={colors.bodyGreen} />
            <Text style={styles.viewOnlyChipText}>View only</Text>
          </View>
        }
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.cover}>
          <Users size={40} color={colors.brand} />
        </View>

        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Avatar size={40} name="Tharushi J." variant="dark" />
            <View style={styles.grow}>
              <Text style={styles.eyebrow}>Cell leader</Text>
              <Text style={styles.title}>Tharushi Jayawardena</Text>
            </View>
            <View style={styles.pill}><Text style={styles.pillText}>Outreach</Text></View>
          </View>
        </View>

        <View style={styles.statsRow}>
          {[
            { n: '15',  l: 'Members' },
            { n: '12',  l: 'Reports' },
            { n: '88%', l: 'Attendance' },
          ].map((s) => (
            <View key={s.l} style={styles.statLight}>
              <Text style={styles.statN}>{s.n}</Text>
              <Text style={styles.statL}>{s.l}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.eyebrow}>Members ({MEMBERS.length})</Text>
        <View style={styles.listCard}>
          {MEMBERS.map((m, i) => (
            <View key={m.initials + i} style={[styles.listRow, i < MEMBERS.length - 1 && styles.listRowBorder]}>
              <Avatar size={36} name={m.name} variant={m.dark ? 'dark' : 'default'} />
              <View style={styles.grow}>
                <Text style={styles.title}>{m.name}</Text>
                <Text style={styles.muted}>{m.role}</Text>
              </View>
              {m.dark && (
                <View style={styles.leaderBadge}>
                  <ShieldCheck size={10} color={colors.primary} />
                  <Text style={styles.leaderBadgeText}>Leader</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={styles.lockedCard}>
          <Lock size={16} color={colors.bodyGreen} />
          <Text style={[styles.muted, { flex: 1, lineHeight: 18 }]}>
            You can see this cell because you're a leader. Editing and reports are scoped to its own leader.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:        { padding: 16, gap: 12, paddingBottom: 80 },
  viewOnlyChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 4,
    backgroundColor: colors.lightGray, borderRadius: 9999,
  },
  viewOnlyChipText: { fontSize: 11, fontWeight: '700', color: colors.bodyGreen },

  cover: {
    height: 110, borderRadius: 16,
    backgroundColor: '#D6E3F2',
    alignItems: 'center', justifyContent: 'center',
  },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, padding: 14,
  },
  cardRow:     { flexDirection: 'row', alignItems: 'center', gap: 12 },
  eyebrow:     { fontSize: 10, fontWeight: '600', color: colors.bodyGreen, letterSpacing: 0.6, textTransform: 'uppercase' },
  title:       { fontSize: 13, fontWeight: '700', color: colors.primary },
  muted:       { fontSize: 11, color: colors.bodyGreen },
  grow:        { flex: 1, minWidth: 0 },

  pill:        { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 9999, backgroundColor: colors.lightGray },
  pillText:    { fontSize: 11, fontWeight: '600', color: colors.primary },

  statsRow:    { flexDirection: 'row', gap: 8 },
  statLight: {
    flex: 1, padding: 12, borderRadius: 14,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    alignItems: 'center',
  },
  statN:       { fontSize: 18, fontWeight: '700', color: colors.primary },
  statL:       { fontSize: 11, color: colors.bodyGreen, marginTop: 2 },

  listCard: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, overflow: 'hidden',
  },
  listRow:     { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  listRowBorder:{ borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  leaderBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999,
    backgroundColor: 'rgba(188,233,85,0.20)',
  },
  leaderBadgeText: { fontSize: 10, fontWeight: '700', color: colors.primary },

  lockedCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.lightGray, borderRadius: 14, padding: 12,
  },
});
