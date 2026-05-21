import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bell, UserPlus, ClipboardList, Clock, Activity } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Avatar';
import { IconBtn } from '../../components/IconBtn';
import { Badge } from '../../components/Badge';
import { SectionHeader } from '../../components/SectionHeader';
import { useProfileStore } from '../../store/profileStore';
import { useApprovalsStore } from '../../store/approvalsStore';
import { useNotificationsStore } from '../../store/notificationsStore';
import { getAuditLog, ApiAuditEntry } from '../../services/auditLog';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onTabChange: (tab: 'dashboard' | 'registrations' | 'enrolments' | 'courses' | 'more') => void;
  onBell: () => void;
  onOpenAudit?: () => void;
  onOpenProfile?: () => void;
}

// Map audit-log category → icon colour (uses adaptive theme tokens at render time).
function categoryColor(category: string | null, colors: Colors): string {
  switch (category) {
    case 'enrollment': return colors.successDeep;
    case 'auth':       return colors.warning;
    case 'user':
    case 'course':     return colors.info;
    default:           return colors.bodyGreen;
  }
}

function formatWhen(iso: string): string {
  const d = new Date(iso);
  const diffMins = Math.floor((Date.now() - d.getTime()) / 60000);
  const diffHrs  = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHrs / 24);
  if (diffMins < 1)  return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHrs  < 24) return `${diffHrs}h ago`;
  if (diffDays < 7)  return `${diffDays}d ago`;
  return d.toLocaleDateString();
}

