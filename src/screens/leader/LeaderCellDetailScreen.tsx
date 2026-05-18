import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  cellId: string;
  onBack: () => void;
  onEdit: () => void;
  onAddMembers: () => void;
  onFillReport: () => void;
  onOpenReport: () => void;
}

const MEETINGS = [
  { d: 'Wed, May 14, 2026', m: '11/12 present', sat: 8, subject: 'Sunday Sermon · Romans 8' },
  { d: 'Wed, May  7, 2026', m: '10/12 present', sat: 9, subject: 'Sunday Sermon · Psalm 23' },
  { d: 'Wed, Apr 30, 2026', m: '12/12 present', sat: 9, subject: 'Other · Marriage' },
  { d: 'Wed, Apr 16, 2026', m: '9/12 present',  sat: 7, subject: 'Sunday Sermon · Matt. 5' },
  { d: 'Wed, Apr  9, 2026', m: '11/12 present', sat: 8, subject: 'Sunday Sermon · John 14' },
];

const MEMBERS = [
  { initials: 'SW', name: 'Sahan Wijeratne (you)', role: 'Cell leader',         dark: true },
  { initials: 'TJ', name: 'Tharushi Jayawardena',  role: 'Member' },
  { initials: 'SK', name: 'Sithuru Kawinda',       role: 'Member' },
  { initials: 'AN', name: 'Anjali Silva',          role: 'Member' },
  { initials: 'RP', name: 'Ruwan Perera',          role: 'Member' },
  { initials: 'KB', name: 'Kasun Bandara',         role: 'Member' },
  { initials: 'MR', name: 'Maya Rodrigo',          role: 'Member · joined May 2', isNew: true },
];

export function LeaderCellDetailScreen({
  onBack, onEdit, onAddMembers, onFillReport, onOpenReport,
}: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const [tab, setTab] = useState<'reports' | 'members'>('reports');

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Care Cell — Mt Lavinia"
        subtitle="Care · 12 members"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={<IconBtn><MoreVertical size={18} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.cover}>
          <Users size={40} color={colors.brand} />
        </View>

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

        <View style={styles.tabsWrap}>
          <Tabs
            active={tab}
            onChange={(id) => setTab(id as 'reports' | 'members')}
            items={[
              { id: 'reports', label: 'Reports', count: MEETINGS.length },
              { id: 'members', label: 'Members', count: MEMBERS.length },
            ]}
          />
        </View>

        {tab === 'reports' && (
          <View style={{ gap: 8 }}>
            {MEETINGS.map((r, i) => (
              <Pressable key={i} style={styles.card} onPress={onOpenReport}>
                <View style={styles.cardRow}>
                  <View style={styles.statusIco}>
                    <CheckCircle2 size={16} color={colors.successDeep} />
                  </View>
                  <View style={styles.grow}>
                    <Text style={styles.cardTitle}>{r.d}</Text>
                    <Text style={styles.muted}>{r.m}</Text>
                  </View>
                  <View style={styles.badgeAccent}>
                    <Text style={styles.badgeAccentText}>{r.sat}/10</Text>
                  </View>
                </View>
                <View style={[styles.cardRow, { paddingLeft: 50 }]}>
                  <BookOpen size={11} color={colors.bodyGreen} />
                  <Text style={[styles.muted, { flex: 1 }]} numberOfLines={1}>{r.subject}</Text>
                  <ChevronRight size={14} color={colors.bodyGreen} />
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {tab === 'members' && (
          <View style={styles.listCard}>
            {MEMBERS.map((m, i) => (
              <View
                key={m.initials + i}
                style={[styles.listRow, i < MEMBERS.length - 1 && styles.listRowBorder]}
              >
                <Avatar size={36} name={m.name} variant={m.dark ? 'dark' : 'default'} />
                <View style={styles.grow}>
                  <Text style={styles.cardTitle}>{m.name}</Text>
                  <Text style={styles.muted}>{m.role}</Text>
                </View>
                {m.dark && (
                  <View style={styles.leaderBadge}>
                    <ShieldCheck size={10} color={colors.primary} />
                    <Text style={styles.leaderBadgeText}>Leader</Text>
                  </View>
                )}
                {m.isNew && <Badge tone="success">New</Badge>}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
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
});
