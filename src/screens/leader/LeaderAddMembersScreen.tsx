import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { ArrowLeft, Check, Plus, Search, UserPlus, Users, X } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { listUsers, ApiUser } from '../../services/userManagement';
import { addCellMembers } from '../../services/cellGroups';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import { DebugPanel } from '../../components/DebugPanel';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  cellId?: string;   // provided when adding to an existing cell; absent during cell creation
  onBack: () => void;
  onDone: () => void;
}

interface AddedMember {
  uid?:  string;
  name:  string;
  email: string;
  kind:  'registered' | 'guest';
}

export function LeaderAddMembersScreen({ cellId, onBack, onDone }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [query,     setQuery]     = useState('');
  const [results,   setResults]   = useState<ApiUser[]>([]);
  const [searching,   setSearching]   = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [added,       setAdded]       = useState<AddedMember[]>([]);
  const [saving,      setSaving]      = useState(false);

  // Debounced search — fires 400 ms after the user stops typing
  useEffect(() => {
    const q = query.trim();
    if (!q) { setResults([]); setSearchError(null); return; }

    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        const result = await listUsers({ q, status: 'approved' });
        const raw = result.data as any;
        const items: ApiUser[] = Array.isArray(raw)
          ? raw
          : (raw?.items ?? raw?.users ?? []);
        setResults(items);
      } catch (err: any) {
        setResults([]);
        if (err?.code === 'FORBIDDEN' || err?.status === 403) {
          setSearchError('Member search is not available for your role. Add unregistered members as guests using the option below, or ask an admin to add registered members.');
        }
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const q = query.trim();

  // Always show guest card when there is a query — registered search may not be available
  const exactMatch = results.find(
    (r) => `${r.firstName} ${r.lastName}`.toLowerCase() === q.toLowerCase(),
  );
  const showGuestCard = q.length > 0 && !exactMatch && !searching;

  const isAdded = (uid?: string, name?: string) =>
    added.some((a) => (uid && a.uid === uid) || (!uid && a.name === name));

  const addRegistered = (user: ApiUser) => {
    if (isAdded(user.uid)) return;
    setAdded((prev) => [
      ...prev,
      {
        uid:   user.uid,
        name:  `${user.firstName} ${user.lastName}`.trim(),
        email: user.email,
        kind:  'registered',
      },
    ]);
  };

  const addGuest = () => {
    const name = q;
    if (!name || isAdded(undefined, name)) return;
    setAdded((prev) => [...prev, { name, email: '—', kind: 'guest' }]);
    setQuery('');
  };

  const remove = (index: number) =>
    setAdded((prev) => prev.filter((_, i) => i !== index));

  const handleDone = async () => {
    if (added.length === 0) { onDone(); return; }

    const registeredUids = added
      .filter((m) => m.kind === 'registered' && m.uid)
      .map((m) => m.uid!);

    if (cellId && registeredUids.length > 0) {
      setSaving(true);
      try {
        await addCellMembers(cellId, registeredUids);
      } catch (err) {
        if (err instanceof ApiError) toast.error(err.message);
        else toast.error('Failed to add some members. Please try again.');
        setSaving(false);
        return;
      }
      setSaving(false);
    }

    const guestCount = added.filter((m) => m.kind === 'guest').length;
    if (guestCount > 0) {
      toast.info(`${guestCount} guest${guestCount > 1 ? 's' : ''} noted — invite them to join TCCR.`);
    }

    onDone();
  };

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Add members"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Search bar */}
        <View style={styles.searchWrap}>
          <Search size={16} color={colors.bodyGreen} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name or email…"
            placeholderTextColor={colors.muted}
            style={styles.searchInput}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searching ? (
            <ActivityIndicator size="small" color={colors.bodyGreen} />
          ) : query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} style={styles.clearBtn}>
              <X size={12} color={colors.bodyGreen} strokeWidth={2.5} />
            </Pressable>
          ) : null}
        </View>
        <Text style={styles.hint}>
          Search a TCCR member by name or email. If they're not registered yet, save their name as a guest.
        </Text>

        {/* Permission error */}
        {searchError && (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{searchError}</Text>
          </View>
        )}

        {/* Registered results */}
        {results.length > 0 && (
          <>
            <Text style={styles.eyebrow}>
              TCCR members · {results.length} match{results.length === 1 ? '' : 'es'}
            </Text>
            {results.map((user) => {
              const name      = `${user.firstName} ${user.lastName}`.trim();
              const alreadyIn = isAdded(user.uid);
              return (
                <View key={user.uid} style={styles.resultRow}>
                  <Avatar size={36} name={name} />
                  <View style={styles.grow}>
                    <Text style={styles.title}>{name}</Text>
                    <Text style={styles.muted}>{user.email}</Text>
                  </View>
                  {alreadyIn ? (
                    <View style={styles.addedBadge}>
                      <Check size={10} color={colors.successDeep} strokeWidth={3} />
                      <Text style={styles.addedBadgeText}>Added</Text>
                    </View>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Plus size={12} color={colors.primary} />}
                      onPress={() => addRegistered(user)}
                    >
                      Add
                    </Button>
                  )}
                </View>
              );
            })}
          </>
        )}

        {/* Guest card */}
        {showGuestCard && (
          <>
            <Text style={styles.eyebrow}>Not on TCCR yet?</Text>
            <View style={styles.guestCard}>
              <View style={styles.guestIco}>
                <UserPlus size={16} color={colors.brand} />
              </View>
              <View style={styles.grow}>
                <Text style={styles.title}>Add "{q}" as guest</Text>
                <Text style={styles.muted}>They'll appear in your cell. Invite them to join TCCR later.</Text>
              </View>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus size={12} color={colors.white} />}
                onPress={addGuest}
              >
                Save
              </Button>
            </View>
          </>
        )}

        {/* Empty state */}
        {!q && added.length === 0 && (
          <View style={styles.empty}>
            <View style={styles.emptyRing}>
              <Users size={26} color={colors.bodyGreen} />
            </View>
            <Text style={styles.emptyTitle}>Pick or invite</Text>
            <Text style={styles.emptyBody}>
              Search a name above, pick a registered member, or save a typed name as a guest.
            </Text>
          </View>
        )}

        {/* Added list */}
        {added.length > 0 && (
          <>
            <View style={styles.sectionHead}>
              <SectionHeader title={`To be added (${added.length})`} />
            </View>
            {added.map((m, i) => (
              <View
                key={`${m.uid ?? m.name}-${i}`}
                style={[styles.addedRow, m.kind === 'guest' && styles.addedRowGuest]}
              >
                <Avatar size={28} name={m.name} variant={m.kind === 'guest' ? 'default' : 'lime'} />
                <View style={styles.grow}>
                  <Text style={styles.title}>{m.name}</Text>
                  <Text style={styles.muted}>
                    {m.kind === 'guest' ? 'Guest · not on TCCR yet' : m.email}
                  </Text>
                </View>
                {m.kind === 'guest' && (
                  <View style={styles.guestPill}>
                    <Text style={styles.guestPillText}>Guest</Text>
                  </View>
                )}
                <Pressable onPress={() => remove(i)} style={styles.xBtn}>
                  <X size={13} color={colors.bodyGreen} strokeWidth={2.5} />
                </Pressable>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      <DebugPanel tags={['users.list', 'cells.addMembers']} title="Add members debug" />

      <View style={styles.footer}>
        <Button variant="secondary" style={{ flex: 1 }} onPress={onBack}>Cancel</Button>
        <Button
          variant="primary"
          style={{ flex: 1 }}
          leftIcon={<Check size={16} color={colors.white} />}
          disabled={saving || added.length === 0}
          onPress={handleDone}
        >
          {saving
            ? 'Adding…'
            : added.length > 0
              ? `Add ${added.length} member${added.length > 1 ? 's' : ''}`
              : 'Done'}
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
  clearBtn:    {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center',
  },

  hint:    { fontSize: 12, color: colors.bodyGreen, lineHeight: 17 },
  errorCard: {
    backgroundColor: colors.warningBg,
    borderColor: '#F3DAA8', borderWidth: 1,
    borderRadius: 12, padding: 12,
  },
  errorText: { fontSize: 12, color: colors.warning, lineHeight: 17, fontWeight: '600' },
  eyebrow: {
    fontSize: 10, fontWeight: '600', color: colors.bodyGreen,
    letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 6,
  },
  title:   { fontSize: 13, fontWeight: '700', color: colors.primary },
  muted:   { fontSize: 11, color: colors.bodyGreen },
  grow:    { flex: 1, minWidth: 0 },

  resultRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, padding: 10,
  },
  addedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.successBg,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 9999,
  },
  addedBadgeText: { fontSize: 11, fontWeight: '700', color: colors.successDeep },

  guestCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, borderRadius: 12,
    backgroundColor: 'rgba(188,233,85,0.10)',
    borderColor: 'rgba(188,233,85,0.35)', borderWidth: 1, borderStyle: 'dashed',
  },
  guestIco: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },

  empty:      { alignItems: 'center', paddingVertical: 30, gap: 8 },
  emptyRing:  {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.primary, marginTop: 4 },
  emptyBody:  {
    fontSize: 13, color: colors.bodyGreen,
    textAlign: 'center', maxWidth: 260, lineHeight: 18,
  },

  addedRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10,
  },
  addedRowGuest: { backgroundColor: colors.warningBg, borderColor: '#F3DAA8' },
  guestPill:     {
    backgroundColor: colors.warningBg,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999,
  },
  guestPillText: { fontSize: 11, fontWeight: '600', color: colors.warning },
  xBtn:          {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center',
  },

  footer: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
