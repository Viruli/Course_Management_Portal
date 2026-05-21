import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, MapPin, ShieldCheck, Users } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { IconBtn } from '../../components/IconBtn';
import { EmptyState } from '../../components/EmptyState';
import { getCellById, getCellMembers, ApiCellGroup, ApiCellMember } from '../../services/cellGroups';
import { listCellReports, getCellReport } from '../../services/cellReports';
import { listUsers } from '../../services/userManagement';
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

  const [cell,       setCell]       = useState<ApiCellGroup | null>(null);
  const [members,    setMembers]    = useState<ApiCellMember[]>([]);
  const [infoMap,    setInfoMap]    = useState<Record<string, MemberInfo>>({});
  const [loading,    setLoading]    = useState(true);
  const [debugLines, setDebugLines] = useState<string[]>([]);

  useEffect(() => {
    if (!cellId) { setLoading(false); return; }
    let cancelled = false;

    const log = (msg: string) => setDebugLines((p) => [...p.slice(-40), msg]);

    const load = async () => {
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
        // Log ALL raw fields so we can see what the backend actually returns
        log(`RAW cell keys: ${Object.keys(loadedCell).join(', ')}`);
        log(`leaderUid=${loadedCell.leaderUid} leaderName=${loadedCell.leaderName}`);
        log(`g12LeaderUid=${loadedCell.g12LeaderUid} g12LeaderName=${loadedCell.g12LeaderName}`);
        // Check for any other name-like fields the backend might use
        const raw = loadedCell as any;
        const nameFields = Object.keys(raw).filter(k => k.toLowerCase().includes('name') || k.toLowerCase().includes('leader'));
        log(`Name/leader fields: ${JSON.stringify(nameFields.reduce((a: any, k) => { a[k] = raw[k]; return a; }, {}))}`);
      } else {
        const err = (cellRes as any).reason;
        if (err instanceof ApiError && err.code === 'CELL_NOT_FOUND') {
          toast.error('Cell not found.'); onBack(); return;
        }
        toast.error('Failed to load cell details.');
      }

      if (membersRes.status === 'fulfilled') {
        loadedMembers = membersRes.value.data.items;
        setMembers(loadedMembers);
      }

      // Build name map from available sources only
      // (GET /users/:uid is 403 for member/student role — not attempted)
      const map: Record<string, MemberInfo> = {};

      // 1. Current signed-in user
      if (apiProfile?.uid) {
        map[apiProfile.uid] = {
          name:     `${apiProfile.firstName} ${apiProfile.lastName}`.trim() || apiProfile.email,
          photoUrl: apiProfile.profilePhotoUrl,
        };
      }

      // 2. Leader / G12 from embedded cell fields (when backend populates them)
      if (loadedCell?.leaderUid && loadedCell.leaderName) {
        map[loadedCell.leaderUid] = { name: loadedCell.leaderName, photoUrl: null };
      }
      if (loadedCell?.g12LeaderUid && loadedCell.g12LeaderName) {
        map[loadedCell.g12LeaderUid] = { name: loadedCell.g12LeaderName, photoUrl: null };
      }

      // 3. memberCacheStore (populated when a leader/admin added this member)
      for (const m of loadedMembers) {
        if (!m.uid || map[m.uid]) continue;
        const cached = cacheGet(m.uid);
        if (cached) {
          map[m.uid] = {
            name:     `${cached.firstName} ${cached.lastName}`.trim() || cached.email,
            photoUrl: cached.photoUrl ?? null,
          };
        }
      }

      // 4. Extract names from cell report attendance records
      // Attendance entries embed { userUid, name } — accessible to cell members
      try {
        const reportsRes = await listCellReports(cellId);
        const raw = reportsRes.data as any;
        const reportItems = Array.isArray(raw) ? raw : (raw?.items ?? []);
        // Fetch last 3 report details in parallel for maximum name coverage
        const recentIds: string[] = reportItems.slice(0, 3).map((r: any) => r.id).filter(Boolean);
        const detailResults = await Promise.allSettled(
          recentIds.map((id: string) => getCellReport(cellId, id))
        );
        for (const dr of detailResults) {
          if (dr.status !== 'fulfilled') continue;
          const attendance = dr.value.data.attendance ?? [];
          for (const entry of attendance) {
            if (entry.userUid && entry.name && !entry.isNew && !map[entry.userUid]) {
              map[entry.userUid] = { name: entry.name, photoUrl: null };
            }
          }
        }
      } catch {
        // Reports not accessible for this role — skip silently
      }

      // 5. Try listUsers search for any still-unknown leader/member UIDs
      // listUsers (GET /users?q=...) may have looser permissions than GET /users/:uid
      const stillUnknown = [loadedCell?.leaderUid, loadedCell?.g12LeaderUid]
        .filter((uid): uid is string => !!uid && !map[uid]);
      if (stillUnknown.length > 0) {
        const searchResults = await Promise.allSettled(
          stillUnknown.map((uid) => listUsers({ q: uid }))
        );
        for (let i = 0; i < searchResults.length; i++) {
          const r   = searchResults[i];
          const uid = stillUnknown[i];
          if (r.status === 'fulfilled') {
            const raw2 = r.value.data as any;
            const items = Array.isArray(raw2) ? raw2 : (raw2?.items ?? raw2?.users ?? []);
            const match = items.find((u: any) => u.uid === uid);
            if (match) {
              const name = `${match.firstName ?? ''} ${match.lastName ?? ''}`.trim() || match.email;
              map[uid] = { name, photoUrl: match.profilePhotoUrl ?? null };
              log(`listUsers hit: ${uid} → ${name}`);
            } else {
              log(`listUsers OK but no match for ${uid} (got ${items.length} results)`);
            }
          } else {
            log(`listUsers FAIL: ${uid} → ${(r as any).reason?.status} ${(r as any).reason?.code}`);
          }
        }
      }

      setInfoMap({ ...map });
      setLoading(false);
    };

    load().catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [cellId]);

  const resolveInfo = (m: ApiCellMember): MemberInfo => {
    if (m.uid && infoMap[m.uid]) return infoMap[m.uid];
    // displayName might be a real name if backend starts populating it
    const dn = m.displayName;
    if (dn && dn.trim() && !isRawUid(dn)) return { name: dn, photoUrl: null };
    // Fallback: use UID initial as avatar seed with generic label
    return { name: m.uid ? `User ${m.uid.slice(0, 6)}` : 'Member', photoUrl: null };
  };

  // Firebase UIDs are 28-char alphanumeric strings with no spaces
  const isRawUid = (s: string) => s.length >= 20 && !/\s/.test(s);

  const typeColor = CELL_TYPE_COLORS[cell?.type ?? ''] ?? '#9CA3AF';
  const myUid     = apiProfile?.uid;

  // Resolved leader name: embedded field → infoMap (from attendance/cache) → fallback
  const leaderName =
    cell?.leaderName ||
    (cell?.leaderUid ? infoMap[cell.leaderUid]?.name : undefined) ||
    'Cell Leader';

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

          {/* Debug card */}
          {debugLines.length > 0 && (
            <View style={{ backgroundColor: '#0d1117', borderRadius: 10, padding: 10, gap: 2 }}>
              <Text style={{ color: '#BCE955', fontSize: 10, fontWeight: '700', marginBottom: 4 }}>DEBUG</Text>
              {debugLines.map((l, i) => (
                <Text key={i} style={{ color: '#adbac7', fontSize: 9, fontFamily: 'monospace' }}>{l}</Text>
              ))}
            </View>
          )}

          {/* Leader card */}
          {cell?.leaderUid && (
            <View style={styles.leaderCard}>
              <View style={styles.leaderLeft}>
                <Avatar
                  size={40}
                  name={leaderName}
                  variant="dark"
                  photoUri={cell?.leaderUid ? (infoMap[cell.leaderUid]?.photoUrl ?? undefined) : undefined}
                />
                <View>
                  <Text style={styles.leaderName}>{leaderName}</Text>
                  <Text style={styles.leaderRoleLbl}>Cell Leader</Text>
                </View>
              </View>
              <View style={styles.leaderBadge}>
                <ShieldCheck size={12} color={colors.primary} />
                <Text style={styles.leaderBadgeText}>Leader</Text>
              </View>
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
                        {isMe
                          ? `${apiProfile?.firstName} ${apiProfile?.lastName}`.trim()
                          : isLeader
                            ? leaderName
                            : info.name}
                        {isMe ? '  (You)' : ''}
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
