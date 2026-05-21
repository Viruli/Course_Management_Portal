import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import {
  ArrowLeft, Check, Flag, Plus,
  Search, Send, ShieldCheck, Users, X,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { DebugPanel } from '../../components/DebugPanel';
import { listUsers, ApiUser, patchUserRoles, createLeaderUser } from '../../services/userManagement';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBack: () => void;
  onSubmit: () => void;
}

type Mode     = 'promote' | 'create';
type RoleId   = 'g12' | 'leader';

const ROLES: { id: RoleId; label: string; sub: string; Icon: any }[] = [
  { id: 'leader', label: 'Leader',     sub: 'Can run one cell + file its reports.',       Icon: Flag        },
  { id: 'g12',    label: 'G12 Leader', sub: 'Can oversee leaders + create cell groups.', Icon: ShieldCheck },
];

export function G12AddLeaderScreen({ onBack, onSubmit }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [mode,       setMode]       = useState<Mode>('promote');
  const [role,       setRole]       = useState<RoleId>('leader');

  // ── Promote tab ──────────────────────────────────────────────────────────────
  const [q,           setQ]           = useState('');
  const [results,     setResults]     = useState<ApiUser[]>([]);
  const [searching,   setSearching]   = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedId,  setSelectedId]  = useState<string | null>(null);

  // ── Create tab ───────────────────────────────────────────────────────────────
  const [firstName, setFirstName] = useState('');
  const [lastName,  setLastName]  = useState('');
  const [email,     setEmail]     = useState('');
  const [phone,     setPhone]     = useState('');


  // Debounced member search with client-side filter fallback
  useEffect(() => {
    const q2 = q.trim();
    if (!q2) { setResults([]); setSearchError(null); return; }
    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        const result = await listUsers({ q: q2, status: 'approved' });
        const raw = result.data as any;
        const all: ApiUser[] = Array.isArray(raw)
          ? raw
          : (raw?.items ?? raw?.users ?? []);
        // Client-side filter as fallback (backend may not honour q param)
        const qLower = q2.toLowerCase();
        const filtered = all.filter((u) => {
          const name  = `${u.firstName} ${u.lastName}`.toLowerCase();
          const email = (u.email ?? '').toLowerCase();
          return name.includes(qLower) || email.includes(qLower);
        });
        setResults(filtered);
      } catch (err: any) {
        setResults([]);
        if (err?.code === 'FORBIDDEN' || err?.status === 403) {
          setSearchError('Member search requires admin access. Ask an admin to find and promote members.');
        }
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [q]);

  const selectedUser = results.find((r) => r.uid === selectedId) ?? null;

  const [submitting, setSubmitting] = useState(false);
  const [password,   setPassword]   = useState('');

  const canSubmitPromote = !!selectedId;
  const canSubmitCreate  = firstName.trim().length > 0 && email.trim().length > 0 && password.trim().length >= 8;

  const handleSubmit = async () => {
    if (mode === 'promote') {
      if (!selectedId) { toast.error('Select a member to promote.'); return; }
      setSubmitting(true);
      try {
        await patchUserRoles(selectedId, { add: [role] });
        const name = selectedUser ? `${selectedUser.firstName} ${selectedUser.lastName}`.trim() : 'Member';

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
        const newUser = await createLeaderUser({
          firstName: firstName.trim(),
          lastName:  lastName.trim(),
          email:     email.trim(),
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
            <View style={styles.searchWrap}>
              <Search size={16} color={colors.bodyGreen} />
              <TextInput
                value={q}
                onChangeText={(t) => { setQ(t); setSelectedId(null); setSearchError(null); }}
                placeholder="Search members by name or email…"
                placeholderTextColor={colors.muted}
                style={styles.searchInput}
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus
              />
              {searching ? (
                <ActivityIndicator size="small" color={colors.bodyGreen} />
              ) : q.length > 0 ? (
                <Pressable onPress={() => { setQ(''); setResults([]); }} hitSlop={8}>
                  <X size={14} color={colors.bodyGreen} />
                </Pressable>
              ) : null}
            </View>

            {searchError && (
              <View style={{ backgroundColor: colors.warningBg, borderColor: '#F3DAA8', borderWidth: 1, borderRadius: 12, padding: 12 }}>
                <Text style={{ fontSize: 12, color: colors.warning, fontWeight: '600', lineHeight: 17 }}>{searchError}</Text>
              </View>
            )}

            {results.length > 0 && (
              <>
                <Text style={styles.eyebrow}>
                  {results.length} result{results.length === 1 ? '' : 's'}
                </Text>
                <View style={styles.listCard}>
                  {results.map((m, i) => {
                    const name       = `${m.firstName} ${m.lastName}`.trim();
                    const isSelected = selectedId === m.uid;
                    return (
                      <Pressable
                        key={m.uid}
                        onPress={() => setSelectedId(isSelected ? null : m.uid)}
                        style={[
                          styles.listRow,
                          i < results.length - 1 && styles.listRowBorder,
                          isSelected && styles.listRowActive,
                        ]}
                      >
                        <Avatar size={36} name={name} />
                        <View style={styles.grow}>
                          <Text style={styles.title}>{name}</Text>
                          <Text style={styles.muted}>{m.email}</Text>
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

            {q.trim().length > 0 && !searching && results.length === 0 && (
              <Text style={[styles.muted, { textAlign: 'center', marginTop: 12 }]}>
                No members found for "{q.trim()}".
              </Text>
            )}

            {!q.trim() && (
              <Text style={[styles.muted, { textAlign: 'center', marginTop: 12 }]}>
                Search a name or email to find a TCCR member.
              </Text>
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
          <SectionHeader title="Role" />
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

        <DebugPanel tags={['users.list', 'users.patchRoles', 'users.create']} title="Add leader debug" />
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
  segActive:    { backgroundColor: colors.brand, borderColor: colors.brand },
  segText:      { fontSize: 13, fontWeight: '600', color: colors.primary },
  segTextActive:{ color: colors.white },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  searchInput:{ flex: 1, fontSize: 14, color: colors.primary, padding: 0 },

  eyebrow:    { fontSize: 10, fontWeight: '600', color: colors.bodyGreen, letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 4 },
  title:      { fontSize: 13, fontWeight: '700', color: colors.primary },
  muted:      { fontSize: 11, color: colors.bodyGreen },
  grow:       { flex: 1, minWidth: 0 },

  listCard:        { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  listRow:         { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  listRowBorder:   { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  listRowActive:   { backgroundColor: 'rgba(188,233,85,0.12)' },
  tickActive:      { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  input:      { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },

  roleCard:      { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14, padding: 12, marginBottom: 8 },
  roleCardActive:{ borderColor: colors.primary, borderWidth: 2, backgroundColor: 'rgba(188,233,85,0.10)' },
  radio:         { width: 18, height: 18, borderRadius: 9, borderColor: colors.stroke, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioActive:   { borderColor: colors.primary },
  radioDot:      { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  roleIco:       { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  roleIcoActive: { backgroundColor: colors.accent },

  footer: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
