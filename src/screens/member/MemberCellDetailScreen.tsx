import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, ShieldCheck } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { IconBtn } from '../../components/IconBtn';
import { Badge } from '../../components/Badge';
import { EmptyState } from '../../components/EmptyState';
import { getCellById, getCellMembers, ApiCellGroup, ApiCellMember } from '../../services/cellGroups';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  cellId?: string;
  onBack:  () => void;
}

export function MemberCellDetailScreen({ cellId, onBack }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [cell,    setCell]    = useState<ApiCellGroup | null>(null);
  const [members, setMembers] = useState<ApiCellMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!cellId) { setLoading(false); return; }
    let cancelled = false;
    Promise.allSettled([getCellById(cellId), getCellMembers(cellId)]).then(([cellRes, membersRes]) => {
      if (cancelled) return;
      if (cellRes.status === 'fulfilled')    setCell(cellRes.value.data);
      if (membersRes.status === 'fulfilled') setMembers(membersRes.value.data.items);
      if (cellRes.status === 'rejected') {
        const err = cellRes.reason;
        if (err instanceof ApiError && err.code === 'CELL_NOT_FOUND') {
          toast.error('Cell not found.'); onBack();
        } else {
          toast.error('Failed to load cell details.');
        }
      }
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [cellId]);

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title={cell?.name ?? 'Cell'}
        subtitle={cell ? `${cell.type} · ${cell.memberCount} members` : ''}
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <View style={styles.cover}>
            <Text style={styles.coverText}>{cell?.type ?? 'Cell'}</Text>
          </View>

          <Text style={styles.sectionLabel}>Members ({members.length})</Text>
          {members.length === 0 ? (
            <EmptyState icon="Users" title="No members yet" body="Members will appear here once they've been added." />
          ) : (
            <View style={styles.card}>
              {members.map((m, i) => {
                const name = m.displayName;
                return (
                  <View
                    key={m.uid}
                    style={[styles.row, i < members.length - 1 && styles.rowBorder]}
                  >
                    <Avatar size={40} name={name} variant="default" />
                    <View style={styles.grow}>
                      <Text style={styles.memberName}>{name}</Text>
                      <Text style={styles.memberRole}>Member</Text>
                    </View>
                    {false && (
                      <View style={styles.leaderBadge}>
                        <ShieldCheck size={11} color={colors.primary} />
                        <Text style={styles.leaderBadgeText}>Leader</Text>
                      </View>
                    )}
                    {null /* isNew not returned by this endpoint */}
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}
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
