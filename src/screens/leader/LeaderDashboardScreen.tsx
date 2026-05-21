import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import {
  AlertCircle,
  BarChart3,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Plus,
  Star,
  UserPlus,
  Users,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Avatar';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { fullName, useProfileStore } from '../../store/profileStore';
import { useNotificationsStore } from '../../store/notificationsStore';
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

const TREND_POINTS = [
  [0, 70], [40, 60], [80, 55], [120, 38], [160, 42],
  [200, 32], [240, 28], [280, 22],
];
const TREND_PATH      = 'M0 70 L40 60 L80 55 L120 38 L160 42 L200 32 L240 28 L280 22';
const TREND_FILL_PATH = 'M0 70 L40 60 L80 55 L120 38 L160 42 L200 32 L240 28 L280 22 L280 90 L0 90 Z';

const SUBJECT_MIX = [
  { label: 'Sunday Sermon', weeks: 7, pct: 70, key: 'accent' as const },
  { label: 'Bible Study',   weeks: 2, pct: 20, key: 'brand'  as const },
  { label: 'Outreach',      weeks: 1, pct: 10, key: 'info'   as const },
];

const CELLS_UNDER_G12 = [
  { name: 'Care · Mt Lavinia',     leader: 'Sahan W.',    att: 94, rep: '5/5', score: 8.4 },
  { name: 'G12 Youth · Dehiwala',  leader: 'Tharushi J.', att: 88, rep: '4/5', score: 7.9 },
];

const LEADERBOARD = [
  { initials: 'SW', name: 'Sahan W.',     cell: 'Care · Mt Lavinia',  score: 8.4, rank: 1, variant: 'dark' as const },
  { initials: 'TJ', name: 'Tharushi J.',  cell: 'G12 Youth · Dehi.',  score: 7.9, rank: 2, variant: 'dark' as const },
  { initials: 'KB', name: 'Kasun B.',     cell: 'Care · Moratuwa',    score: 7.6, rank: 3, variant: 'default' as const },
];

export function LeaderDashboardScreen({
  isG12, onBell, onProfile, onCreateCell, onAddLeader, onOpenHistory, onOpenCells,
}: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const profile = useProfileStore((s) => s.profiles.admin);
  const unread  = useNotificationsStore((s) => s.byAudience.admin.filter((n) => !n.read).length);

  return (
    <View style={{ flex: 1, backgroundColor: colors.pageBg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Hero */}
        <SafeAreaView edges={['top']} style={styles.hero}>
          <View style={styles.heroGlow} pointerEvents="none" />
          <View style={styles.titleBar}>
            <View>
              <Text style={styles.brand}>{isG12 ? 'G12' : 'Leader'}</Text>
              <Text style={styles.heroSub}>
                {isG12 ? 'May 2026 · 2 cells, 6 leaders under you' : 'May 2026 · Care Cell, Mt Lavinia'}
              </Text>
            </View>
            <View style={styles.titleBarActions}>
              <IconBtn dark badge={unread} onPress={onBell}>
                <Bell size={18} color={colors.white} />
              </IconBtn>
              <Pressable onPress={onProfile} style={styles.avatarBtn}>
                <Avatar size={36} name={fullName(profile)} variant="dark" photoUri={profile.photoUri} />
              </Pressable>
            </View>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statTile}>
              <View style={styles.statIco}><Users size={14} color={colors.accent} /></View>
              <Text style={styles.statVal}>{isG12 ? '34' : '12'}</Text>
              <Text style={styles.statLbl}>{isG12 ? 'Total members' : 'Cell members'}</Text>
            </View>
            <View style={styles.statTile}>
              <View style={styles.statIco}><CheckCircle2 size={14} color={colors.accent} /></View>
              <Text style={styles.statVal}>94<Text style={styles.statSuf}>%</Text></Text>
              <Text style={styles.statLbl}>Attendance · +6% mom</Text>
            </View>
            <View style={styles.statTile}>
              <View style={styles.statIco}><FileText size={14} color={colors.accent} /></View>
              <Text style={styles.statVal}>{isG12 ? '12' : '4'}</Text>
              <Text style={styles.statLbl}>Reports filed</Text>
            </View>
            <View style={styles.statTile}>
              <View style={styles.statIco}><Star size={14} color={colors.accent} /></View>
              <Text style={styles.statVal}>8.4<Text style={styles.statSuf}>/10</Text></Text>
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
                  <Text style={styles.qaTitleSec}>Add leader</Text>
                  <Text style={styles.qaSubSec}>Promote or invite</Text>
                </View>
              </Pressable>
            )}
          </View>

          {/* G12 — Cells under you */}
          {isG12 && (
            <>
              <View style={styles.sectionHead}>
                <SectionHeader title="Cells under you" actionLabel="View all" onAction={onOpenCells} />
              </View>
              {CELLS_UNDER_G12.map((c, i) => (
                <View key={i} style={styles.card}>
                  <View style={styles.cardRow}>
                    <View style={styles.grow}>
                      <Text style={styles.cardTitle}>{c.name}</Text>
                      <Text style={styles.cardSub}>Led by {c.leader}</Text>
                    </View>
                    <View style={styles.badgeAccent}>
                      <Text style={styles.badgeAccentText}>{c.score}/10</Text>
                    </View>
                  </View>
                  <View style={styles.cardRow}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={styles.muted}>Attendance · {c.att}%</Text>
                      <View style={styles.track}>
                        <View style={[styles.fill, { width: `${c.att}%` }]} />
                      </View>
                    </View>
                    <View style={[styles.repPill, c.rep.startsWith('5/') ? styles.repOk : styles.repWarn]}>
                      <FileText size={10} color={c.rep.startsWith('5/') ? colors.successDeep : colors.warning} />
                      <Text style={[styles.repPillText, { color: c.rep.startsWith('5/') ? colors.successDeep : colors.warning }]}>
                        {c.rep} reports
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </>
          )}

          {/* Trend chart */}
          <View style={styles.sectionHead}>
            <SectionHeader title="Attendance trend" actionLabel="Last 8 weeks" />
          </View>
          <View style={styles.card}>
            <Svg viewBox="0 0 280 90" width="100%" height={90}>
              <Line x1="0"  y1="75" x2="280" y2="75" stroke={colors.stroke} strokeWidth={1} strokeDasharray="2 3" />
              <Line x1="0"  y1="50" x2="280" y2="50" stroke={colors.stroke} strokeWidth={1} strokeDasharray="2 3" />
              <Line x1="0"  y1="25" x2="280" y2="25" stroke={colors.stroke} strokeWidth={1} strokeDasharray="2 3" />
              <Path d={TREND_FILL_PATH} fill="rgba(188,233,85,0.20)" />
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

          {/* Subject mix */}
          <View style={styles.sectionHead}>
            <SectionHeader title="Subject mix" actionLabel="This month" />
          </View>
          <View style={styles.card}>
            {SUBJECT_MIX.map((s, i) => {
              const barColor =
                s.key === 'accent' ? colors.accent :
                s.key === 'info'   ? colors.info   : colors.primary;
              return (
                <View key={i} style={{ marginBottom: i === SUBJECT_MIX.length - 1 ? 0 : 12 }}>
                  <View style={styles.subjectRow}>
                    <Text style={styles.subjectLbl}>{s.label}</Text>
                    <Text style={styles.muted}>{s.weeks} weeks · {s.pct}%</Text>
                  </View>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${s.pct}%`, backgroundColor: barColor }]} />
                  </View>
                </View>
              );
            })}
          </View>

          {/* G12 — Leaderboard */}
          {isG12 && (
            <>
              <View style={styles.sectionHead}>
                <SectionHeader title="Leader leaderboard" actionLabel="Add leader" onAction={onAddLeader} />
              </View>
              <View style={styles.listCard}>
                {LEADERBOARD.map((u, i) => (
                  <View key={i} style={[styles.listRow, i < LEADERBOARD.length - 1 && styles.listRowBorder]}>
                    <View style={[styles.rankChip, u.rank === 1 ? styles.rankGold : styles.rankPlain]}>
                      <Text style={styles.rankText}>{u.rank}</Text>
                    </View>
                    <Avatar size={32} name={u.name} variant={u.variant} />
                    <View style={styles.grow}>
                      <Text style={styles.cardTitle}>{u.name}</Text>
                      <Text style={styles.cardSub}>{u.cell}</Text>
                    </View>
                    <View style={styles.badgeAccent}>
                      <Text style={styles.badgeAccentText}>{u.score}/10</Text>
                    </View>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Attention */}
          <View style={styles.sectionHead}>
            <SectionHeader title="What needs your attention" />
          </View>
          <View style={styles.listCard}>
            <Pressable style={[styles.listRow, styles.listRowBorder]} onPress={onOpenHistory}>
              <View style={[styles.icoTile, { backgroundColor: colors.infoBg }]}>
                <Clock size={16} color={colors.info} />
              </View>
              <View style={styles.grow}>
                <Text style={styles.cardTitle}>2 reports needed</Text>
                <Text style={styles.cardSub}>Apr 30 (no-meet) · May 7</Text>
              </View>
              <ChevronRight size={16} color={colors.bodyGreen} />
            </Pressable>
            <View style={[styles.listRow, isG12 && styles.listRowBorder]}>
              <View style={[styles.icoTile, { backgroundColor: colors.warningBg }]}>
                <AlertCircle size={16} color={colors.warning} />
              </View>
              <View style={styles.grow}>
                <Text style={styles.cardTitle}>Anjali S. missed 2 cells</Text>
                <Text style={styles.cardSub}>Contact this week?</Text>
              </View>
              <ChevronRight size={16} color={colors.bodyGreen} />
            </View>
            {isG12 && (
              <Pressable style={styles.listRow} onPress={onAddLeader}>
                <View style={[styles.icoTile, { backgroundColor: 'rgba(188,233,85,0.20)' }]}>
                  <Users size={16} color={colors.primary} />
                </View>
                <View style={styles.grow}>
                  <Text style={styles.cardTitle}>Maya R. ready for promotion</Text>
                  <Text style={styles.cardSub}>3 cells of mentorship completed</Text>
                </View>
                <ChevronRight size={16} color={colors.bodyGreen} />
              </Pressable>
            )}
          </View>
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
  statSuf:  { fontSize: 13, color: colors.accent, fontWeight: '700' },
  statLbl:  { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },

  body: { padding: 16, gap: 10 },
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
    borderRadius: 16, padding: 14, gap: 10,
  },
  cardRow:    { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cardTitle:  { fontSize: 13, fontWeight: '700', color: colors.primary },
  cardSub:    { fontSize: 11, color: colors.bodyGreen, marginTop: 2 },
  muted:      { fontSize: 11, color: colors.bodyGreen },

  badgeAccent:     { backgroundColor: colors.accent, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999 },
  badgeAccentText: { fontSize: 11, fontWeight: '700', color: colors.primary },

  track:      { height: 6, backgroundColor: colors.lightGray, borderRadius: 9999, overflow: 'hidden' },
  fill:       { height: '100%', backgroundColor: colors.accent, borderRadius: 9999 },

  repPill:    { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 9999 },
  repPillText:{ fontSize: 11, fontWeight: '600' },
  repOk:      { backgroundColor: 'rgba(61,181,95,0.15)' },
  repWarn:    { backgroundColor: colors.warningBg },

  weeksRow:   { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  weekLbl:    { fontSize: 10, color: colors.muted },

  subjectRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  subjectLbl: { fontSize: 12, fontWeight: '600', color: colors.primary },

  listCard:   { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  listRow:    { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  listRowBorder: { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  icoTile:    { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  grow:       { flex: 1, minWidth: 0 },

  rankChip:   { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  rankGold:   { backgroundColor: colors.accent },
  rankPlain:  { backgroundColor: colors.lightGray },
  rankText:   { fontSize: 11, fontWeight: '700', color: colors.primary },
});
