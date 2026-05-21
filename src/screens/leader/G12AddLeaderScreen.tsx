import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import {
  ArrowLeft, Check, ChevronDown, Flag, Plus,
  Search, Send, ShieldCheck, Users, X,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { DebugPanel } from '../../components/DebugPanel';
import { listUsers, ApiUser } from '../../services/userManagement';
import { listAllCells, ApiCellGroup } from '../../services/cellGroups';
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
  const [q,          setQ]          = useState('');
  const [results,    setResults]    = useState<ApiUser[]>([]);
  const [searching,  setSearching]  = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // ── Create tab ───────────────────────────────────────────────────────────────
  const [firstName, setFirstName] = useState('');
  const [lastName,  setLastName]  = useState('');
  const [email,     setEmail]     = useState('');
  const [phone,     setPhone]     = useState('');

  // ── Shared — assign to cell ──────────────────────────────────────────────────
  const [cells,      setCells]      = useState<ApiCellGroup[]>([]);
  const [cellsOpen,  setCellsOpen]  = useState(false);
  const [selectedCell, setSelectedCell] = useState<ApiCellGroup | null>(null);
  const [note,       setNote]       = useState('');

  // Load cells on mount
  useEffect(() => {
    const load = async () => {
      try {
        const result = await listAllCells();
        const raw = result.data as any;
        const items: ApiCellGroup[] = Array.isArray(raw)
          ? raw
          : (raw?.items ?? raw?.cells ?? []);
        setCells(items.filter((c) => c.state === 'active'));
      } catch { /* cells list stays empty */ }
    };
    load();
  }, []);

  // Debounced member search
  useEffect(() => {
    const q2 = q.trim();
    if (!q2) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const result = await listUsers({ q: q2, status: 'approved' });
        const raw = result.data as any;
        const items: ApiUser[] = Array.isArray(raw)
          ? raw
          : (raw?.items ?? raw?.users ?? []);
        setResults(items);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [q]);

  const selectedUser = results.find((r) => r.uid === selectedId) ?? null;

  const canSubmitPromote = !!selectedId;
  const canSubmitCreate  = firstName.trim().length > 0 && email.trim().length > 0;

  const handleSubmit = () => {
    if (mode === 'promote' && !canSubmitPromote) {
      toast.error('Select a member to promote.');
      return;
    }
    if (mode === 'create' && !canSubmitCreate) {
      toast.error('First name and email are required.');
      return;
    }
    onSubmit();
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
                onChangeText={(t) => { setQ(t); setSelectedId(null); }}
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

        {/* ── Assign to cell (shared) ──────────────────────────────────────── */}
        <Field label="Assign to cell (optional)" hint="They become this cell's leader.">
          <Pressable
            style={styles.inputWrap}
            onPress={() => setCellsOpen((v) => !v)}
          >
            <Text style={[styles.input, !selectedCell && { color: colors.muted }]}>
              {selectedCell ? selectedCell.name : 'Select a cell…'}
            </Text>
            {selectedCell ? (
              <Pressable onPress={() => setSelectedCell(null)} hitSlop={8}>
                <X size={14} color={colors.bodyGreen} />
              </Pressable>
            ) : (
              <ChevronDown size={16} color={colors.bodyGreen} />
            )}
          </Pressable>
          {cellsOpen && (
            <View style={styles.dropdown}>
              {cells.length === 0 ? (
                <View style={styles.dropdownEmpty}>
                  <Text style={styles.muted}>No active cells found.</Text>
                </View>
              ) : (
                cells.map((c, i) => (
                  <Pressable
                    key={c.id}
                    style={[
                      styles.dropdownItem,
                      i < cells.length - 1 && styles.dropdownItemBorder,
                      selectedCell?.id === c.id && styles.dropdownItemActive,
                    ]}
                    onPress={() => { setSelectedCell(c); setCellsOpen(false); }}
                  >
                    <View style={styles.grow}>
                      <Text style={[styles.dropdownText, selectedCell?.id === c.id && styles.dropdownTextActive]}>
                        {c.name}
                      </Text>
                      <Text style={styles.muted}>{c.type} · {c.area}</Text>
                    </View>
                    {selectedCell?.id === c.id && (
                      <Check size={14} color={colors.primary} strokeWidth={2.5} />
                    )}
                  </Pressable>
                ))
              )}
            </View>
          )}
        </Field>

        {/* ── Note ────────────────────────────────────────────────────────── */}
        <Field label="Note (optional)">
          <View style={styles.textareaWrap}>
            <TextInput
              multiline
              numberOfLines={3}
              value={note}
              onChangeText={setNote}
              placeholder="Why are you adding them?"
              placeholderTextColor={colors.muted}
              style={styles.textarea}
            />
          </View>
        </Field>

        <DebugPanel tags={['users.list', 'cells.listAll']} title="Add leader debug" />
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="secondary" full onPress={onBack}>Cancel</Button>
        <Button
          variant="primary"
          full
          disabled={mode === 'promote' ? !canSubmitPromote : !canSubmitCreate}
          leftIcon={
            mode === 'promote'
              ? <ShieldCheck size={16} color={colors.white} />
              : <Send size={16} color={colors.white} />
          }
          onPress={handleSubmit}
        >
          {mode === 'promote'
            ? `Promote to ${role === 'g12' ? 'G12 Leader' : 'Leader'}`
            : 'Send invite'}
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

  dropdown: {
    marginTop: 4, backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 12, overflow: 'hidden',
  },
  dropdownEmpty:      { padding: 14, alignItems: 'center' },
  dropdownItem:       { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
  dropdownItemBorder: { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  dropdownItemActive: { backgroundColor: colors.lightGray },
  dropdownText:       { fontSize: 13, color: colors.primary, fontWeight: '500' },
  dropdownTextActive: { fontWeight: '700' },

  roleCard:      { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14, padding: 12, marginBottom: 8 },
  roleCardActive:{ borderColor: colors.primary, borderWidth: 2, backgroundColor: 'rgba(188,233,85,0.10)' },
  radio:         { width: 18, height: 18, borderRadius: 9, borderColor: colors.stroke, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioActive:   { borderColor: colors.primary },
  radioDot:      { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  roleIco:       { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  roleIcoActive: { backgroundColor: colors.accent },

  textareaWrap: { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 84 },
  textarea:     { fontSize: 14, color: colors.primary, textAlignVertical: 'top', padding: 0 },

  footer: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
