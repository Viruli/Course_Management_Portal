import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Eye,
  MoreHorizontal,
  Plus,
  Users,
  UserPlus,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { Tabs } from '../../components/Tabs';
import { EmptyState } from '../../components/EmptyState';
import { DebugPanel } from '../../components/DebugPanel';
import { listMyCells, listAllCells, ApiCellGroup } from '../../services/cellGroups';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import { fullName, useProfileStore } from '../../store/profileStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  isG12: boolean;
  onOpenDashboard: () => void;
  onAddLeader: () => void;
  onCreateCell: () => void;
  onOpenMyCell: (id: string) => void;
  onOpenViewOnly: (id: string) => void;
}

const COVER_PALETTE: Record<string, { bg: string; fg: string }> = {
  mint:   { bg: '#D8ECE0', fg: '#152A24' },
  sand:   { bg: '#F7E7D1', fg: '#152A24' },
  sky:    { bg: '#D6E3F2', fg: '#152A24' },
  rose:   { bg: '#F5D7DA', fg: '#152A24' },
  purple: { bg: '#E7DDF7', fg: '#152A24' },
  lime:   { bg: '#E5F3CC', fg: '#152A24' },
};

const CELL_COLORS = ['mint', 'sand', 'sky', 'rose', 'purple', 'lime'];
function cellColor(index: number) { return CELL_COLORS[index % CELL_COLORS.length]; }

// Newest first. createdAt is ISO 8601 so lexical compare matches chronological order.
function sortByNewest(cells: ApiCellGroup[]): ApiCellGroup[] {
  return [...cells].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
}

const TREND_PATH      = 'M0 60 L40 55 L80 50 L120 40 L160 45 L200 35 L240 30 L280 25';
const TREND_FILL_PATH = 'M0 60 L40 55 L80 50 L120 40 L160 45 L200 35 L240 30 L280 25 L280 80 L0 80 Z';
const TREND_POINTS: Array<[number, number]> = [
  [0, 60], [40, 55], [80, 50], [120, 40], [160, 45], [200, 35], [240, 30], [280, 25],
];

