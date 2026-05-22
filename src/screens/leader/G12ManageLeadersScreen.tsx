import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator, FlatList, Modal, Pressable,
  StyleSheet, Text, View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ArrowLeft, Flag, MoreVertical, ShieldCheck, UserMinus, UserPlus } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { DebugPanel } from '../../components/DebugPanel';
import { listUsers, patchUserRoles, ApiUser } from '../../services/userManagement';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBack:       () => void;
  onAddLeader:  () => void;
}

export function G12ManageLeadersScreen({ onBack, onAddLeader }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [leaders,  setLeaders]  = useState<ApiUser[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [target,    setTarget]    = useState<ApiUser | null>(null);
  const [demoting,  setDemoting]  = useState(false);

  const loadLeaders = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      // Backend may not honour role= filter; fall back to client-side filter.
      const result = await listUsers({ role: 'leader', status: 'approved' });
      const raw    = result.data as any;
      const all: ApiUser[] = Array.isArray(raw)
        ? raw
        : (raw?.items ?? raw?.users ?? []);
      setLeaders(all.filter((u) => u.role === 'leader'));
    } catch (err) {
      if (err instanceof ApiError && (err.code === 'FORBIDDEN' || err.status === 403)) {
        setLoadError('Listing users requires admin access. Ask an admin to manage leader roles.');
      } else if (err instanceof ApiError) {
        setLoadError(err.message);
      } else {
        setLoadError('Could not load leaders. Please try again.');
      }
      setLeaders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { loadLeaders(); }, [loadLeaders]));

  const confirmDemote = async () => {
    if (!target) return;
    setDemoting(true);
    try {
      await patchUserRoles(target.uid, { remove: ['leader'] });
      const name = `${target.firstName} ${target.lastName}`.trim() || 'Leader';
      toast.success(`${name} demoted to member.`);
      setLeaders((prev) => prev.filter((u) => u.uid !== target.uid));
      setTarget(null);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'FORBIDDEN') {
        toast.error('You do not have permission to demote this leader.');
      } else if (err instanceof ApiError && err.code === 'USER_NOT_FOUND') {
        toast.error('User not found. Refreshing list.');
        setTarget(null);
        loadLeaders();
      } else if (err instanceof ApiError) {
        toast.error(err.message);
      } else {
        toast.error('Could not demote leader. Please try again.');
      }
    } finally {
      setDemoting(false);
    }
  };

  const renderItem = ({ item }: { item: ApiUser }) => {
    const name = `${item.firstName} ${item.lastName}`.trim() || 'Leader';
    return (
      <View style={styles.row}>
        <Avatar size={40} name={name} />
        <View style={styles.grow}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.email}>{item.email}</Text>
          <View style={{ marginTop: 4 }}>
            <Badge tone="success" icon={<Flag size={10} color={colors.successDeep} />}>Leader</Badge>
          </View>
        </View>
        <IconBtn onPress={() => setTarget(item)}>
          <MoreVertical size={18} color={colors.bodyGreen} />
        </IconBtn>
      </View>
    );
  };

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Manage leaders"
        subtitle="G12 oversight"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <View style={styles.body}>
        <Pressable style={styles.addCta} onPress={onAddLeader}>
          <View style={styles.addIco}><UserPlus size={18} color={colors.brand} /></View>
          <View style={styles.grow}>
            <Text style={styles.addTitle}>Add a leader / G12</Text>
            <Text style={styles.addSub}>Promote a member or create a new account</Text>
          </View>
        </Pressable>

        <View style={styles.sectionHead}>
          <SectionHeader title={`Current leaders${leaders.length > 0 ? ` (${leaders.length})` : ''}`} />
        </View>

        {loading && (
          <View style={styles.center}>
            <ActivityIndicator size="small" color={colors.bodyGreen} />
          </View>
        )}

        {!loading && loadError && (
          <View style={styles.warn}>
            <Text style={styles.warnText}>{loadError}</Text>
          </View>
        )}

        {!loading && !loadError && leaders.length === 0 && (
          <EmptyState
            icon="Users"
            title="No current leaders"
            body="Promote a member to leader using the button above."
          />
        )}

        {!loading && !loadError && leaders.length > 0 && (
          <FlatList
            data={leaders}
            keyExtractor={(u) => u.uid}
            renderItem={renderItem}
            ItemSeparatorComponent={() => <View style={styles.sep} />}
            contentContainerStyle={{ paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
          />
        )}

        <DebugPanel tags={['users.list', 'users.patchRoles']} title="Manage leaders debug" />
      </View>

      {/* Demote confirmation modal */}
      <Modal
        visible={!!target}
        transparent
        animationType="fade"
        onRequestClose={() => !demoting && setTarget(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => !demoting && setTarget(null)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.sheetIco}>
              <UserMinus size={22} color={colors.errorDeep} />
            </View>
            <Text style={styles.sheetTitle}>
              Demote {target ? `${target.firstName} ${target.lastName}`.trim() : 'this leader'}?
            </Text>
            <Text style={styles.sheetBody}>
              This removes the Leader role and reverts the account to a regular member.
              Any cells they currently run will need to be reassigned.
            </Text>

            <View style={styles.sheetBtns}>
              <Button variant="secondary" style={{ flex: 1 }} onPress={() => setTarget(null)} disabled={demoting}>
                Cancel
              </Button>
              <Pressable
                style={[styles.dangerBtn, demoting && { opacity: 0.6 }]}
                onPress={confirmDemote}
                disabled={demoting}
              >
                {!demoting && <UserMinus size={16} color={colors.white} />}
                <Text style={styles.dangerBtnText}>
                  {demoting ? 'Demoting…' : 'Demote to member'}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:        { flex: 1, padding: 16, gap: 12 },
  sectionHead: { marginTop: 4 },
  grow:        { flex: 1, minWidth: 0 },
  center:      { paddingVertical: 32, alignItems: 'center' },

  addCta: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, padding: 14,
  },
  addIco: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  addTitle: { fontSize: 14, fontWeight: '700', color: colors.primary },
  addSub:   { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },

  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, padding: 12,
  },
  sep:   { height: 8 },
  name:  { fontSize: 14, fontWeight: '700', color: colors.primary },
  email: { fontSize: 12, color: colors.bodyGreen, marginTop: 1 },

  warn: {
    backgroundColor: colors.warningBg, borderColor: '#F3DAA8', borderWidth: 1,
    borderRadius: 12, padding: 12,
  },
  warnText: { fontSize: 12, color: colors.warning, fontWeight: '600', lineHeight: 17 },

  backdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24,
  },
  sheet: {
    backgroundColor: colors.surface, borderRadius: 20, padding: 22, gap: 10,
  },
  sheetIco: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: colors.errorBg,
    alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start',
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: colors.primary, marginTop: 4 },
  sheetBody:  { fontSize: 13, color: colors.bodyGreen, lineHeight: 19 },
  sheetBtns:  { flexDirection: 'row', gap: 10, marginTop: 8 },
  dangerBtn: {
    flex: 1, height: 44, borderRadius: 9999,
    backgroundColor: colors.error,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  dangerBtnText: { color: colors.white, fontSize: 14, fontWeight: '700' },
});
