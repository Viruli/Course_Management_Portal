import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import {
  ArrowLeft, Check, Flag, Plus, Search, Send, ShieldCheck, Users, X,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';
import { ApiError } from '../../services/api';
import { listUsers, patchUserRoles, type ApiUser } from '../../services/userManagement';

interface Props {
  onBack: () => void;
}

type TargetRole = 'g12' | 'leader';

const ROLE_OPTIONS: { id: TargetRole; title: string; sub: string; Icon: any }[] = [
  { id: 'g12',    title: 'G12 Leader', sub: 'Can oversee leaders and create cell groups.', Icon: ShieldCheck },
  { id: 'leader', title: 'Leader',     sub: 'Can run one cell and file its reports.',      Icon: Flag        },
];

export function AdminAddLeaderScreen({ onBack }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [mode,       setMode]       = useState<'promote' | 'create'>('promote');
  const [q,          setQ]          = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [role,       setRole]       = useState<TargetRole>('leader');

  // Live member directory — fetched on debounced search.
  const [users,        setUsers]        = useState<ApiUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Create-mode form state
  const [firstName, setFirstName] = useState('');
  const [lastName,  setLastName]  = useState('');
  const [email,     setEmail]     = useState('');
  const [phone,     setPhone]     = useState('');
  const [note,      setNote]      = useState('');

  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState('');

  // Debounced search: kick off `listUsers` 250 ms after the user stops typing.
  // Min 2 chars to avoid hammering the API; clears results when input is short.
  useEffect(() => {
    if (mode !== 'promote') return;
    const term = q.trim();
    if (term.length < 2) {
      setUsers([]);
      setLoadingUsers(false);
      return;
    }
    const handle = setTimeout(() => {
      let cancelled = false;
      setLoadingUsers(true);
      listUsers({ q: term })
        .then((r) => { if (!cancelled) setUsers(r.data.items ?? []); })
        .catch((err) => {
          if (cancelled) return;
          if (err instanceof ApiError && err.code === 'NETWORK_ERROR') {
            toast.error("You're offline. Try again when connected.");
          }
          setUsers([]);
        })
        .finally(() => { if (!cancelled) setLoadingUsers(false); });
      return () => { cancelled = true; };
    }, 250);
    return () => clearTimeout(handle);
  }, [q, mode]);

  const selected = users.find((u) => u.uid === selectedId);
  const selectedName = selected ? `${selected.firstName} ${selected.lastName}`.trim() : '';
  const roleLabel = role === 'g12' ? 'G12 Leader' : 'Leader';

  const handleModeChange = (m: 'promote' | 'create') => {
    setMode(m);
    setError('');
    setSelectedId(null);
    setQ('');
  };

  const validate = (): string | null => {
    if (mode === 'promote') {
      if (!selectedId) return 'Select a member to promote.';
    } else {
      if (!firstName.trim()) return 'First name is required.';
      if (!lastName.trim())  return 'Last name is required.';
      if (!email.trim())     return 'Email is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Enter a valid email address.';
    }
    return null;
  };

  const handleSubmit = async () => {
    const err = validate();
    if (err) { setError(err); return; }

    setSaving(true);
    setError('');

    if (mode === 'promote') {
      // Real wire: PATCH /users/:uid/roles — API Reference v2.3.0 §4.3
      try {
        await patchUserRoles(selected!.uid, { add: [role] });
        toast.success(`${selectedName} promoted to ${roleLabel}.`);
        onBack();
      } catch (e) {
        if (e instanceof ApiError) {
          if (e.code === 'FORBIDDEN') {
            setError('Not allowed to assign that role.');
          } else if (e.code === 'USER_NOT_FOUND') {
            toast.error('User not found.');
            onBack();
            return;
          } else if (e.code === 'NETWORK_ERROR') {
            setError("You're offline. Try again when connected.");
          } else {
            setError(e.message);
          }
        } else {
          setError('Failed to promote member. Try again.');
        }
      } finally {
        setSaving(false);
      }
    } else {
      // "Invite a new member" is out of scope for this spec — placeholder retained.
      await new Promise((r) => setTimeout(r, 400));
      setSaving(false);
      toast.info('Inviting members is coming soon.');
      onBack();
    }
  };

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Add leader"
        subtitle="Admin · leader management"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={
          <Pressable onPress={onBack} hitSlop={8}>
            <Text style={styles.cancelBtn}>Cancel</Text>
          </Pressable>
        }
      />

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Mode switcher */}
        <View style={styles.segments}>
          {(['promote', 'create'] as const).map((m) => {
            const active = mode === m;
            return (
              <Pressable
                key={m}
                onPress={() => handleModeChange(m)}
                style={[styles.seg, active && styles.segActive]}
              >
                {m === 'promote'
                  ? <Users size={13} color={active ? colors.primary : colors.bodyGreen} />
                  : <Plus  size={13} color={active ? colors.primary : colors.bodyGreen} />}
                <Text style={[styles.segText, active && styles.segTextActive]}>
                  {m === 'promote' ? 'Promote member' : 'Add new'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* ── Promote mode ─────────────────────────────────────────────────── */}
        {mode === 'promote' && (
          <>
            <View style={styles.searchWrap}>
              <Search size={16} color={colors.bodyGreen} />
              <TextInput
                value={q}
                onChangeText={(t) => { setQ(t); setError(''); }}
                placeholder="Search by name or email…"
                placeholderTextColor={colors.muted}
                style={styles.searchInput}
                autoCorrect={false}
                autoCapitalize="none"
              />
              {q.length > 0 && (
                <Pressable onPress={() => setQ('')} hitSlop={8}>
                  <X size={14} color={colors.bodyGreen} />
                </Pressable>
              )}
            </View>

            <Text style={styles.eyebrow}>
              {q.trim().length < 2
                ? 'Type at least 2 characters to search'
                : `${users.length} result${users.length !== 1 ? 's' : ''}`}
            </Text>

            <View style={styles.listCard}>
              {loadingUsers ? (
                <View style={styles.emptyRow}>
                  <ActivityIndicator size="small" color={colors.bodyGreen} />
                  <Text style={styles.muted}>Searching members…</Text>
                </View>
              ) : q.trim().length < 2 ? (
                <View style={styles.emptyRow}>
                  <Search size={14} color={colors.bodyGreen} />
                  <Text style={styles.muted}>Start typing a name or email</Text>
                </View>
              ) : users.length === 0 ? (
                <View style={styles.emptyRow}>
                  <Search size={14} color={colors.bodyGreen} />
                  <Text style={styles.muted}>No members match "{q.trim()}"</Text>
                </View>
              ) : (
                users.map((u, i) => {
                  const isSelected = selectedId === u.uid;
                  const fullName = `${u.firstName} ${u.lastName}`.trim() || u.email;
                  return (
                    <Pressable
                      key={u.uid}
                      onPress={() => { setSelectedId(isSelected ? null : u.uid); setError(''); }}
                      style={[
                        styles.listRow,
                        i < users.length - 1 && styles.listRowBorder,
                        isSelected && styles.listRowActive,
                      ]}
                    >
                      <Avatar size={36} name={fullName} />
                      <View style={styles.grow}>
                        <Text style={styles.rowTitle}>{fullName}</Text>
                        <Text style={styles.muted}>{u.email} · {u.role}</Text>
                      </View>
                      {isSelected
                        ? <View style={styles.tick}><Check size={12} color={colors.accent} strokeWidth={3} /></View>
                        : <Plus size={14} color={colors.bodyGreen} />}
                    </Pressable>
                  );
                })
              )}
            </View>
          </>
        )}

        {/* ── Create mode ──────────────────────────────────────────────────── */}
        {mode === 'create' && (
          <>
            <View style={styles.row2}>
              <Field label="First name *">
                <View style={styles.inputWrap}>
                  <TextInput
                    value={firstName}
                    onChangeText={(t) => { setFirstName(t); setError(''); }}
                    placeholder="Maya"
                    placeholderTextColor={colors.muted}
                    style={styles.input}
                    autoCapitalize="words"
                  />
                </View>
              </Field>
              <Field label="Last name *">
                <View style={styles.inputWrap}>
                  <TextInput
                    value={lastName}
                    onChangeText={(t) => { setLastName(t); setError(''); }}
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
                  onChangeText={(t) => { setEmail(t); setError(''); }}
                  placeholder="maya@example.com"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </Field>

            <Field label="Phone (optional)">
              <View style={styles.inputWrap}>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="+94 77 123 4567"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  keyboardType="phone-pad"
                />
              </View>
            </Field>
          </>
        )}

        {/* ── Role picker (shared) ──────────────────────────────────────────── */}
        <View style={styles.sectionHead}>
          <SectionHeader title="Assign role" />
        </View>

        {ROLE_OPTIONS.map((r) => {
          const active = role === r.id;
          return (
            <Pressable
              key={r.id}
              onPress={() => setRole(r.id)}
              style={[styles.roleCard, active && styles.roleCardActive]}
            >
              <View style={[styles.radio, active && styles.radioActive]}>
                {active && <View style={styles.radioDot} />}
              </View>
              <View style={[styles.roleIco, active && styles.roleIcoActive]}>
                <r.Icon size={16} color={colors.primary} />
              </View>
              <View style={styles.grow}>
                <Text style={styles.rowTitle}>{r.title}</Text>
                <Text style={styles.muted}>{r.sub}</Text>
              </View>
            </Pressable>
          );
        })}

        {/* ── Note ─────────────────────────────────────────────────────────── */}
        <Field label="Note (optional)">
          <View style={styles.textareaWrap}>
            <TextInput
              value={note}
              onChangeText={setNote}
              multiline
              numberOfLines={3}
              placeholder="Why are you adding this person?"
              placeholderTextColor={colors.muted}
              style={styles.textarea}
              textAlignVertical="top"
            />
          </View>
        </Field>

        {error ? (
          <View style={styles.errorRow}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={{ flex: 1 }}>
          <Button variant="secondary" full onPress={onBack}>Cancel</Button>
        </View>
        <View style={{ flex: 1 }}>
          <Button
            full
            disabled={saving}
            leftIcon={
              saving
                ? <ActivityIndicator size="small" color={colors.primary} />
                : mode === 'promote'
                  ? <ShieldCheck size={16} color={colors.primary} />
                  : <Send size={16} color={colors.primary} />
            }
            onPress={handleSubmit}
          >
            {saving
              ? (mode === 'promote' ? 'Promoting…' : 'Sending…')
              : (mode === 'promote' ? `Promote to ${roleLabel}` : 'Send invite')}
          </Button>
        </View>
      </View>
    </ScreenContainer>
  );
}

function Field({
  label, hint, children,
}: {
  label?: string; hint?: string; children: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={{ gap: 6, flex: 1 }}>
      {label ? <Text style={{ fontSize: 12, fontWeight: '600', color: colors.bodyGreen }}>{label}</Text> : null}
      {children}
      {hint ? <Text style={{ fontSize: 11, color: colors.muted }}>{hint}</Text> : null}
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:       { padding: 16, paddingBottom: 130, gap: 12 },
  cancelBtn:  { fontSize: 12, fontWeight: '700', color: colors.bodyGreen, paddingHorizontal: 6 },
  sectionHead:{ marginTop: 4 },
  row2:       { flexDirection: 'row', gap: 10 },

  segments: {
    flexDirection: 'row', gap: 4, padding: 4,
    backgroundColor: colors.lightGray, borderRadius: 12,
  },
  seg:         { flex: 1, paddingVertical: 9, paddingHorizontal: 10, borderRadius: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  segActive:   { backgroundColor: colors.surface },
  segText:     { fontSize: 13, fontWeight: '600', color: colors.bodyGreen },
  segTextActive:{ color: colors.primary },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },
  eyebrow:    { fontSize: 10, fontWeight: '600', color: colors.bodyGreen, letterSpacing: 0.6, textTransform: 'uppercase' },

  listCard:      { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  listRow:       { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  listRowBorder: { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  listRowActive: { backgroundColor: 'rgba(188,233,85,0.18)' },
  tick:          { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  emptyRow:      { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', padding: 20 },

  grow:     { flex: 1, minWidth: 0 },
  rowTitle: { fontSize: 13, fontWeight: '700', color: colors.primary },
  muted:    { fontSize: 11, color: colors.bodyGreen },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  input: { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },

  roleCard:      { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14, padding: 12 },
  roleCardActive:{ borderColor: colors.primary, borderWidth: 2, backgroundColor: 'rgba(188,233,85,0.10)' },
  radio:         { width: 18, height: 18, borderRadius: 9, borderColor: colors.stroke, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioActive:   { borderColor: colors.primary },
  radioDot:      { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  roleIco:       { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  roleIcoActive: { backgroundColor: colors.accent },

  textareaWrap: { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 84 },
  textarea:     { fontSize: 14, color: colors.primary, padding: 0 },

  errorRow:  { backgroundColor: colors.errorBg, borderRadius: 10, padding: 12 },
  errorText: { fontSize: 13, color: colors.error, fontWeight: '600' },

  footer: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
