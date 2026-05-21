import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bell, BookOpen, Users, ChevronRight, GraduationCap, MapPin } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Avatar } from '../../components/Avatar';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { useProfileStore } from '../../store/profileStore';
import { useNotificationsStore } from '../../store/notificationsStore';
import { listMyCells, ApiCellGroup } from '../../services/cellGroups';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBell: () => void;
  onGoToCells: () => void;
  onGoToBible: () => void;
  onTabChange: (tab: 'home' | 'cells' | 'bible' | 'profile') => void;
  onCellDetail: (cellId: string) => void;
}

export function MemberHomeScreen({ onBell, onGoToCells, onGoToBible, onTabChange, onCellDetail }: Props) {
  const colors     = useColors();
  const styles     = useThemedStyles(createStyles);
  const apiProfile = useProfileStore((s) => s.apiProfile);
  const unread     = useNotificationsStore((s) => s.byAudience.student.filter((n) => !n.read).length);

  const [cells,   setCells]   = useState<ApiCellGroup[]>([]);
  const [loading, setLoading] = useState(true);

  const firstName   = apiProfile?.firstName ?? 'there';
  const displayName = `${apiProfile?.firstName ?? ''} ${apiProfile?.lastName ?? ''}`.trim();
  const isStudent   = apiProfile?.roles?.includes('student') ?? false;

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      listMyCells()
        .then((res) => {
          if (cancelled) return;
          const raw = res.data as any;
          const items: ApiCellGroup[] = Array.isArray(raw) ? raw : (raw?.items ?? raw?.cells ?? []);
          setCells(items.filter((c) => c.state !== 'archived'));
        })
        .catch(() => { if (!cancelled) setCells([]); })
        .finally(() => { if (!cancelled) setLoading(false); });
      return () => { cancelled = true; };
    }, []),
  );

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
                <Avatar
                  size={36}
                  name={displayName}
                  variant="lime"
                  photoUri={apiProfile?.profilePhotoUrl ?? undefined}
                />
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
              {loading
                ? <ActivityIndicator size="small" color={colors.accent} style={{ marginVertical: 4 }} />
                : <Text style={styles.statVal}>{cells.length}</Text>}
              <Text style={styles.statLbl}>Cell group{cells.length !== 1 ? 's' : ''}</Text>
            </View>
            <View style={styles.statTile}>
              <View style={styles.statIco}><BookOpen size={14} color={colors.accent} /></View>
              <Text style={styles.statVal}>{isStudent ? '✓' : '—'}</Text>
              <Text style={styles.statLbl}>{isStudent ? 'Bible School student' : 'Not a student yet'}</Text>
            </View>
          </View>
        </SafeAreaView>

        {/* Quick actions */}
        <View style={styles.body}>
          <SectionHeader title="Quick actions" />
          <View style={styles.card}>
            {!isStudent && (
              <>
                <Pressable style={styles.listRow} onPress={onGoToBible}>
                  <View style={styles.icoTile}><GraduationCap size={18} color={colors.primary} /></View>
                  <View style={styles.grow}>
                    <Text style={styles.rowTitle}>Become a student</Text>
                    <Text style={styles.rowSub}>Request to join Bible School</Text>
                  </View>
                  <ChevronRight size={18} color={colors.bodyGreen} />
                </Pressable>
                <View style={styles.divider} />
              </>
            )}
            <Pressable style={styles.listRow} onPress={onGoToCells}>
              <View style={styles.icoTile}><Users size={18} color={colors.primary} /></View>
              <View style={styles.grow}>
                <Text style={styles.rowTitle}>Browse cell groups</Text>
                <Text style={styles.rowSub}>See all cell groups</Text>
              </View>
              <ChevronRight size={18} color={colors.bodyGreen} />
            </Pressable>
          </View>

          {/* My cells */}
          <SectionHeader title="My cells" />
          {loading ? (
            <View style={[styles.card, { alignItems: 'center', paddingVertical: 20 }]}>
              <ActivityIndicator color={colors.bodyGreen} />
            </View>
          ) : cells.length === 0 ? (
            <View style={[styles.card, { padding: 16 }]}>
              <Text style={styles.emptyText}>You haven't joined any cell groups yet.</Text>
            </View>
          ) : (
            cells.map((c, i) => (
              <Pressable key={c.id} style={[styles.cellCard, i < cells.length - 1 && { marginBottom: 8 }]} onPress={() => onCellDetail(c.id)}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.cellName}>{c.name}</Text>
                  <ChevronRight size={16} color={colors.bodyGreen} />
                </View>
                <View style={{ flexDirection: 'row', gap: 12, marginTop: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <MapPin size={11} color={colors.muted} />
                    <Text style={styles.cellSub}>{c.area}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Users size={11} color={colors.muted} />
                    <Text style={styles.cellSub}>{c.memberCount ?? 0} members</Text>
                  </View>
                </View>
              </Pressable>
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
  cellCard:    { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14, padding: 14 },
  cellName:    { fontSize: 13, fontWeight: '700', color: colors.primary },
  cellSub:     { fontSize: 11, color: colors.bodyGreen, marginTop: 3, textTransform: 'capitalize' },
  emptyText:   { fontSize: 13, color: colors.muted, textAlign: 'center' },
});