export function AdminDashboardScreen({ onTabChange, onBell, onOpenAudit, onOpenProfile }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const apiProfile = useProfileStore((s) => s.apiProfile);
  const fetchRegistrations = useApprovalsStore((s) => s.fetchRegistrations);
  const fetchEnrollments   = useApprovalsStore((s) => s.fetchEnrollments);
  const pendingReg = useApprovalsStore((s) => s.registrationsByStatus.pending);
  const pendingEnrCount = useApprovalsStore((s) => s.enrolments.filter((e) => e.state === 'pending').length);
  const unread = useNotificationsStore((s) => s.byAudience.admin.filter((n) => !n.read).length);
  const total = pendingReg.length + pendingEnrCount;

  const [recentAudit, setRecentAudit] = useState<ApiAuditEntry[]>([]);

  // Refresh both queue counts and recent activity every time the dashboard
  // gains focus. Bottom-tab screens stay mounted, so plain useEffect would
  // only run once and miss new requests submitted afterwards.
  useFocusEffect(
    useCallback(() => {
      fetchRegistrations('pending');
      fetchEnrollments();
      let cancelled = false;
      getAuditLog({ limit: 3 })
        .then((r) => { if (!cancelled) setRecentAudit(r.data.items ?? []); })
        .catch(() => { /* silent — the dashboard activity strip is optional */ });
      return () => { cancelled = true; };
    }, [fetchRegistrations, fetchEnrollments]),
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.pageBg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        <SafeAreaView edges={['top']} style={styles.hero}>
          <View style={styles.heroGlow} pointerEvents="none" />

          {/* Clean title bar — brand on left, bell + avatar on right */}
          <View style={styles.titleBar}>
            <Text style={styles.brand}>TCCR</Text>
            <View style={styles.titleBarActions}>
              <IconBtn dark badge={unread} onPress={onBell}>
                <Bell size={18} color={colors.white} />
              </IconBtn>
              <Pressable onPress={onOpenProfile} style={styles.avatarBtn}>
                <Avatar
                  size={36}
                  name={`${apiProfile?.firstName ?? ''} ${apiProfile?.lastName ?? ''}`.trim()}
                  variant="lime"
                  photoUri={apiProfile?.profilePhotoUrl ?? undefined}
                />
              </Pressable>
            </View>
          </View>

          <Text style={styles.h1}>
            {total === 0
              ? <>You're <Text style={{ color: colors.accent }}>all caught up</Text></>
              : <>{total} item{total === 1 ? '' : 's'} <Text style={{ color: colors.accent }}>need you</Text></>}
          </Text>
          <Text style={styles.heroSub}>
            {total === 0 ? 'Nothing in the queue right now.' : 'Approvals are waiting. Older queue items are highlighted.'}
          </Text>

          <View style={styles.cardsRow}>
            <Pressable style={styles.queueCard} onPress={() => onTabChange('registrations')}>
              <View style={styles.queueHead}>
                <View style={styles.queueIcon}>
                  <UserPlus size={14} color={colors.accent} />
                </View>
              </View>
              <Text style={styles.queueVal}>{pendingReg.length}</Text>
              <Text style={styles.queueLabel}>Student requests</Text>
            </Pressable>
            <Pressable style={styles.queueCard} onPress={() => onTabChange('enrolments')}>
              <View style={styles.queueHead}>
                <View style={styles.queueIcon}>
                  <ClipboardList size={14} color={colors.accent} />
                </View>
              </View>
              <Text style={styles.queueVal}>{pendingEnrCount}</Text>
              <Text style={styles.queueLabel}>Enrolment requests</Text>
            </Pressable>
          </View>
        </SafeAreaView>

        <View style={styles.body}>
          <SectionHeader title="Recent queue" actionLabel="View all" onAction={() => onTabChange('registrations')} />
          <View style={styles.list}>
            {pendingReg.length === 0 ? (
              <View style={styles.listItem}>
                <Text style={styles.listSub}>No pending student requests.</Text>
              </View>
            ) : pendingReg.slice(0, 4).map((r, i, arr) => (
              <Pressable key={r.id} style={[styles.listItem, i < arr.length - 1 && styles.listItemBorder]} onPress={() => onTabChange('registrations')}>
                <Avatar size={36} name={`${r.firstName} ${r.lastName}`} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.listTitle}>{r.firstName} {r.lastName}</Text>
                  <Text style={styles.listSub} numberOfLines={1}>{r.email} · {new Date(r.submittedAt).toLocaleDateString()}</Text>
                </View>
                <Badge tone="warning" icon={<Clock size={11} color={colors.warning} />}>Pending</Badge>
              </Pressable>
            ))}
          </View>

          <SectionHeader title="Latest activity" actionLabel={onOpenAudit ? 'Open log' : undefined} onAction={onOpenAudit} />
          <View style={styles.list}>
            {recentAudit.length === 0 ? (
              <View style={styles.listItem}>
                <Text style={styles.listSub}>No recent activity.</Text>
              </View>
            ) : recentAudit.map((entry, i, arr) => {
              const Icon = Activity;
              const actor = entry.actor?.email ?? 'System';
              return (
                <Pressable key={entry.id} style={[styles.listItem, i < arr.length - 1 && styles.listItemBorder]} onPress={onOpenAudit}>
                  <View style={[styles.activityIcon, { backgroundColor: colors.lightGray }]}>
                    <Icon size={14} color={categoryColor(entry.category, colors)} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.listTitle} numberOfLines={1}>
                      <Text style={{ fontWeight: '700' }}>{actor}</Text>{' · '}
                      <Text style={{ color: colors.bodyGreen, fontWeight: '500' }}>{entry.action}</Text>
                    </Text>
                    <Text style={styles.listSub} numberOfLines={1}>
                      {entry.targetType}{entry.targetId ? ` · ${entry.targetId}` : ''}
                    </Text>
                  </View>
                  <Text style={styles.when}>{formatWhen(entry.when)}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  hero: {
    backgroundColor: colors.brand,
    paddingHorizontal: 16,
    paddingBottom: 22,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute', top: -50, left: -40,
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(188,233,85,0.10)',
  },
  titleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    marginBottom: 16,
  },
  brand: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.4,
  },
  titleBarActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatarBtn: { borderRadius: 9999, overflow: 'hidden' },
  h1: { color: colors.white, fontSize: 22, fontWeight: '700', letterSpacing: -0.5 },
  heroSub: { color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 6 },
  cardsRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  queueCard: {
    flex: 1, padding: 12, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.10)', borderWidth: 1,
  },
  queueHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  queueIcon: { width: 28, height: 28, borderRadius: 8, backgroundColor: 'rgba(188,233,85,0.16)', alignItems: 'center', justifyContent: 'center' },
  queueVal: { fontSize: 22, fontWeight: '700', color: colors.white, marginTop: 8, letterSpacing: -0.5 },
  queueLabel: { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  body: { padding: 16, gap: 12, paddingTop: 16 },
  list: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, overflow: 'hidden',
  },
  listItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  listItemBorder: { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  listTitle: { fontSize: 13, fontWeight: '700', color: colors.primary },
  listSub: { fontSize: 11, color: colors.bodyGreen, marginTop: 1 },
  when: { fontSize: 10, color: colors.muted, fontWeight: '500' },
  activityIcon: {
    width: 30, height: 30, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
  },
});
