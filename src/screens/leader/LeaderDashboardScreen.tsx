import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Bell,
  FileText,
  Plus,
  Star,
  UserPlus,
  Users,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Avatar } from '../../components/Avatar';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { useProfileStore } from '../../store/profileStore';
import { useNotificationsStore } from '../../store/notificationsStore';
import { listAllCells, listMyCells, ApiCellGroup } from '../../services/cellGroups';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  isG12: boolean;
  onBell: () => void;
  onProfile: () => void;
  onCreateCell: () => void;
  onAddLeader: () => void;
  onOpenHistory: () => void;
  onOpenCells: () => void;
}

export function LeaderDashboardScreen({
  isG12, onBell, onProfile, onCreateCell, onAddLeader, onOpenHistory, onOpenCells,
}: Props) {
  const colors     = useColors();
  const styles     = useThemedStyles(createStyles);
  const apiProfile = useProfileStore((s) => s.apiProfile);
  const unread     = useNotificationsStore((s) => s.byAudience.admin.filter((n) => !n.read).length);

  const [cells,   setCells]   = useState<ApiCellGroup[]>([]);
  const [loading, setLoading] = useState(true);

  const displayName = `${apiProfile?.firstName ?? ''} ${apiProfile?.lastName ?? ''}`.trim() || 'Leader';

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      const load = async () => {
        setLoading(true);
        try {
          const res = isG12 ? await listAllCells() : await listMyCells();
          if (cancelled) return;
          const raw = res.data as any;
          const items: ApiCellGroup[] = Array.isArray(raw)
            ? raw
            : (raw?.items ?? raw?.cells ?? []);
          setCells(items.filter((c) => c.state !== 'archived'));
        } catch {
          if (!cancelled) setCells([]);
        } finally {
          if (!cancelled) setLoading(false);
        }
      };
      load();
      return () => { cancelled = true; };
    }, [isG12]),
  );

  const totalMembers = cells.reduce((sum, c) => sum + (c.memberCount ?? 0), 0);
  const totalReports = cells.reduce((sum, c) => sum + (c.reportCount ?? 0), 0);
  const heroSub = loading
    ? '…'
    : cells.length === 0
      ? 'No active cells yet'
      : `${cells.length} cell${cells.length === 1 ? '' : 's'} · ${totalMembers} member${totalMembers === 1 ? '' : 's'}`;

  return (
    <View style={{ flex: 1, backgroundColor: colors.pageBg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Hero */}
        <SafeAreaView edges={['top']} style={styles.hero}>
          <View style={styles.heroGlow} pointerEvents="none" />
          <View style={styles.titleBar}>
            <View>
              <Text style={styles.brand}>{isG12 ? 'Welcome G12 Leader' : 'Leader'}</Text>
              <Text style={styles.heroSub}>{heroSub}</Text>
            </View>
            <View style={styles.titleBarActions}>
              <IconBtn dark badge={unread} onPress={onBell}>
                <Bell size={18} color={colors.white} />
              </IconBtn>
              <Pressable onPress={onProfile} style={styles.avatarBtn}>
                <Avatar
                  size={36}
                  name={displayName}
                  variant="dark"
                  photoUri={apiProfile?.profilePhotoUrl ?? undefined}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statTile}>
              <View style={styles.statIco}><Users size={14} color={colors.accent} /></View>
              {loading
                ? <ActivityIndicator size="small" color={colors.accent} style={{ marginVertical: 4 }} />
                : <Text style={styles.statVal}>{totalMembers}</Text>}
              <Text style={styles.statLbl}>{isG12 ? 'Total members' : 'Cell members'}</Text>
            </View>
            <View style={styles.statTile}>
              <View style={styles.statIco}><Plus size={14} color={colors.accent} /></View>
              {loading
                ? <ActivityIndicator size="small" color={colors.accent} style={{ marginVertical: 4 }} />
                : <Text style={styles.statVal}>{cells.length}</Text>}
              <Text style={styles.statLbl}>{isG12 ? 'Cells under you' : 'My cells'}</Text>
            </View>
            <View style={styles.statTile}>
              <View style={styles.statIco}><FileText size={14} color={colors.accent} /></View>
              {loading
                ? <ActivityIndicator size="small" color={colors.accent} style={{ marginVertical: 4 }} />
                : <Text style={styles.statVal}>{totalReports}</Text>}
              <Text style={styles.statLbl}>Reports filed</Text>
            </View>
            <View style={styles.statTile}>
              <View style={styles.statIco}><Star size={14} color={colors.accent} /></View>
              <Text style={styles.statVal}>—</Text>
              <Text style={styles.statLbl}>Avg satisfaction</Text>
            </View>
          </View>
        </SafeAreaView>

        {/* Quick actions */}
        <View style={styles.body}>
          <View style={[styles.qaRow, !isG12 && { flexDirection: 'column' }]}>
            <Pressable style={[styles.qaTile, styles.qaPrimary, isG12 && { flex: 1 }]} onPress={onCreateCell}>
              <View style={styles.qaIcoLime}><Plus size={18} color={colors.brand} strokeWidth={2.5} /></View>
              <View style={styles.grow}>
                <Text style={styles.qaTitlePrimary}>Create cell</Text>
                <Text style={styles.qaSubPrimary}>Start a new group</Text>
              </View>
            </Pressable>
            {isG12 && (
              <Pressable style={[styles.qaTile, styles.qaSecondary, { flex: 1 }]} onPress={onAddLeader}>
                <View style={styles.qaIcoLime}><UserPlus size={18} color={colors.brand} /></View>
                <View style={styles.grow}>
                  <Text style={styles.qaTitleSec}>Manage leaders</Text>
                  <Text style={styles.qaSubSec}>Add or demote</Text>
                </View>
              </Pressable>
            )}
          </View>

          {/* Cells list */}
          <View style={styles.sectionHead}>
            <SectionHeader
              title={isG12 ? 'Cells under you' : 'My cells'}
              actionLabel="View all"
              onAction={onOpenCells}
            />
          </View>

          {loading ? (
            <View style={[styles.card, { alignItems: 'center', paddingVertical: 24 }]}>
              <ActivityIndicator color={colors.bodyGreen} />
            </View>
          ) : cells.length === 0 ? (
            <View style={[styles.card, { alignItems: 'center', paddingVertical: 24 }]}>
              <Text style={styles.emptyText}>No cells yet. Tap "Create cell" to get started.</Text>
            </View>
          ) : (
            cells.slice(0, 4).map((c, i, arr) => (
              <View key={c.id} style={[styles.listCard, i < arr.length - 1 && { marginBottom: 8 }]}>
                <View style={styles.listRow}>
                  <View style={styles.grow}>
                    <Text style={styles.cardTitle}>{c.name}</Text>
                    <Text style={styles.cardSub}>
                      {c.area} · {c.type}
                    </Text>
                  </View>
                  <View style={styles.badgeAccent}>
                    <Text style={styles.badgeAccentText}>{c.memberCount ?? 0} members</Text>
                  </View>
                </View>
                <View style={styles.statsRow}>
                  <View style={styles.statPill}>
                    <Users size={11} color={colors.bodyGreen} />
                    <Text style={styles.statPillText}>{c.memberCount ?? 0} members</Text>
                  </View>
                  <View style={styles.statPill}>
                    <FileText size={11} color={colors.bodyGreen} />
                    <Text style={styles.statPillText}>{c.reportCount ?? 0} reports</Text>
                  </View>
                </View>
              </View>
            ))
          )}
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
  titleBarActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatarBtn:       { borderRadius: 9999, overflow: 'hidden' },
  brand:           { fontSize: 22, fontWeight: '800', color: colors.white, letterSpacing: -0.4 },
  heroSub:         { color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 4 },
  statsGrid:       { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statTile: {
    width: '48.5%',
    padding: 12, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.10)', borderWidth: 1,
  },
  statIco:  { width: 26, height: 26, borderRadius: 8, backgroundColor: 'rgba(188,233,85,0.16)', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  statVal:  { fontSize: 22, fontWeight: '700', color: colors.white, letterSpacing: -0.5 },
  statLbl:  { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },

  body:        { padding: 16, gap: 10 },
  sectionHead: { marginTop: 6, marginBottom: 2 },

  qaRow:       { flexDirection: 'row', gap: 8 },
  qaTile:      { padding: 12, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  qaPrimary:   { backgroundColor: colors.brand },
  qaSecondary: { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1 },
  qaIcoLime:   { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  qaTitlePrimary: { fontSize: 13, fontWeight: '700', color: colors.white },
  qaSubPrimary:   { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  qaTitleSec:     { fontSize: 13, fontWeight: '700', color: colors.primary },
  qaSubSec:       { fontSize: 11, color: colors.bodyGreen, marginTop: 2 },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, padding: 14,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, padding: 14, gap: 10,
  },
  listRow:    { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cardTitle:  { fontSize: 13, fontWeight: '700', color: colors.primary },
  cardSub:    { fontSize: 11, color: colors.bodyGreen, marginTop: 2, textTransform: 'capitalize' },

  badgeAccent:     { backgroundColor: colors.accent, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999 },
  badgeAccentText: { fontSize: 11, fontWeight: '700', color: colors.primary },

  statsRow:    { flexDirection: 'row', gap: 8 },
  statPill:    { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statPillText:{ fontSize: 11, color: colors.bodyGreen },

  grow:      { flex: 1, minWidth: 0 },
  emptyText: { fontSize: 13, color: colors.muted, textAlign: 'center' },
});
