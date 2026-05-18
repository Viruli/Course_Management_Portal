import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, ShieldCheck } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { IconBtn } from '../../components/IconBtn';
import { Badge } from '../../components/Badge';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBack: () => void;
}

const MEMBERS = [
  { initials: 'RF', name: 'Pastor Roshan F.',       role: 'Cell leader', isLeader: true },
  { initials: 'TJ', name: 'Tharushi Jayawardena',   role: 'Member' },
  { initials: 'SK', name: 'Sithuru Kawinda',         role: 'Member' },
  { initials: 'AN', name: 'Anjali Silva',            role: 'Member' },
  { initials: 'KB', name: 'Kasun Bandara',           role: 'Member' },
  { initials: 'RP', name: 'Ruwan Perera (you)',      role: 'Member' },
  { initials: 'MR', name: 'Maya Rodrigo',            role: 'Member · joined May 2', isNew: true },
];

export function MemberCellDetailScreen({ onBack }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  return (
    <ScreenContainer edges={['top']} bg={colors.surface2}>
      <AppBar
        title="Care Cell — Mt Lavinia"
        subtitle="Care · 12 members"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Cover */}
        <View style={styles.cover}>
          <Text style={styles.coverText}>Care Cell</Text>
        </View>

        {/* Members list */}
        <Text style={styles.sectionLabel}>Members ({MEMBERS.length})</Text>
        <View style={styles.card}>
          {MEMBERS.map((m, i) => (
            <View
              key={m.initials + i}
              style={[styles.row, i < MEMBERS.length - 1 && styles.rowBorder]}
            >
              <Avatar size={40} name={m.name} variant={m.isLeader ? 'dark' : 'default'} />
              <View style={styles.grow}>
                <Text style={styles.memberName}>{m.name}</Text>
                <Text style={styles.memberRole}>{m.role}</Text>
              </View>
              {m.isLeader && (
                <View style={styles.leaderBadge}>
                  <ShieldCheck size={11} color={colors.primary} />
                  <Text style={styles.leaderBadgeText}>Leader</Text>
                </View>
              )}
              {m.isNew && <Badge tone="success">New</Badge>}
            </View>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:        { padding: 16, gap: 14, paddingBottom: 100 },
  cover: {
    height: 100, borderRadius: 16,
    backgroundColor: colors.brand,
    alignItems: 'center', justifyContent: 'center',
  },
  coverText:   { fontSize: 18, fontWeight: '700', color: colors.accent },
  sectionLabel:{ fontSize: 11, fontWeight: '600', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, overflow: 'hidden',
  },
  row:         { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  rowBorder:   { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  grow:        { flex: 1 },
  memberName:  { fontSize: 14, fontWeight: '700', color: colors.primary },
  memberRole:  { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },
  leaderBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999,
    backgroundColor: 'rgba(188,233,85,0.20)',
  },
  leaderBadgeText: { fontSize: 10, fontWeight: '700', color: colors.primary },
});
