import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, MapPin, ShieldCheck, Users } from 'lucide-react-native';
import { DebugPanel } from '../../components/DebugPanel';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { IconBtn } from '../../components/IconBtn';
import { EmptyState } from '../../components/EmptyState';
import { getCellById, getCellMembers, ApiCellGroup, ApiCellMember } from '../../services/cellGroups';
import { getUserById } from '../../services/userManagement';
import { useProfileStore } from '../../store/profileStore';
import { useMemberCache } from '../../store/memberCacheStore';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  cellId?: string;
  onBack:  () => void;
}

interface MemberInfo {
  name:     string;
  photoUrl: string | null;
}

const CELL_TYPE_COLORS: Record<string, string> = {
  care:     '#4ADE80',
  g12:      '#FCD34D',
  outreach: '#60A5FA',
  children: '#F472B6',
};

export function MemberCellDetailScreen({ cellId, onBack }: Props) {
  const colors     = useColors();
  const styles     = useThemedStyles(createStyles);
  const apiProfile = useProfileStore((s) => s.apiProfile);
  const cacheGet   = useMemberCache((s) => s.get);
  const cachePut   = useMemberCache((s) => s.putMany);

  const [cell,       setCell]       = useState<ApiCellGroup | null>(null);
  const [members,    setMembers]    = useState<ApiCellMember[]>([]);
  const [infoMap,    setInfoMap]    = useState<Record<string, MemberInfo>>({});
  const [loading,    setLoading]    = useState(true);
  const [debugLines, setDebugLines] = useState<string[]>([]);

  useEffect(() => {
    if (!cellId) { setLoading(false); return; }
    let cancelled = false;

    const log = (msg: string) => {
      console.log('[CellDetail]', msg);
      setDebugLines((prev) => [...prev.slice(-30), msg]);
    };

    const load = async () => {
      log(`Loading cellId=${cellId}`);

      // 1. Fetch cell + members list in parallel
      const [cellRes, membersRes] = await Promise.allSettled([
        getCellById(cellId),
        getCellMembers(cellId),
      ]);

      if (cancelled) return;

      let loadedCell: ApiCellGroup | null = null;
      let loadedMembers: ApiCellMember[] = [];

      if (cellRes.status === 'fulfilled') {
        loadedCell = cellRes.value.data;
        setCell(loadedCell);
        log(`Cell OK: leaderUid=${loadedCell.leaderUid} leaderName=${loadedCell.leaderName}`);
      } else {
        const err = (cellRes as any).reason;
        log(`Cell FAIL: ${err?.code} ${err?.message}`);
        if (err instanceof ApiError && err.code === 'CELL_NOT_FOUND') {
          toast.error('Cell not found.'); onBack(); return;
        }
        toast.error('Failed to load cell details.');
      }

      if (membersRes.status === 'fulfilled') {
        loadedMembers = membersRes.value.data.items;
        setMembers(loadedMembers);
        log(`Members (${loadedMembers.length}): ${JSON.stringify(loadedMembers.slice(0, 3))}`);
      } else {
        log(`Members FAIL: ${(membersRes as any).reason?.message}`);
      }

      // 2. Build name map: cache → API → displayName fallback
      const map: Record<string, MemberInfo> = {};

      // Seed from current user profile
      if (apiProfile?.uid) {
        const me = apiProfile;
        map[me.uid] = {
          name:     `${me.firstName} ${me.lastName}`.trim() || me.email,
          photoUrl: me.profilePhotoUrl,
        };
        log(`Self seeded: uid=${me.uid} name=${map[me.uid].name}`);
      }

      // Seed leader name from cell fields
      if (loadedCell?.leaderUid && loadedCell.leaderName) {
        map[loadedCell.leaderUid] = { name: loadedCell.leaderName, photoUrl: null };
        log(`Leader seeded: ${loadedCell.leaderName}`);
      }
      if (loadedCell?.g12LeaderUid && loadedCell.g12LeaderName) {
        map[loadedCell.g12LeaderUid] = { name: loadedCell.g12LeaderName, photoUrl: null };
        log(`G12 seeded: ${loadedCell.g12LeaderName}`);
      }

      // Collect all UIDs that need a name — members + leader (if leaderName missing)
      const uidsToFetch: string[] = [];

      // Add leader UID if leaderName is not embedded
      if (loadedCell?.leaderUid && !loadedCell.leaderName) {
        if (!map[loadedCell.leaderUid]) {
          const cached = cacheGet(loadedCell.leaderUid);
          if (cached) {
            map[loadedCell.leaderUid] = {
              name:     `${cached.firstName} ${cached.lastName}`.trim() || cached.email,
              photoUrl: cached.photoUrl ?? null,
            };
            log(`Leader cache hit: ${map[loadedCell.leaderUid].name}`);
          } else {
            uidsToFetch.push(loadedCell.leaderUid);
          }
        }
      }

      // Seed from memberCacheStore for regular members
      for (const m of loadedMembers) {
        if (!m.uid) { log(`Member with no uid: ${JSON.stringify(m)}`); continue; }
        if (map[m.uid]) continue;
        const cached = cacheGet(m.uid);
        if (cached) {
          map[m.uid] = {
            name:     `${cached.firstName} ${cached.lastName}`.trim() || cached.email,
            photoUrl: cached.photoUrl ?? null,
          };
          log(`Cache hit: ${m.uid} → ${map[m.uid].name}`);
        } else {
          uidsToFetch.push(m.uid);
        }
      }

      log(`Need API fetch for ${uidsToFetch.length} uids`);
      setInfoMap({ ...map });

      // 3. Fetch remaining via GET /users/:uid
      if (uidsToFetch.length > 0) {
        const results = await Promise.allSettled(
          uidsToFetch.map((uid) => getUserById(uid).then((r) => ({ uid, data: r.data })))
        );

        if (cancelled) return;

        const updatedMap = { ...map };

        for (let i = 0; i < results.length; i++) {
          const r   = results[i];
          const uid = uidsToFetch[i];
          if (r.status === 'fulfilled') {
            const { data } = r.value;
            const name = `${data.firstName ?? ''} ${data.lastName ?? ''}`.trim() || data.email;
            updatedMap[uid] = { name, photoUrl: (data as any).profilePhotoUrl ?? null };
            log(`API OK: ${uid} → firstName=${data.firstName} lastName=${data.lastName} → "${name}"`);
            cachePut([{
              uid,
              firstName: data.firstName ?? '',
              lastName:  data.lastName  ?? '',
              email:     data.email,
              phone:     data.phone ?? null,
              photoUrl:  (data as any).profilePhotoUrl ?? null,
              role:      data.role,
            }]);
          } else {
            const err = (r as any).reason;
            log(`API FAIL: ${uid} → ${err?.status} ${err?.code} ${err?.message}`);
          }
        }

        setInfoMap(updatedMap);
      }

      setLoading(false);
    };

    load().catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [cellId]);

  const resolveInfo = (m: ApiCellMember): MemberInfo => {
    if (m.uid && infoMap[m.uid]) return infoMap[m.uid];
    // displayName from backend — use as-is if it looks like a real name (has a space or ≤18 chars)
    const dn = m.displayName;
    if (dn && (dn.includes(' ') || dn.length <= 18)) return { name: dn, photoUrl: null };
    // Last resort: short UID prefix
    return { name: m.uid ? `User ${m.uid.slice(0, 6)}` : 'Member', photoUrl: null };
  };

  const typeColor = CELL_TYPE_COLORS[cell?.type ?? ''] ?? '#9CA3AF';
  const myUid     = apiProfile?.uid;

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title={cell?.name ?? 'Cell'}
        subtitle={cell ? `${cell.type} · ${cell.area}` : ''}
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>

          {/* Cover banner */}
          <View style={[styles.cover, { backgroundColor: typeColor }]}>
            <Text style={styles.coverTitle}>{cell?.name}</Text>
            <Text style={styles.coverSub}>{cell?.type?.toUpperCase()} CELL</Text>
          </View>

          {/* Info tiles */}
          <View style={styles.infoRow}>
            <View style={styles.infoTile}>
              <Users size={16} color={colors.bodyGreen} />
              <Text style={styles.infoVal}>{cell?.memberCount ?? members.length}</Text>
              <Text style={styles.infoLbl}>Members</Text>
            </View>
            <View style={styles.infoTile}>
              <MapPin size={16} color={colors.bodyGreen} />
              <Text style={styles.infoVal} numberOfLines={1}>{cell?.area ?? '—'}</Text>
              <Text style={styles.infoLbl}>Area</Text>
            </View>
          </View>

          {/* Leader card */}
          {cell?.leaderUid && (() => {
            const resolvedLeaderName =
              cell.leaderName ||
              (cell.leaderUid && infoMap[cell.leaderUid]?.name) ||
              'Cell Leader';
            const leaderPhoto = cell.leaderUid ? (infoMap[cell.leaderUid]?.photoUrl ?? undefined) : undefined;
            return (
              <View style={styles.leaderCard}>
                <View style={styles.leaderLeft}>
                  <Avatar size={40} name={resolvedLeaderName} variant="dark" photoUri={leaderPhoto} />
                  <View>
                    <Text style={styles.leaderName}>{resolvedLeaderName}</Text>
                    <Text style={styles.leaderRoleLbl}>Cell Leader</Text>
                  </View>
                </View>
                <View style={styles.leaderBadge}>
                  <ShieldCheck size={12} color={colors.primary} />
                  <Text style={styles.leaderBadgeText}>Leader</Text>
                </View>
              </View>
            );
          })()}

          {/* Debug card */}
          {debugLines.length > 0 && (
            <View style={{ backgroundColor: '#0d1117', borderRadius: 10, padding: 10, gap: 2 }}>
              <Text style={{ color: '#BCE955', fontSize: 10, fontWeight: '700', marginBottom: 4 }}>
                DEBUG — Cell Members
              </Text>
              {debugLines.map((l, i) => (
                <Text key={i} style={{ color: '#adbac7', fontSize: 9, fontFamily: 'monospace' }}>{l}</Text>
              ))}
            </View>
          )}

          {/* Members list */}
          <Text style={styles.sectionLabel}>Members ({members.length})</Text>
          {members.length === 0 ? (
            <EmptyState icon="Users" title="No members yet" body="Members will appear here once they've been added." />
          ) : (
            <View style={styles.card}>
              {members.map((m, i) => {
                const info     = resolveInfo(m);
                const isLeader = !!m.uid && cell?.leaderUid === m.uid;
                const isMe     = !!myUid && !!m.uid && myUid === m.uid;
                return (
                  <View
                    key={m.uid ?? i}
                    style={[styles.row, i < members.length - 1 && styles.rowBorder]}
                  >
                    <Avatar
                      size={42}
                      name={info.name}
                      variant={isLeader ? 'dark' : 'default'}
                      photoUri={info.photoUrl ?? undefined}
                    />
                    <View style={styles.grow}>
                      <Text style={styles.memberName}>
                        {info.name}{isMe ? '  (You)' : ''}
                      </Text>
                      <Text style={styles.memberRoleLbl}>
                        {isLeader ? 'Cell Leader' : 'Member'}
                      </Text>
                    </View>
                    {isLeader && (
                      <View style={styles.badge}>
                        <ShieldCheck size={11} color={colors.primary} />
                        <Text style={styles.badgeText}>Leader</Text>
                      </View>
                    )}
                    {isMe && !isLeader && (
                      <View style={[styles.badge, styles.badgeYou]}>
                        <Text style={styles.badgeYouText}>You</Text>
                      </View>
                    )}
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
  body:  { padding: 16, gap: 14, paddingBottom: 100 },

  cover: {
    height: 110, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', gap: 4,
  },
  coverTitle: { fontSize: 20, fontWeight: '800', color: colors.brand, letterSpacing: -0.3 },
  coverSub:   { fontSize: 11, fontWeight: '700', color: colors.brand, opacity: 0.6, letterSpacing: 1 },

  infoRow: { flexDirection: 'row', gap: 10 },
  infoTile: {
    flex: 1, alignItems: 'center', gap: 4, padding: 14,
    backgroundColor: colors.surface, borderColor: colors.stroke,
    borderWidth: 1, borderRadius: 14,
  },
  infoVal: { fontSize: 16, fontWeight: '700', color: colors.primary },
  infoLbl: { fontSize: 11, color: colors.muted },

  leaderCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.surface, borderColor: colors.stroke,
    borderWidth: 1, borderRadius: 14, padding: 12,
  },
  leaderLeft:      { flexDirection: 'row', alignItems: 'center', gap: 10 },
  leaderName:      { fontSize: 14, fontWeight: '700', color: colors.primary },
  leaderRoleLbl:   { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },
  leaderBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999,
    backgroundColor: 'rgba(188,233,85,0.20)',
  },
  leaderBadgeText: { fontSize: 10, fontWeight: '700', color: colors.primary },

  sectionLabel: { fontSize: 11, fontWeight: '600', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8 },
  card: {
    backgroundColor: colors.surface, borderColor: colors.stroke,
    borderWidth: 1, borderRadius: 16, overflow: 'hidden',
  },
  row:       { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  rowBorder: { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  grow:      { flex: 1 },
  memberName:    { fontSize: 14, fontWeight: '700', color: colors.primary },
  memberRoleLbl: { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },

  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999,
    backgroundColor: 'rgba(188,233,85,0.20)',
  },
  badgeText:    { fontSize: 10, fontWeight: '700', color: colors.primary },
  badgeYou:     { backgroundColor: colors.infoBg },
  badgeYouText: { fontSize: 10, fontWeight: '700', color: colors.info },
});
