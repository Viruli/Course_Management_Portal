import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, Check, Clock, MoreVertical } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBack: () => void;
}

const PRESENT = [
  { initials: 'TJ', name: 'Tharushi Jayawardena' },
  { initials: 'SK', name: 'Sithuru Kawinda' },
  { initials: 'RP', name: 'Ruwan Perera' },
  { initials: 'MR', name: 'Maya R. (visitor)' },
];

const ABSENT = [
  { initials: 'AN', name: 'Anjali Silva', contacted: true  },
  { initials: 'KB', name: 'Kasun B.',     contacted: false },
];

export function LeaderReportViewScreen({ onBack }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Cell report"
        subtitle="Care · Wed, May 14, 2026"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={<IconBtn><MoreVertical size={18} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Hero summary */}
        <View style={styles.hero}>
          <View style={styles.heroGlow} pointerEvents="none" />
          <View style={styles.heroRow}>
            <View style={styles.heroBadge}><Text style={styles.heroBadgeText}>Submitted</Text></View>
            <View style={{ flex: 1 }} />
            <Text style={styles.heroId}>#R-0142</Text>
          </View>
          <Text style={styles.heroH}>10/12 present</Text>
          <Text style={styles.heroSub}>7:00 PM – 8:30 PM · 1h 30m · Pastor Roshan's home</Text>
          <View style={styles.statsRow}>
            <View style={styles.statTile}><Text style={styles.statN}>10</Text><Text style={styles.statL}>Present</Text></View>
            <View style={styles.statTile}><Text style={styles.statN}>2</Text><Text style={styles.statL}>Absent</Text></View>
            <View style={styles.statTile}><Text style={styles.statN}>9/10</Text><Text style={styles.statL}>Satisfaction</Text></View>
          </View>
        </View>

        <View style={styles.sectionHead}><SectionHeader title="Subject" /></View>
        <View style={styles.card}>
          <View style={styles.pillRow}>
            <View style={styles.pill}><Text style={styles.pillText}>Sunday Sermon</Text></View>
            <View style={styles.pill}><Text style={styles.pillText}>Care</Text></View>
          </View>
          <Text style={styles.cardTitle}>Psalm 23</Text>
          <Text style={styles.muted}>Discussed in English · led by Sahan W.</Text>
        </View>

        <View style={styles.sectionHead}><SectionHeader title={`Participants (${PRESENT.length})`} /></View>
        <View style={styles.listCard}>
          {PRESENT.map((m, i) => (
            <View key={m.initials + i} style={[styles.listRow, i < PRESENT.length - 1 && styles.listRowBorder]}>
              <Avatar size={30} name={m.name} />
              <View style={styles.grow}><Text style={styles.cardTitle}>{m.name}</Text></View>
              <Badge tone="success" icon={<Check size={10} color={colors.successDeep} strokeWidth={3} />}>Present</Badge>
            </View>
          ))}
        </View>

        <View style={styles.sectionHead}><SectionHeader title={`Absent (${ABSENT.length})`} /></View>
        <View style={styles.listCard}>
          {ABSENT.map((m, i) => (
            <View key={m.initials + i} style={[styles.listRow, i < ABSENT.length - 1 && styles.listRowBorder]}>
              <Avatar size={30} name={m.name} variant="default" />
              <View style={styles.grow}><Text style={styles.cardTitle}>{m.name}</Text></View>
              {m.contacted
                ? <Badge tone="success" icon={<Check size={10} color={colors.successDeep} strokeWidth={3} />}>Contacted</Badge>
                : <Badge tone="warning" icon={<Clock size={10} color={colors.warning} />}>Not yet</Badge>}
            </View>
          ))}
        </View>

        <View style={styles.sectionHead}><SectionHeader title="Notes" /></View>
        <View style={styles.card}>
          <Text style={styles.notes}>
            Strong worship time. Maya R. is opening up — pray for follow-up next week. Visitors: 1. Children: 0.
          </Text>
        </View>

        <View style={[styles.card, { flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
          <Clock size={14} color={colors.bodyGreen} />
          <Text style={styles.muted}>Filed by Sahan W. on May 14, 9:14 PM</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:        { padding: 16, gap: 10, paddingBottom: 100 },
  sectionHead: { marginTop: 6, marginBottom: 2 },

  hero: {
    backgroundColor: colors.brand,
    padding: 16, borderRadius: 16,
    overflow: 'hidden',
  },
  heroGlow:    { position: 'absolute', top: -40, right: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(188,233,85,0.10)' },
  heroRow:     { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  heroBadge:   { backgroundColor: colors.accent, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999 },
  heroBadgeText:{ fontSize: 11, fontWeight: '700', color: colors.primary },
  heroId:      { fontSize: 11, color: 'rgba(255,255,255,0.6)', letterSpacing: 0.4 },
  heroH:       { fontSize: 18, fontWeight: '700', color: colors.white, letterSpacing: -0.3 },
  heroSub:     { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  statsRow:    { flexDirection: 'row', gap: 8, marginTop: 12 },
  statTile: {
    flex: 1, padding: 10, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.10)', borderWidth: 1,
  },
  statN:       { fontSize: 16, fontWeight: '700', color: colors.white },
  statL:       { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, padding: 14, gap: 6,
  },
  cardTitle:   { fontSize: 13, fontWeight: '700', color: colors.primary },
  muted:       { fontSize: 11, color: colors.bodyGreen },
  notes:       { fontSize: 13, color: colors.primary, lineHeight: 20 },

  pillRow:     { flexDirection: 'row', gap: 6, marginBottom: 4 },
  pill:        { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 9999, backgroundColor: colors.lightGray },
  pillText:    { fontSize: 11, fontWeight: '600', color: colors.primary },

  listCard:    { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  listRow:     { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  listRowBorder:{ borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  grow:        { flex: 1, minWidth: 0 },
});
