import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { ArrowLeft, Check, Plus, Search, Users, X } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { DebugPanel } from '../../components/DebugPanel';
import { listUsers, ApiUser } from '../../services/userManagement';
import { addCellMembers } from '../../services/cellGroups';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import { useMemberCache } from '../../store/memberCacheStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  cellId:   string;   // always required — cell must exist before adding members
  onBack:   () => void;
  onDone:   () => void;
}

interface SelectedMember {
  uid:       string;
  firstName: string;
  lastName:  string;
  email:     string;
  role?:     string;
}

export function LeaderAddMembersScreen({ cellId, onBack, onDone }: Props) {
  const colors    = useColors();
  const styles    = useThemedStyles(createStyles);
  const cacheMany = useMemberCache((s) => s.putMany);

  const [query,       setQuery]       = useState('');
  const [results,     setResults]     = useState<ApiUser[]>([]);
  const [searching,   setSearching]   = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selected,    setSelected]    = useState<SelectedMember[]>([]);
  const [saving,      setSaving]      = useState(false);

  // Debounced search — fires 400 ms after typing stops
  useEffect(() => {
    const q = query.trim();
    if (!q) { setResults([]); setSearchError(null); return; }

    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        const result = await listUsers({ q, status: 'approved' });
        const raw = result.data as any;
        const allItems: ApiUser[] = Array.isArray(raw)
          ? raw
          : (raw?.items ?? raw?.users ?? []);

        // Client-side filter as fallback (backend may not honour `q` param)
        const qLower = q.toLowerCase();
        const items = allItems.filter((u) => {
          const name  = `${u.firstName} ${u.lastName}`.toLowerCase();
          const email = (u.email ?? '').toLowerCase();
          return name.includes(qLower) || email.includes(qLower);
        });

        console.log(`[AddMembers] search "${q}" → ${allItems.length} total, ${items.length} matched`);
        setResults(items);
      } catch (err: any) {
        setResults([]);
        if (err?.code === 'FORBIDDEN' || err?.status === 403) {
          setSearchError('Search is only available for admin accounts. Ask an admin to find and add members, or add them directly from the cell detail screen.');
        } else {
          setSearchError('Search failed. Check your connection and try again.');
        }
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const isSelected = (uid: string) => selected.some((m) => m.uid === uid);

  const addMember = (user: ApiUser) => {
    if (isSelected(user.uid)) return;
    setSelected((prev) => [
      ...prev,
      {
        uid:       user.uid,
        firstName: user.firstName,
        lastName:  user.lastName,
        email:     user.email,
        role:      user.role,
      },
    ]);
  };

  const removeMember = (uid: string) =>
    setSelected((prev) => prev.filter((m) => m.uid !== uid));


  const handleDone = async () => {
    if (selected.length === 0) { onDone(); return; }

    setSaving(true);
    try {
      await addCellMembers(cellId, selected.map((m) => m.uid));

      // Cache member details for display (GET /users/:uid is admin-only)
      cacheMany(selected.map((m) => ({
        uid:       m.uid,
        firstName: m.firstName,
        lastName:  m.lastName,
        email:     m.email,
        phone:     null,
        photoUrl:  null,
        role:      m.role,
      })));

      toast.success(`${selected.length} member${selected.length > 1 ? 's' : ''} added to cell.`);
      onDone();
    } catch (err) {
      if (err instanceof ApiError) toast.error(err.message);
      else toast.error('Failed to add members. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Add members"
        subtitle="Search existing TCCR members"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Search bar */}
        <View style={styles.searchWrap}>
          <Search size={16} color={colors.bodyGreen} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search member by name or email…"
            placeholderTextColor={colors.muted}
            style={styles.searchInput}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
          />
          {searching ? (
            <ActivityIndicator size="small" color={colors.bodyGreen} />
          ) : query.length > 0 ? (
            <Pressable onPress={() => { setQuery(''); setResults([]); }} style={styles.clearBtn}>
              <X size={12} color={colors.bodyGreen} strokeWidth={2.5} />
            </Pressable>
          ) : null}
        </View>

        <Text style={styles.hint}>
          Search registered TCCR members by name or email.
        </Text>

        {/* Permission / network error */}
        {searchError && (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{searchError}</Text>
          </View>
        )}

        {/* Search results */}
        {results.length > 0 && (
          <>
            <Text style={styles.eyebrow}>
              {results.length} result{results.length === 1 ? '' : 's'}
            </Text>
            {results.map((user) => {
              const name    = `${user.firstName} ${user.lastName}`.trim();
              const already = isSelected(user.uid);
              return (
                <View key={user.uid} style={styles.resultRow}>
                  <Avatar size={36} name={name} />
                  <View style={styles.grow}>
                    <Text style={styles.memberName}>{name}</Text>
                    <Text style={styles.muted}>{user.email}</Text>
                  </View>
                  {already ? (
                    <View style={styles.addedBadge}>
                      <Check size={10} color={colors.successDeep} strokeWidth={3} />
                      <Text style={styles.addedBadgeText}>Added</Text>
                    </View>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Plus size={12} color={colors.primary} />}
                      onPress={() => addMember(user)}
                    >
                      Add
                    </Button>
                  )}
                </View>
              );
            })}
          </>
        )}

        {/* No query — empty state */}
        {!query.trim() && selected.length === 0 && (
          <View style={styles.empty}>
            <View style={styles.emptyRing}>
              <Users size={26} color={colors.bodyGreen} />
            </View>
            <Text style={styles.emptyTitle}>Search for members</Text>
            <Text style={styles.emptyBody}>
              Type a name or email above to find a TCCR member to add to this cell.
            </Text>
          </View>
        )}

        {/* Selected list */}
        {selected.length > 0 && (
          <>
            <View style={styles.sectionHead}>
              <SectionHeader title={`Selected (${selected.length})`} />
            </View>
            {selected.map((m) => {
              const fullName = `${m.firstName} ${m.lastName}`.trim();
              return (
                <View key={m.uid} style={styles.selectedRow}>
                  <Avatar size={28} name={fullName} variant="lime" />
                  <View style={styles.grow}>
                    <Text style={styles.memberName}>{fullName}</Text>
                    <Text style={styles.muted}>{m.email}</Text>
                  </View>
                  <Pressable onPress={() => removeMember(m.uid)} style={styles.xBtn}>
                    <X size={13} color={colors.bodyGreen} strokeWidth={2.5} />
                  </Pressable>
                </View>
              );
            })}
          </>
        )}

        <DebugPanel tags={['users.list', 'cells.addMembers']} title="Add members debug" />
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="secondary" style={{ flex: 1 }} onPress={onBack}>
          {selected.length === 0 ? 'Skip' : 'Cancel'}
        </Button>
        <Button
          variant="primary"
          style={{ flex: 1 }}
          leftIcon={<Check size={16} color={colors.white} />}
          disabled={saving || selected.length === 0}
          onPress={handleDone}
        >
          {saving
            ? 'Adding…'
            : selected.length > 0
              ? `Add ${selected.length} member${selected.length > 1 ? 's' : ''}`
              : 'Add members'}
        </Button>
      </View>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:        { padding: 16, paddingBottom: 130, gap: 10 },
  sectionHead: { marginTop: 4 },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },
  clearBtn: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center',
  },

  hint:     { fontSize: 12, color: colors.bodyGreen, lineHeight: 17 },
  eyebrow:  { fontSize: 10, fontWeight: '600', color: colors.bodyGreen, letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 6 },

  errorCard: {
    backgroundColor: colors.warningBg, borderColor: '#F3DAA8', borderWidth: 1,
    borderRadius: 12, padding: 12,
  },
  errorText: { fontSize: 12, color: colors.warning, lineHeight: 17, fontWeight: '600' },

  resultRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, padding: 10,
  },
  memberName: { fontSize: 13, fontWeight: '700', color: colors.primary },
  muted:      { fontSize: 11, color: colors.bodyGreen },
  grow:       { flex: 1, minWidth: 0 },

  addedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.successBg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 9999,
  },
  addedBadgeText: { fontSize: 11, fontWeight: '700', color: colors.successDeep },

  empty:      { alignItems: 'center', paddingVertical: 30, gap: 8 },
  emptyRing:  {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.primary, marginTop: 4 },
  emptyBody:  { fontSize: 13, color: colors.bodyGreen, textAlign: 'center', maxWidth: 260, lineHeight: 18 },

  selectedRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10,
  },
  xBtn: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center',
  },

  footer: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
