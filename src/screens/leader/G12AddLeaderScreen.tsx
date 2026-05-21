import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import {
  ArrowLeft, Check, Flag, Plus,
  Search, Send, ShieldCheck, Users, X,
} from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { DebugPanel } from '../../components/DebugPanel';
import { listAllCells, getCellById } from '../../services/cellGroups';
import { patchUserRoles, createLeaderUser } from '../../services/userManagement';
import { useMemberCache } from '../../store/memberCacheStore';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBack: () => void;
  onSubmit: () => void;
}

type Mode   = 'promote' | 'create';
type RoleId = 'g12' | 'leader';

interface MemberEntry {
  uid:      string;
  name:     string;
  email:    string;
  role?:    string;
  photoUrl?: string | null;
}

const ROLES: { id: RoleId; label: string; sub: string; Icon: any }[] = [
  { id: 'leader', label: 'Leader',     sub: 'Can run one cell + file its reports.',        Icon: Flag        },
  { id: 'g12',    label: 'G12 Leader', sub: 'Can oversee leaders + create cell groups.',  Icon: ShieldCheck },
];

export function G12AddLeaderScreen({ onBack, onSubmit }: Props) {
  const colors    = useColors();
  const styles    = useThemedStyles(createStyles);
  const cacheGet  = useMemberCache((s) => s.get);
  const cacheAll  = useMemberCache((s) => s.cache);

  const [mode,        setMode]        = useState<Mode>('promote');
  const [role,        setRole]        = useState<RoleId>('leader');

  // ── Promote tab ──────────────────────────────────────────────────────────────
  const [q,           setQ]           = useState('');
  const [allMembers,  setAllMembers]  = useState<MemberEntry[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [selectedId,  setSelectedId]  = useState<string | null>(null);

  // ── Create tab ───────────────────────────────────────────────────────────────
  const [firstName, setFirstName] = useState('');
  const [lastName,  setLastName]  = useState('');
  const [email,     setEmail]     = useState('');
  const [password,  setPassword]  = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Load all cell members from G12's cells (avoids admin-only listUsers endpoint)
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      const load = async () => {
        setLoadingMembers(true);
        try {
          const cellsRes = await listAllCells();
          const raw = cellsRes.data as any;
          const cells = Array.isArray(raw) ? raw : (raw?.items ?? raw?.cells ?? []);

          // Collect all unique member UIDs across all cells
          const uidSet = new Set<string>();
          for (const cell of cells) {
            if (cell.state === 'archived') continue;
            try {
              const detail = await getCellById(cell.id);
              const members: any[] = detail.data.members ?? [];
              for (const m of members) {
                const uid = typeof m === 'string' ? m : m?.uid;
                if (uid) uidSet.add(uid);
              }
            } catch { /* skip inaccessible cells */ }
          }

          if (cancelled) return;

          // Resolve names from memberCacheStore; fall back to UID prefix
          const entries: MemberEntry[] = Array.from(uidSet).map((uid) => {
            const cached = cacheGet(uid);
            return {
              uid,
              name:     cached ? `${cached.firstName} ${cached.lastName}`.trim() : `Member ${uid.slice(0, 6)}`,
              email:    cached?.email ?? '',
              role:     cached?.role  ?? '',
              photoUrl: cached?.photoUrl,
            };
          });

          setAllMembers(entries);
        } catch {
          setAllMembers([]);
        } finally {
          if (!cancelled) setLoadingMembers(false);
        }
      };
      load();
      return () => { cancelled = true; };
    }, [cacheAll]),
  );

  // Client-side filter
  const filtered: MemberEntry[] = q.trim()
    ? allMembers.filter((m) => {
        const qL = q.toLowerCase();
        return m.name.toLowerCase().includes(qL) || m.email.toLowerCase().includes(qL);
      })
    : allMembers;

  const selectedUser = allMembers.find((m) => m.uid === selectedId) ?? null;

  const canSubmitPromote = !!selectedId;
  const canSubmitCreate  = firstName.trim().length > 0 && email.trim().length > 0 && password.trim().length >= 8;

  const handleSubmit = async () => {
    if (mode === 'promote') {
      if (!selectedId) { toast.error('Select a member to promote.'); return; }
      setSubmitting(true);
      try {
        await patchUserRoles(selectedId, { add: [role] });
        const name = selectedUser?.name || 'Member';
        toast.success(`${name} promoted to ${role === 'g12' ? 'G12 Leader' : 'Leader'}.`);
        onSubmit();
      } catch (err) {
        if (err instanceof ApiError && err.code === 'FORBIDDEN') {
          toast.error('You do not have permission to assign this role.');
        } else if (err instanceof ApiError) {
          toast.error(err.message);
        } else {
          toast.error('Could not promote member. Please try again.');
        }
      } finally {
        setSubmitting(false);
      }
    } else {
      if (!canSubmitCreate) { toast.error('First name, email and password (8+ chars) are required.'); return; }
      setSubmitting(true);
      try {
        await createLeaderUser({
          firstName:       firstName.trim(),
          lastName:        lastName.trim(),
          email:           email.trim(),
          initialPassword: password.trim(),
          role,
        });
        toast.success(`${role === 'g12' ? 'G12 Leader' : 'Leader'} account created. They can sign in immediately.`);
        onSubmit();
      } catch (err) {
        if (err instanceof ApiError && err.code === 'FORBIDDEN') {
          toast.error('Only admins can create new leader accounts. Use "Promote member" instead.');
        } else if (err instanceof ApiError && err.code === 'EMAIL_EXISTS') {
          toast.error('This email is already registered. Use "Promote member" to assign a role instead.');
        } else if (err instanceof ApiError) {
          toast.error(err.message);
        } else {
          toast.error('Could not create account. Please try again.');
        }
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Add a leader"
        subtitle="G12 oversight"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>

        {/* Mode toggle */}
        <View style={styles.segments}>
          {(['promote', 'create'] as Mode[]).map((m) => {
            const active = mode === m;
            return (
              <Pressable
                key={m}
                onPress={() => { setMode(m); setSelectedId(null); }}
                style={[styles.seg, active && styles.segActive]}
              >
                {m === 'promote'
                  ? <Users size={13} color={active ? colors.white : colors.primary} />
                  : <Plus  size={13} color={active ? colors.white : colors.primary} />}
                <Text style={[styles.segText, active && styles.segTextActive]}>
                  {m === 'promote' ? 'Promote member' : 'Create new'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* ── Promote tab ─────────────────────────────────────────────────── */}
        {mode === 'promote' && (
          <>
            {/* Search / filter */}
            <View style={styles.searchWrap}>
              <Search size={16} color={colors.bodyGreen} />
              <TextInput
                value={q}
                onChangeText={(t) => { setQ(t); setSelectedId(null); }}
                placeholder="Filter members by name or email…"
                placeholderTextColor={colors.muted}
                style={styles.searchInput}
                autoCapitalize="none"
                autoCorrect={false}
              />
              {q.length > 0 && (
                <Pressable onPress={() => { setQ(''); }} hitSlop={8}>
                  <X size={14} color={colors.bodyGreen} />
                </Pressable>
              )}
            </View>

            {loadingMembers ? (
              <View style={{ alignItems: 'center', paddingVertical: 24 }}>
                <ActivityIndicator color={colors.bodyGreen} />
                <Text style={[styles.muted, { marginTop: 8 }]}>Loading cell members…</Text>
              </View>
            ) : filtered.length === 0 ? (
              <Text style={[styles.muted, { textAlign: 'center', marginTop: 12 }]}>
                {allMembers.length === 0
                  ? 'No cell members found. Add members to your cells first.'
                  : `No members match "${q.trim()}".`}
              </Text>
            ) : (
              <>
                <Text style={styles.eyebrow}>
                  {filtered.length} member{filtered.length !== 1 ? 's' : ''}
                </Text>
                <View style={styles.listCard}>
                  {filtered.map((m, i) => {
                    const isSelected = selectedId === m.uid;
                    return (
                      <Pressable
                        key={m.uid}
                        onPress={() => setSelectedId(isSelected ? null : m.uid)}
                        style={[
                          styles.listRow,
                          i < filtered.length - 1 && styles.listRowBorder,
                          isSelected && styles.listRowActive,
                        ]}
                      >
                        <Avatar size={36} name={m.name} photoUri={m.photoUrl ?? undefined} />
                        <View style={styles.grow}>
                          <Text style={styles.title}>{m.name}</Text>
                          {m.email ? <Text style={styles.muted}>{m.email}</Text> : null}
                          {m.role ? <Text style={styles.roleChip}>{m.role}</Text> : null}
                        </View>
                        {isSelected ? (
                          <View style={styles.tickActive}>
                            <Check size={12} color={colors.accent} strokeWidth={3} />
                          </View>
                        ) : (
                          <Plus size={14} color={colors.bodyGreen} />
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}
          </>
        )}

        {/* ── Create tab ──────────────────────────────────────────────────── */}
        {mode === 'create' && (
          <>
            <View style={styles.row2}>
              <Field label="First name *">
                <View style={styles.inputWrap}>
                  <TextInput
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="Maya"
                    placeholderTextColor={colors.muted}
                    style={styles.input}
                    autoCapitalize="words"
                  />
                </View>
              </Field>
              <Field label="Last name">
                <View style={styles.inputWrap}>
                  <TextInput
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="Rodrigo"
                    placeholderTextColor={colors.muted}
                    style={styles.input}
                    autoCapitalize="words"
                  />
                </View>
              </Field>
            </View>
            <Field label="Email *" hint="An invite will be sent to this address.">
              <View style={styles.inputWrap}>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="maya@example.com"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </Field>
            <Field label="Initial password *" hint="Min. 8 characters. They can change it after signing in.">
              <View style={styles.inputWrap}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Min. 8 characters"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  secureTextEntry
                />
              </View>
            </Field>
          </>
        )}

        {/* ── Role selection (shared) ──────────────────────────────────────── */}
        <View style={styles.sectionHead}>
          <SectionHeader title="Promote to role" />
        </View>
        {ROLES.map(({ id, label, sub, Icon }) => {
          const active = role === id;
          return (
            <Pressable
              key={id}
              onPress={() => setRole(id)}
              style={[styles.roleCard, active && styles.roleCardActive]}
            >
              <View style={[styles.radio, active && styles.radioActive]}>
                {active && <View style={styles.radioDot} />}
              </View>
              <View style={[styles.roleIco, active && styles.roleIcoActive]}>
                <Icon size={16} color={colors.primary} />
              </View>
              <View style={styles.grow}>
                <Text style={styles.title}>{label}</Text>
                <Text style={styles.muted}>{sub}</Text>
              </View>
            </Pressable>
          );
        })}

        <DebugPanel tags={['cells.listAll', 'cells.getById', 'users.patchRoles', 'users.create']} title="Add leader debug" />
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="secondary" style={{ flex: 1 }} onPress={onBack}>Cancel</Button>
        <Button
          variant="primary"
          style={{ flex: 1 }}
          disabled={submitting || (mode === 'promote' ? !canSubmitPromote : !canSubmitCreate)}
          leftIcon={
            mode === 'promote'
              ? <ShieldCheck size={16} color={colors.white} />
              : <Send size={16} color={colors.white} />
          }
          onPress={handleSubmit}
        >
          {submitting
            ? (mode === 'promote' ? 'Promoting…' : 'Creating…')
            : mode === 'promote'
              ? `Promote to ${role === 'g12' ? 'G12 Leader' : 'Leader'}`
              : 'Create account'}
        </Button>
      </View>
    </ScreenContainer>
  );
}

function Field({ label, hint, children }: { label?: string; hint?: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={{ gap: 6, marginBottom: 14, flex: 1 }}>
      {label ? <Text style={{ fontSize: 12, fontWeight: '600', color: colors.bodyGreen }}>{label}</Text> : null}
      {children}
      {hint ? <Text style={{ fontSize: 11, color: colors.muted }}>{hint}</Text> : null}
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:        { padding: 16, paddingBottom: 130, gap: 10 },
  sectionHead: { marginTop: 6, marginBottom: 4 },
  row2:        { flexDirection: 'row', gap: 10 },

  segments: { flexDirection: 'row', gap: 8 },
  seg: {
    flex: 1, paddingVertical: 10, paddingHorizontal: 10, borderRadius: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderWidth: 1.5, borderColor: colors.primary, backgroundColor: colors.surface,
  },
  segActive:     { backgroundColor: colors.brand, borderColor: colors.brand },
  segText:       { fontSize: 13, fontWeight: '600', color: colors.primary },
  segTextActive: { color: colors.white },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },

  eyebrow:  { fontSize: 10, fontWeight: '600', color: colors.bodyGreen, letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 4 },
  title:    { fontSize: 13, fontWeight: '700', color: colors.primary },
  muted:    { fontSize: 11, color: colors.bodyGreen },
  roleChip: { fontSize: 10, color: colors.muted, marginTop: 2, textTransform: 'capitalize' },
  grow:     { flex: 1, minWidth: 0 },

  listCard:      { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  listRow:       { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  listRowBorder: { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  listRowActive: { backgroundColor: 'rgba(188,233,85,0.12)' },
  tickActive:    { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  input: { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },

  roleCard:       { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14, padding: 12, marginBottom: 8 },
  roleCardActive: { borderColor: colors.primary, borderWidth: 2, backgroundColor: 'rgba(188,233,85,0.10)' },
  radio:          { width: 18, height: 18, borderRadius: 9, borderColor: colors.stroke, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioActive:    { borderColor: colors.primary },
  radioDot:       { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  roleIco:        { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  roleIcoActive:  { backgroundColor: colors.accent },

  footer: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
