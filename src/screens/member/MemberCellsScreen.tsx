import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Users, Lock, Check, ChevronRight } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { EmptyState } from '../../components/EmptyState';
import { listMyCells, ApiCellGroup } from '../../services/cellGroups';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onCellDetail: (cellId: string) => void;
}

const CELL_TYPES: Record<string, string> = {
  Care: '#4ADE80', G12: '#FCD34D', Outreach: '#60A5FA', Children: '#F472B6',
};

export function MemberCellsScreen({ onCellDetail }: Props) {
  const colors  = useColors();
  const styles  = useThemedStyles(createStyles);
  const [cells,   setCells]   = useState<ApiCellGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    listMyCells().then((r) => {
      if (!cancelled) {
        const raw = r.data as any;
        const items: ApiCellGroup[] = Array.isArray(raw) ? raw : (raw?.items ?? raw?.cells ?? []);
        setCells(items);
        setLoading(false);
      }
    }).catch(() => {
      if (!cancelled) { setLoading(false); toast.error('Failed to load your cell.'); }
    });
    return () => { cancelled = true; };
  }, []);

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar title="Cell Groups" subtitle={loading ? '' : `${cells.length} cell${cells.length !== 1 ? 's' : ''}`} />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 32 }} />
        ) : cells.length === 0 ? (
          <EmptyState icon="Users" title="You're not in a cell yet" body="Your cell group will appear here once you've been added." />
        ) : cells.map((cell) => (
          <Pressable
            key={cell.id}
            style={styles.card}
            onPress={() => onCellDetail(cell.id)}
          >
            <View style={[styles.coverBar, { backgroundColor: CELL_TYPES[cell.type] ?? colors.lightGray }]}>
              <Users size={24} color={colors.brand} />
            </View>
            <View style={styles.cardBody}>
              <View style={styles.pillRow}>
                <View style={styles.pill}><Text style={styles.pillText}>{cell.type}</Text></View>
                <View style={styles.badgeAccent}>
                  <Check size={10} color={colors.primary} strokeWidth={3} />
                  <Text style={styles.badgeAccentText}>You're in</Text>
                </View>
              </View>
              <Text style={styles.cellName}>{cell.name}</Text>
              <Text style={styles.cellMeta}>{cell.area}</Text>
              <View style={styles.cardFooter}>
                <Text style={styles.memberCount}>{cell.memberCount} members</Text>
                <View style={{ flex: 1 }} />
                <ChevronRight size={16} color={colors.bodyGreen} />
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