export function LeaderCellsScreen({
  isG12, onOpenDashboard, onAddLeader, onCreateCell, onOpenMyCell, onOpenViewOnly,
}: Props) {
  const colors  = useColors();
  const styles  = useThemedStyles(createStyles);
  const profile = useProfileStore((s) => s.profiles.admin);

  const [myCells,       setMyCells]       = useState<ApiCellGroup[]>([]);
  const [otherCells,    setOtherCells]    = useState<ApiCellGroup[]>([]);
  const [loading,       setLoading]       = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const [mineResult, oversightResult] = await Promise.allSettled([
        listMyCells(),
        isG12 ? listAllCells() : Promise.resolve(null),
      ]);
      if (cancelled) return;
      if (mineResult.status === 'fulfilled' && mineResult.value) {
        const raw = mineResult.value.data as any;
        const list: ApiCellGroup[] = Array.isArray(raw) ? raw : (raw?.items ?? raw?.cells ?? []);
        setMyCells(sortByNewest(list));
      } else if (mineResult.status === 'rejected') {
        toast.error('Failed to load cells.');
      }
      if (oversightResult.status === 'fulfilled' && oversightResult.value) {
        const raw = oversightResult.value.data as any;
        const list: ApiCellGroup[] = Array.isArray(raw) ? raw : (raw?.items ?? raw?.cells ?? []);
        setOtherCells(sortByNewest(list));
      }
      setLoading(false);
    };
    load();
    return () => { cancelled = true; };
  }, [isG12]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.pageBg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.surface }}>
        <View style={styles.appBar}>
          <IconBtn onPress={onOpenDashboard}>
            <ArrowLeft size={20} color={colors.primary} />
          </IconBtn>
          <View style={{ flex: 1 }}>
            <Text style={styles.appBarTitle}>Cell Groups</Text>
            <Text style={styles.appBarSub}>Leader · {fullName(profile)}</Text>
          </View>
          <IconBtn onPress={onOpenDashboard}>
            <BarChart3 size={18} color={colors.primary} />
          </IconBtn>
        </View>
        <View style={styles.tabsWrap}>
          <Tabs
            active="cells"
            onChange={(id) => {
              if (id === 'dash') onOpenDashboard();
            }}
            items={[
              { id: 'dash',  label: 'Dashboard' },
              { id: 'cells', label: 'My cells', count: myCells.length },
            ]}
          />
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Hero card — stats remain mocked (analytics out of scope) */}
        <View style={styles.heroCard}>
          <View style={styles.heroGlow} pointerEvents="none" />
          <View style={styles.heroRow}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>This month</Text>
            </View>
            <View style={{ flex: 1 }} />
            <Text style={styles.heroMonth}>May 2026</Text>
          </View>
          <Text style={styles.heroH}>
            {myCells.length} cell{myCells.length !== 1 ? 's' : ''} · <Text style={{ color: colors.accent }}>34 souls</Text>
          </Text>
          <Text style={styles.heroLead}>8 meetings held · 91% average attendance.</Text>
          <View style={styles.heroStats}>
            {[
              { n: '8',   l: 'Cells held' },
              { n: '2',   l: 'New visitors' },
              { n: '91%', l: 'Attendance' },
            ].map((s) => (
              <View key={s.l} style={styles.statTile}>
                <Text style={styles.statN}>{s.n}</Text>
                <Text style={styles.statL}>{s.l}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* My cells */}
        <View style={styles.sectionHead}>
          <SectionHeader title="My cells" actionLabel="New cell" onAction={onCreateCell} />
        </View>
        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 16 }} />
        ) : myCells.length === 0 ? (
          <EmptyState icon="Users" title="No cells yet" body="Create your first cell to get started." />
        ) : (
          myCells.map((c, idx) => {
            const cover = COVER_PALETTE[cellColor(idx)] ?? COVER_PALETTE.mint;
            const lastText = c.reportCount > 0 ? `${c.reportCount} report${c.reportCount === 1 ? '' : 's'} filed` : 'No reports yet';
            return (
              <Pressable key={c.id} style={styles.cellCard} onPress={() => onOpenMyCell(c.id)}>
                <View style={[styles.cover, { backgroundColor: cover.bg, aspectRatio: 16 / 5 }]}>
                  <Users size={32} color={cover.fg} />
                </View>
                <View style={styles.cellBody}>
                  <View style={styles.pillRow}>
                    <View style={styles.pill}><Text style={styles.pillText}>{c.type}</Text></View>
                    <View style={{ flex: 1 }} />
                    <IconBtn size={30}><MoreHorizontal size={16} color={colors.primary} /></IconBtn>
                  </View>
                  <Text style={styles.cellName}>{c.name}</Text>
                  <Text style={styles.muted}>{c.memberCount} members</Text>
                  <View style={styles.lastBar}>
                    <CheckCircle2 size={14} color={colors.successDeep} />
                    <Text style={styles.lastBarText} numberOfLines={1}>{lastText}</Text>
                  </View>
                  <Button variant="secondary" size="sm" full onPress={() => onOpenMyCell(c.id)}>Open cell</Button>
                </View>
              </Pressable>
            );
          })
        )}

        {/* Oversight cells (G12 only) */}
        {isG12 && (
          <>
            <View style={styles.sectionHead}>
              <SectionHeader title="Cells under you" actionLabel="View only" />
            </View>
            {otherCells.length === 0 ? (
              <EmptyState icon="Eye" title="No oversight cells" body="Cells led by your leaders will appear here." />
            ) : (
              otherCells.map((c, idx) => {
                const cover = COVER_PALETTE[cellColor(idx + 2)] ?? COVER_PALETTE.sky;
                return (
                  <Pressable key={c.id} style={styles.cellCard} onPress={() => onOpenViewOnly(c.id)}>
                    <View style={[styles.cover, { backgroundColor: cover.bg, aspectRatio: 16 / 4 }]}>
                      <Users size={26} color={cover.fg} />
                      <View style={styles.coverChip}>
                        <Eye size={10} color={colors.white} />
                        <Text style={styles.coverChipText}>View</Text>
                      </View>
                    </View>
                    <View style={[styles.cellBody, { flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <View style={styles.pillRow}>
                          <View style={styles.pill}><Text style={styles.pillText}>{c.type}</Text></View>
                        </View>
                        <Text style={styles.cellName}>{c.name}</Text>
                        <Text style={styles.muted}>{c.memberCount} members</Text>
                      </View>
                      <ChevronRight size={16} color={colors.bodyGreen} />
                    </View>
                  </Pressable>
                );
              })
            )}
          </>
        )}

        {/* Trend */}
        <View style={styles.sectionHead}>
          <SectionHeader
            title="Attendance trend"
            actionLabel={isG12 ? 'Add leader' : undefined}
            onAction={isG12 ? onAddLeader : undefined}
          />
        </View>
        <View style={styles.card}>
          <Text style={styles.eyebrow}>Last 8 weeks</Text>
          <Svg viewBox="0 0 280 80" width="100%" height={80}>
            <Path d={TREND_FILL_PATH} fill="rgba(188,233,85,0.15)" />
            <Path d={TREND_PATH} fill="none" stroke={colors.accent} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
            {TREND_POINTS.map(([x, y], i) => (
              <Circle key={i} cx={x} cy={y} r={3} fill={colors.primary} />
            ))}
          </Svg>
          <View style={styles.weeksRow}>
            {['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'].map((w) => (
              <Text key={w} style={styles.weekLbl}>{w}</Text>
            ))}
          </View>
        </View>

        <DebugPanel tags={['cells.listMine', 'cells.listAll']} title="Cells debug" />
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  appBar:      { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  appBarTitle: { fontSize: 16, fontWeight: '700', color: colors.primary, letterSpacing: -0.2 },
  appBarSub:   { fontSize: 11, fontWeight: '500', color: colors.bodyGreen, marginTop: 1 },
  tabsWrap:    { paddingHorizontal: 16, paddingBottom: 8 },

  body:        { padding: 16, gap: 12, paddingBottom: 100 },
  sectionHead: { marginTop: 6, marginBottom: 2 },

  heroCard: {
    backgroundColor: colors.brand,
    padding: 18, borderRadius: 20,
    overflow: 'hidden',
  },
  heroGlow:    { position: 'absolute', top: -40, right: -40, width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(188,233,85,0.10)' },
  heroRow:     { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  heroBadge:   { backgroundColor: colors.accent, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 9999 },
  heroBadgeText:{ fontSize: 11, fontWeight: '700', color: colors.primary },
  heroMonth:   { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.6)' },
  heroH:       { fontSize: 22, fontWeight: '700', color: colors.white, marginBottom: 4, letterSpacing: -0.4 },
  heroLead:    { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginBottom: 14 },
  heroStats:   { flexDirection: 'row', gap: 8 },
  statTile: {
    flex: 1, padding: 12, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.10)', borderWidth: 1,
  },
  statN:       { fontSize: 18, fontWeight: '700', color: colors.white, letterSpacing: -0.3 },
  statL:       { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },

  cellCard: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, overflow: 'hidden',
  },
  cover:       { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  coverChip: {
    position: 'absolute', top: 8, right: 8,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 3,
    backgroundColor: 'rgba(21,42,36,0.85)',
    borderRadius: 9999,
  },
  coverChipText:{ fontSize: 10, fontWeight: '600', color: colors.white },
  cellBody:    { padding: 12, gap: 8 },
  pillRow:     { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pill:        { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 9999, backgroundColor: colors.lightGray },
  pillText:    { fontSize: 11, fontWeight: '600', color: colors.primary },
  cellName:    { fontSize: 14, fontWeight: '700', color: colors.primary, letterSpacing: -0.2 },
  muted:       { fontSize: 11, color: colors.bodyGreen },
  lastBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 10, paddingVertical: 8,
    backgroundColor: colors.lightGray, borderRadius: 10,
  },
  lastBarText: { fontSize: 11, color: colors.bodyGreen, flex: 1 },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, padding: 14, gap: 8,
  },
  eyebrow:     { fontSize: 11, fontWeight: '600', color: colors.bodyGreen, letterSpacing: 0.6, textTransform: 'uppercase' },
  weeksRow:    { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  weekLbl:     { fontSize: 10, color: colors.muted },
});
