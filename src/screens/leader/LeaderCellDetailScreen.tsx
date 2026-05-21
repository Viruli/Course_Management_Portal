import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Edit,
  FileText,
  MoreVertical,
  ShieldCheck,
  Users,
  UserPlus,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { Tabs } from '../../components/Tabs';
import { EmptyState } from '../../components/EmptyState';
import { getCellById, getCellMembers, ApiCellGroup, ApiCellMember } from '../../services/cellGroups';
import { listCellReports, ApiCellReport } from '../../services/cellReports';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import { SectionHeader } from '../../components/SectionHeader';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  cellId:       string;
  readOnly?:    boolean;
  onBack:       () => void;
  onEdit:       () => void;
  onAddMembers: () => void;
  onFillReport: () => void;
  onOpenReport: (reportId: string) => void;
}

export function LeaderCellDetailScreen({
  cellId, readOnly = false,
  onBack, onEdit, onAddMembers, onFillReport, onOpenReport,
}: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const [tab,     setTab]     = useState<'reports' | 'members'>('reports');
  const [cell,    setCell]    = useState<ApiCellGroup | null>(null);
  const [members, setMembers] = useState<ApiCellMember[]>([]);
  const [reports, setReports] = useState<ApiCellReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const [cellRes, membersRes, reportsRes] = await Promise.allSettled([
        getCellById(cellId),
        getCellMembers(cellId),
        listCellReports(cellId),
      ]);
      if (cancelled) return;
      if (cellRes.status === 'fulfilled')    setCell(cellRes.value.data);
      if (membersRes.status === 'fulfilled') setMembers(membersRes.value.data.items ?? []);
      if (reportsRes.status === 'fulfilled') {
        const raw = reportsRes.value.data as any;
        setReports(Array.isArray(raw) ? raw : (raw?.items ?? raw?.reports ?? []));
      }
      if (cellRes.status === 'rejected') {
        const err = cellRes.reason;
        if (err instanceof ApiError && err.code === 'CELL_NOT_FOUND') {
          toast.error('This cell no longer exists.');
          onBack();
        } else {
          toast.error('Failed to load cell.');
        }
      }
      setLoading(false);
    };
    load();
    return () => { cancelled = true; };
  }, [cellId]);

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title={cell?.name ?? 'Cell'}
        subtitle={cell ? `${cell.type} · ${cell.memberCount} members` : ''}
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={<IconBtn><MoreVertical size={18} color={colors.primary} /></IconBtn>}
      />

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <View style={styles.cover}>
            <Users size={40} color={colors.brand} />
          </View>

          {!readOnly && (
            <>
              <View style={styles.actionRow}>
                <Button variant="secondary" size="sm" full leftIcon={<Edit size={14} color={colors.primary} />} onPress={onEdit}>
                  Edit cell
                </Button>
                <Button variant="secondary" size="sm" full leftIcon={<UserPlus size={14} color={colors.primary} />} onPress={onAddMembers}>
                  Add members
                </Button>
              </View>
              <Button variant="primary" full leftIcon={<FileText size={16} color={colors.white} />} onPress={onFillReport}>
                Fill cell report
              </Button>
            </>
          )}

          <View style={styles.tabsWrap}>
            <Tabs
              active={tab}
              onChange={(id) => setTab(id as 'reports' | 'members')}
              items={[
                { id: 'reports', label: 'Reports', count: reports.length },
                { id: 'members', label: 'Members', count: members.length },
              ]}
            />
          </View>

          {tab === 'reports' && (
            reports.length === 0 ? (
              <EmptyState icon="FileText" title="No reports yet" body="Filed reports will appear here." />
            ) : (
              <View style={{ gap: 8 }}>
                {reports.map((r) => (
                  <Pressable key={r.id} style={styles.card} onPress={() => onOpenReport(r.id)}>
                    <View style={styles.cardRow}>
                      <View style={styles.statusIco}>
                        <CheckCircle2 size={16} color={colors.successDeep} />
                      </View>
                      <View style={styles.grow}>
                        <Text style={styles.cardTitle}>{new Date(r.date).toDateString()}</Text>
                        <Text style={styles.muted}>{r.attendanceCount ?? '?'}/{(r.attendanceCount ?? 0) + (r.absentCount ?? 0)} present</Text>
                      </View>
                      {r.satisfactionRate != null && (
                        <View style={styles.badgeAccent}>
                          <Text style={styles.badgeAccentText}>{r.satisfactionRate}/5</Text>
                        </View>
                      )}
                    </View>
                    <View style={[styles.cardRow, { paddingLeft: 50 }]}>
                      <BookOpen size={11} color={colors.bodyGreen} />
                      <Text style={[styles.muted, { flex: 1 }]} numberOfLines={1}>{r.subjectDiscussed ?? '—'}</Text>
                      <ChevronRight size={14} color={colors.bodyGreen} />
                    </View>
                  </Pressable>
                ))}
              </View>
            )
          )}

          {tab === 'members' && (
            <>
              {!readOnly && (
                <SectionHeader
                  title={`${members.length} member${members.length !== 1 ? 's' : ''}`}
                  actionLabel="Add member"
                  onAction={onAddMembers}
                />
              )}

              {members.length === 0 ? (
                <EmptyState
                  icon="Users"
                  title="No members yet"
                  body={readOnly ? 'No members in this cell.' : 'Tap the button below to add your first member.'}
                />
              ) : (
                <View style={styles.listCard}>
                  {members.map((m, i) => {
                    const name     = m.displayName;
                    const isLeader = cell?.leaderUid === m.uid;
                    return (
                      <View
                        key={m.uid}
                        style={[styles.listRow, i < members.length - 1 && styles.listRowBorder]}
                      >
                        <Avatar size={36} name={name} variant={isLeader ? 'dark' : 'default'} />
                        <View style={styles.grow}>
                          <Text style={styles.cardTitle}>{name}</Text>
                          <Text style={styles.muted}>{isLeader ? 'Cell leader' : 'Member'}</Text>
                        </View>
                        {isLeader && (
                          <View style={styles.leaderBadge}>
                            <ShieldCheck size={10} color={colors.primary} />
                            <Text style={styles.leaderBadgeText}>Leader</Text>
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
              )}

              {/* Always-visible Add member button at the bottom of the Members tab */}
              {!readOnly && (
                <Pressable style={styles.addMemberBtn} onPress={onAddMembers}>
                  <View style={styles.addMemberIco}>
                    <UserPlus size={16} color={colors.primary} />
                  </View>
                  <Text style={styles.addMemberText}>Add member</Text>
                </Pressable>
              )}
            </>
          )}
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:       { padding: 16, gap: 12, paddingBottom: 100 },
  cover: {
    height: 110, borderRadius: 16,
    backgroundColor: '#D8ECE0',
    alignItems: 'center', justifyContent: 'center',
  },
  actionRow:  { flexDirection: 'row', gap: 8 },
  tabsWrap:   { marginTop: 4 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, padding: 12, gap: 6,
  },
  cardRow:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusIco:  { width: 38, height: 38, borderRadius: 10, backgroundColor: colors.successBg, alignItems: 'center', justifyContent: 'center' },
  grow:       { flex: 1, minWidth: 0 },
  cardTitle:  { fontSize: 13, fontWeight: '700', color: colors.primary },
  muted:      { fontSize: 11, color: colors.bodyGreen },
  badgeAccent:     { backgroundColor: colors.accent, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999 },
  badgeAccentText: { fontSize: 11, fontWeight: '700', color: colors.primary },

  listCard: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, overflow: 'hidden',
  },
  listRow:    { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  listRowBorder: { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  leaderBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999,
    backgroundColor: 'rgba(188,233,85,0.20)',
  },
  leaderBadgeText: { fontSize: 10, fontWeight: '700', color: colors.primary },

  addMemberBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1.5,
    borderStyle: 'dashed', borderRadius: 14,
    paddingVertical: 14,
  },
  addMemberIco: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center',
  },
  addMemberText: { fontSize: 13, fontWeight: '700', color: colors.primary },
});
