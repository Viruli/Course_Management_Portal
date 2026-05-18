import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Users, Lock, Check, ChevronRight } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onCellDetail: (cellId: string) => void;
}

const CELL_TYPES: Record<string, string> = {
  Care: '#4ADE80', G12: '#FCD34D', Outreach: '#60A5FA', Children: '#F472B6',
};

const MOCK_CELLS = [
  { id: '1', name: 'Care Cell — Mt Lavinia',     leader: 'Pastor Roshan F.', meeting: 'Wed · 7:00 PM', members: 12, type: 'Care',     mine: true  },
  { id: '2', name: 'G12 Youth — Dehiwala',        leader: 'Sahan Wijeratne',  meeting: 'Fri · 6:30 PM', members: 8,  type: 'G12',      mine: false },
  { id: '3', name: 'Outreach — Ratmalana N.',     leader: 'Tharushi J.',      meeting: 'Sat · 5:00 PM', members: 15, type: 'Outreach', mine: false },
  { id: '4', name: "Children's Cell — Angulana", leader: 'Anjali S.',         meeting: 'Sun · 10:00 AM',members: 22, type: 'Children', mine: false },
  { id: '5', name: 'Care Cell — Moratuwa',        leader: 'Kasun B.',          meeting: 'Thu · 7:30 PM', members: 9,  type: 'Care',     mine: false },
];

export function MemberCellsScreen({ onCellDetail }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const total  = MOCK_CELLS.length;
  const mine   = MOCK_CELLS.filter((c) => c.mine).length;

  return (
    <ScreenContainer edges={['top']} bg={colors.surface2}>
      <AppBar title="Cell Groups" subtitle={`${total} total · you're in ${mine}`} />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {MOCK_CELLS.map((cell) => (
          <Pressable
            key={cell.id}
            style={[styles.card, !cell.mine && styles.cardDimmed]}
            onPress={() => cell.mine && onCellDetail(cell.id)}
            disabled={!cell.mine}
          >
            {/* Coloured header bar */}
            <View style={[styles.coverBar, { backgroundColor: CELL_TYPES[cell.type] ?? colors.lightGray }]}>
              <Users size={24} color={colors.brand} />
            </View>
            <View style={styles.cardBody}>
              <View style={styles.pillRow}>
                <View style={styles.pill}><Text style={styles.pillText}>{cell.type}</Text></View>
                {cell.mine && (
                  <View style={styles.badgeAccent}>
                    <Check size={10} color={colors.primary} strokeWidth={3} />
                    <Text style={styles.badgeAccentText}>You're in</Text>
                  </View>
                )}
              </View>
              <Text style={styles.cellName}>{cell.name}</Text>
              <Text style={styles.cellMeta}>Led by {cell.leader}  ·  {cell.meeting}</Text>

              <View style={styles.cardFooter}>
                <View style={styles.avatarStack}>
                  {['A', 'B', 'C'].map((x, i) => (
                    <View key={i} style={[styles.miniAvatar, { marginLeft: i === 0 ? 0 : -6 }]}>
                      <Text style={styles.miniAvatarText}>{x}</Text>
                    </View>
                  ))}
                </View>
                <Text style={styles.memberCount}>{cell.members} members</Text>
                <View style={{ flex: 1 }} />
                {cell.mine
                  ? <ChevronRight size={16} color={colors.bodyGreen} />
                  : (
                    <View style={styles.lockRow}>
                      <Lock size={11} color={colors.muted} />
                      <Text style={styles.lockText}>View only</Text>
                    </View>
                  )}
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:          { padding: 16, gap: 12, paddingBottom: 100 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, overflow: 'hidden',
  },
  cardDimmed:    { opacity: 0.7 },
  coverBar:      { height: 60, alignItems: 'center', justifyContent: 'center' },
  cardBody:      { padding: 14, gap: 8 },
  pillRow:       { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pill: {
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 9999,
    backgroundColor: colors.lightGray,
  },
  pillText:      { fontSize: 11, fontWeight: '600', color: colors.primary },
  badgeAccent: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999,
    backgroundColor: colors.accent,
  },
  badgeAccentText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  cellName:      { fontSize: 15, fontWeight: '700', color: colors.primary, letterSpacing: -0.2 },
  cellMeta:      { fontSize: 12, color: colors.bodyGreen },
  cardFooter:    { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  avatarStack:   { flexDirection: 'row' },
  miniAvatar: {
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: colors.lightGray, borderWidth: 1.5, borderColor: colors.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  miniAvatarText: { fontSize: 8, fontWeight: '700', color: colors.primary },
  memberCount:   { fontSize: 11, color: colors.muted, fontWeight: '500' },
  lockRow:       { flexDirection: 'row', alignItems: 'center', gap: 4 },
  lockText:      { fontSize: 11, color: colors.muted },
});
