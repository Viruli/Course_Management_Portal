import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArrowLeft, Check, Plus, Search, UserPlus, Users, X } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBack: () => void;
  onDone: () => void;
}

interface AddedMember {
  initials: string;
  name: string;
  email: string;
  cell?: string;
  kind: 'registered' | 'guest';
}

const ALL_MEMBERS = [
  { initials: 'MR', name: 'Maya Rodrigo',    email: 'maya@gmail.com',    cell: 'Not in a cell' },
  { initials: 'MS', name: 'Maritha Silva',   email: 'maritha@gmail.com', cell: 'Care · Moratuwa' },
  { initials: 'MD', name: 'Marvin De Silva', email: 'marvin@gmail.com',  cell: 'Not in a cell' },
];

export function LeaderAddMembersScreen({ onBack, onDone }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const [query, setQuery] = useState('mar');
  const [added, setAdded] = useState<AddedMember[]>([
    { initials: 'AN', name: 'Anjali Nimal', email: 'a.nimal@gmail.com', kind: 'registered' },
  ]);

  const q = query.trim().toLowerCase();
  const matches = useMemo(
    () => q ? ALL_MEMBERS.filter((m) => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)) : [],
    [q],
  );
  const exactMatch = matches.find((m) => m.name.toLowerCase() === q);
  const showFreeType = q && !exactMatch;

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Add members"
        subtitle="Care Cell — Mt Lavinia"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={
          <Pressable onPress={onBack} hitSlop={8}>
            <Text style={styles.cancelTrailing}>Cancel</Text>
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.searchWrap}>
          <Search size={16} color={colors.bodyGreen} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name or email…"
            placeholderTextColor={colors.muted}
            style={styles.searchInput}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} style={styles.clearBtn}>
              <X size={12} color={colors.bodyGreen} strokeWidth={2.5} />
            </Pressable>
          )}
        </View>
        <Text style={styles.muted}>
          Start typing. Pick a registered TCCR member from the list, or save the typed name to add someone who isn't on TCCR yet.
        </Text>

        {q && matches.length > 0 && (
          <>
            <Text style={styles.eyebrow}>
              <Users size={10} color={colors.bodyGreen} /> Registered members · {matches.length} match{matches.length === 1 ? '' : 'es'}
            </Text>
            {matches.map((m) => {
              const isAdded = !!added.find((a) => a.email === m.email);
              return (
                <View key={m.email} style={styles.matchRow}>
                  <Avatar size={36} name={m.name} />
                  <View style={styles.grow}>
                    <Text style={styles.title}>{m.name}</Text>
                    <Text style={styles.muted}>{m.email} · {m.cell}</Text>
                  </View>
                  {isAdded ? (
                    <View style={styles.addedBadge}>
                      <Check size={10} color={colors.successDeep} strokeWidth={3} />
                      <Text style={styles.addedBadgeText}>Added</Text>
                    </View>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Plus size={12} color={colors.primary} />}
                      onPress={() => setAdded([...added, { ...m, kind: 'registered' }])}
                    >
                      Add
                    </Button>
                  )}
                </View>
              );
            })}
          </>
        )}

        {showFreeType && (
          <>
            <Text style={styles.eyebrow}>
              <UserPlus size={10} color={colors.bodyGreen} /> Not on TCCR yet?
            </Text>
            <View style={styles.guestCard}>
              <View style={styles.guestIco}><UserPlus size={16} color={colors.brand} /></View>
              <View style={styles.grow}>
                <Text style={styles.title}>Save "{query.trim()}" as a guest</Text>
                <Text style={styles.muted}>They'll appear in your cell. Invite them to TCCR later.</Text>
              </View>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Check size={12} color={colors.white} strokeWidth={3} />}
                onPress={() => {
                  const name = query.trim();
                  setAdded([...added, {
                    initials: name.slice(0, 2).toUpperCase(),
                    name, email: '—', kind: 'guest',
                  }]);
                  setQuery('');
                }}
              >
                Save
              </Button>
            </View>
          </>
        )}

        {!q && added.length === 0 && (
          <View style={styles.empty}>
            <View style={styles.emptyRing}><Users size={26} color={colors.bodyGreen} /></View>
            <Text style={styles.emptyTitle}>Pick or invite</Text>
            <Text style={styles.emptyBody}>Search a name above. Pick a registered member or save a typed name as a guest.</Text>
          </View>
        )}

        {added.length > 0 && (
          <>
            <View style={styles.sectionHead}>
              <SectionHeader title={`To be added (${added.length})`} />
            </View>
            {added.map((m, i) => (
              <View key={m.email + i} style={[styles.addedRow, m.kind === 'guest' && styles.addedRowGuest]}>
                <Avatar size={28} name={m.name} variant={m.kind === 'guest' ? 'default' : 'lime'} />
                <View style={styles.grow}>
                  <Text style={styles.title}>{m.name}</Text>
                  <Text style={styles.muted}>{m.kind === 'guest' ? 'Guest · not on TCCR yet' : m.email}</Text>
                </View>
                {m.kind === 'guest' && (
                  <View style={styles.guestPill}><Text style={styles.guestPillText}>Guest</Text></View>
                )}
                <Pressable
                  onPress={() => setAdded(added.filter((_, j) => j !== i))}
                  style={styles.xBtn}
                >
                  <X size={13} color={colors.bodyGreen} strokeWidth={2.5} />
                </Pressable>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="secondary" full onPress={onBack}>Cancel</Button>
        <Button
          variant="primary"
          full
          leftIcon={<Check size={16} color={colors.white} />}
          onPress={onDone}
        >
          Add {added.length} member{added.length === 1 ? '' : 's'}
        </Button>
      </View>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:        { padding: 16, paddingBottom: 130, gap: 10 },
  cancelTrailing: { fontSize: 12, fontWeight: '700', color: colors.bodyGreen, paddingHorizontal: 6 },
  sectionHead: { marginTop: 4 },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },
  clearBtn:    { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },

  muted:       { fontSize: 12, color: colors.bodyGreen, lineHeight: 17 },
  eyebrow:     { fontSize: 10, fontWeight: '600', color: colors.bodyGreen, letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 6 },
  title:       { fontSize: 13, fontWeight: '700', color: colors.primary },
  grow:        { flex: 1, minWidth: 0 },

  matchRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, padding: 10,
  },
  addedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.successBg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 9999,
  },
  addedBadgeText: { fontSize: 11, fontWeight: '700', color: colors.successDeep },

  guestCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, borderRadius: 12,
    backgroundColor: 'rgba(188,233,85,0.10)',
    borderColor: 'rgba(188,233,85,0.35)', borderWidth: 1, borderStyle: 'dashed',
  },
  guestIco:    { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },

  empty:       { alignItems: 'center', paddingVertical: 30, gap: 8 },
  emptyRing:   { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  emptyTitle:  { fontSize: 16, fontWeight: '700', color: colors.primary, marginTop: 4 },
  emptyBody:   { fontSize: 13, color: colors.bodyGreen, textAlign: 'center', maxWidth: 260, lineHeight: 18 },

  addedRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10,
  },
  addedRowGuest: { backgroundColor: colors.warningBg, borderColor: '#F3DAA8' },
  guestPill:   { backgroundColor: colors.warningBg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999 },
  guestPillText:{ fontSize: 11, fontWeight: '600', color: colors.warning },
  xBtn:        { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },

  footer: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
