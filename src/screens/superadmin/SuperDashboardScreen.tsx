import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Bell, ClipboardList, History, Activity,
  Check, Clock, Users as UsersIco,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Avatar } from '../../components/Avatar';
import { IconBtn } from '../../components/IconBtn';
import { Badge } from '../../components/Badge';
import { SectionHeader } from '../../components/SectionHeader';
import { useApprovalsStore } from '../../store/approvalsStore';
import { useNotificationsStore } from '../../store/notificationsStore';
import { useProfileStore } from '../../store/profileStore';
import { listUsers, ApiUser } from '../../services/userManagement';
import { getAuditLog, ApiAuditEntry } from '../../services/auditLog';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onTabChange: (tab: 'dashboard' | 'approvals' | 'users' | 'courses' | 'more' | 'audit' | 'admins') => void;
  onBell: () => void;
  onOpenProfile?: () => void;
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

export function SuperDashboardScreen({ onTabChange, onBell, onOpenProfile }: Props) {
  const colors     = useColors();
  const styles     = useThemedStyles(createStyles);
  const apiProfile = useProfileStore((s) => s.apiProfile);
  const pending    = useApprovalsStore((s) =>
    s.registrations.filter((r) => r.state === 'pending').length +
    s.enrolments.filter((e) => e.state === 'pending').length
  );
  const unread = useNotificationsStore((s) => s.byAudience.admin.filter((n) => !n.read).length);

  const [adminUsers,  setAdminUsers]  = useState<ApiUser[]>([]);
  const [totalUsers,  setTotalUsers]  = useState(0);
  const [recentAudit, setRecentAudit] = useState<ApiAuditEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      listUsers({ role: 'admin', status: 'approved' })
        .then((r) => {
          if (cancelled) return;
          const raw = r.data as any;
          const items: ApiUser[] = Array.isArray(raw) ? raw : (raw?.items ?? raw?.users ?? []);
          setAdminUsers(items);
        })
        .catch(() => {});

      listUsers({})
        .then((r) => {
          if (cancelled) return;
          const raw = r.data as any;
          setTotalUsers((raw as any)?.total ?? (Array.isArray(raw) ? raw.length : 0));
        })
        .catch(() => {});

      getAuditLog({ limit: 3 })
        .then((r) => { if (!cancelled) setRecentAudit(r.data.items ?? []); })
        .catch(() => {});

      return () => { cancelled = true; };
    }, []),
  );

  const displayName = `${apiProfile?.firstName ?? ''} ${apiProfile?.lastName ?? ''}`.trim();

  return (
    <View style={{ flex: 1, backgroundColor: colors.pageBg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        <SafeAreaView edges={['top']} style={styles.hero}>
          <View style={styles.heroGlow} pointerEvents="none" />

          <View style={styles.titleBar}>
            <Text style={styles.brand}>TCCR</Text>
            <View style={styles.titleBarActions}>
              <IconBtn dark badge={unread} onPress={onBell}>
                <Bell size={18} color={colors.white} />
              </IconBtn>
              <Pressable onPress={onOpenProfile} style={styles.avatarBtn}>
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
            Platform <Text style={{ color: colors.accent }}>health</Text>
          </Text>
          <Text style={styles.heroSub}>
            {adminUsers.length > 0
              ? `${adminUsers.length} active admin${adminUsers.length === 1 ? '' : 's'}`
              : 'No admins yet.'}
          </Text>

          <View style={styles.cardsRow}>
            {[
              { Icon: ClipboardList, val: String(pending),      label: 'Approvals queued', onPress: () => onTabChange('approvals') },
              { Icon: UsersIco,      val: String(totalUsers),   label: 'Total users',      onPress: () => onTabChange('users') },
              { Icon: History,       val: String(recentAudit.length > 0 ? '…' : '0'), label: 'Recent events', onPress: () => onTabChange('audit') },
            ].map(s => (
              <Pressable key={s.label} onPress={s.onPress} style={styles.queueCard}>
                <View style={styles.queueIcon}>
                  <s.Icon size={14} color={colors.accent} />
                </View>
                <Text style={styles.queueVal}>{s.val}</Text>
                <Text style={styles.queueLabel}>{s.label}</Text>
              </Pressable>
            ))}
          </View>
        </SafeAreaView>

        <View style={styles.body}>
          <SectionHeader title="Admins" actionLabel="Manage" onAction={() => onTabChange('admins')} />
          <View style={styles.list}>
            {adminUsers.length === 0 ? (
              <View style={styles.listItem}>
                <Text style={styles.listSub}>No admins found.</Text>
              </View>
            ) : adminUsers.slice(0, 3).map((a, i, arr) => (
              <Pressable
                key={a.uid}
                style={[styles.listItem, i < arr.length - 1 && styles.listItemBorder]}
                onPress={() => onTabChange('admins')}
              >
                <Avatar size={36} name={`${a.firstName} ${a.lastName}`.trim()} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.listTitle}>{`${a.firstName} ${a.lastName}`.trim()}</Text>
                  <Text style={styles.listSub}>{a.email}</Text>
                </View>
                <Badge tone="success" icon={<Check size={11} color={colors.successDeep} />}>Active</Badge>
              </Pressable>
            ))}
          </View>

          <SectionHeader title="System events" actionLabel="Open log" onAction={() => onTabChange('audit')} />
          <View style={styles.list}>
            {recentAudit.length === 0 ? (
              <View style={styles.listItem}>
                <Text style={styles.listSub}>No recent events.</Text>
              </View>
            ) : recentAudit.map((entry, i, arr) => (
              <Pressable
                key={entry.id}
                style={[styles.listItem, i < arr.length - 1 && styles.listItemBorder]}
                onPress={() => onTabChange('audit')}
              >
                <View style={[styles.eventIcon, { backgroundColor: colors.infoBg }]}>
                  <Activity size={14} color={colors.info} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.listTitle} numberOfLines={1}>
                    <Text style={{ fontWeight: '700' }}>{entry.actor?.email ?? 'System'}</Text>
                    {' · '}
                    <Text style={{ color: colors.bodyGreen, fontWeight: '500' }}>{entry.action}</Text>
                  </Text>
                  <Text style={styles.listSub} numberOfLines={1}>
                    {entry.targetType}{entry.targetId ? ` · ${entry.targetId}` : ''}
                  </Text>
                </View>
                <Text style={styles.when}>{formatWhen(entry.when)}</Text>
              </Pressable>
            ))}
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
    position: 'absolute', top: -50, right: -40,
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(188,233,85,0.10)',
  },
  titleBar: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingVertical: 4, marginBottom: 16,
  },
  brand: { fontSize: 22, fontWeight: '800', color: colors.white, letterSpacing: -0.4 },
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
  eventIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
