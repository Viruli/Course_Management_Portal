import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Flag,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react-native';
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
  onSubmit: () => void;
}

const DIRECTORY = [
  { id: 'as', initials: 'AS', name: 'Anjali Silva',      email: 'anjali@gmail.com',    cell: 'Care · Mt Lavinia' },
  { id: 'ab', initials: 'AB', name: 'Anjali B.',          email: 'anjali.b@gmail.com',  cell: 'Outreach · Ratmalana N.' },
  { id: 'an', initials: 'AN', name: 'Anjali Nimal',       email: 'a.nimal@gmail.com',   cell: '—' },
  { id: 'mr', initials: 'MR', name: 'Maya Rodrigo',       email: 'maya@gmail.com',      cell: 'Care · Mt Lavinia' },
  { id: 'pd', initials: 'PD', name: 'Pradeep De Silva',   email: 'pradeep@gmail.com',   cell: 'G12 Youth · Dehiwala' },
  { id: 'kb', initials: 'KB', name: 'Kavindi B.',          email: 'kavindi@gmail.com',   cell: '—' },
  { id: 'rp', initials: 'RP', name: 'Ruwan Perera',        email: 'ruwan@gmail.com',     cell: 'Care · Mt Lavinia' },
];

export function G12AddLeaderScreen({ onBack, onSubmit }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const [mode, setMode] = useState<'promote' | 'create'>('promote');
  const [q, setQ] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [role, setRole] = useState<'G12 Leader' | 'Leader'>('Leader');

  const matches = useMemo(() =>
    q.trim()
      ? DIRECTORY.filter((d) => d.name.toLowerCase().includes(q.toLowerCase()) || d.email.toLowerCase().includes(q.toLowerCase()))
      : DIRECTORY,
    [q],
  );

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Add a leader"
        subtitle="G12 oversight"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={
          <Pressable onPress={onBack} hitSlop={8}>
            <Text style={styles.cancelTrailing}>Cancel</Text>
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.segments}>
          {(['promote', 'create'] as const).map((m) => {
            const active = mode === m;
            return (
              <Pressable
                key={m}
                onPress={() => setMode(m)}
                style={[styles.seg, active && styles.segActive]}
              >
                {m === 'promote'
                  ? <Users size={13} color={active ? colors.primary : colors.bodyGreen} />
                  : <Plus  size={13} color={active ? colors.primary : colors.bodyGreen} />}
                <Text style={[styles.segText, active && styles.segTextActive]}>
                  {m === 'promote' ? 'Promote member' : 'Create new'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {mode === 'promote' && (
          <>
            <View style={styles.searchWrap}>
              <Search size={16} color={colors.bodyGreen} />
              <TextInput
                value={q}
                onChangeText={setQ}
                placeholder="Search members by name or email…"
                placeholderTextColor={colors.muted}
                style={styles.searchInput}
                autoFocus
              />
              {q.length > 0 && (
                <Pressable onPress={() => setQ('')} hitSlop={8}>
                  <X size={14} color={colors.bodyGreen} />
                </Pressable>
              )}
            </View>

            <Text style={styles.eyebrow}>
              <Users size={10} color={colors.bodyGreen} /> {matches.length} {q.trim() ? 'match' : 'member'}{matches.length === 1 ? '' : 'es'}
            </Text>

            <View style={styles.listCard}>
              {matches.length === 0 && (
                <View style={styles.empty}>
                  <Search size={14} color={colors.bodyGreen} />
                  <Text style={styles.muted}>No members match "{q.trim()}"</Text>
                </View>
              )}
              {matches.map((m, i) => {
                const isSelected = selectedId === m.id;
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => setSelectedId(isSelected ? null : m.id)}
                    style={[
                      styles.listRow,
                      i < matches.length - 1 && styles.listRowBorder,
                      isSelected && styles.listRowActive,
                    ]}
                  >
                    <Avatar size={36} name={m.name} />
                    <View style={styles.grow}>
                      <Text style={styles.title}>{m.name}</Text>
                      <Text style={styles.muted}>{m.email} · {m.cell}</Text>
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

        {mode === 'create' && (
          <>
            <View style={styles.row2}>
              <Field label="First name">
                <View style={styles.inputWrap}><TextInput placeholder="Maya" placeholderTextColor={colors.muted} style={styles.input} /></View>
              </Field>
              <Field label="Last name">
                <View style={styles.inputWrap}><TextInput placeholder="Rodrigo" placeholderTextColor={colors.muted} style={styles.input} /></View>
              </Field>
            </View>
            <Field label="Email" hint="Invite goes to this address.">
              <View style={styles.inputWrap}>
                <TextInput placeholder="maya@example.com" placeholderTextColor={colors.muted} style={styles.input} keyboardType="email-address" />
              </View>
            </Field>
            <Field label="Phone (optional)">
              <View style={styles.inputWrap}>
                <TextInput placeholder="+94 77 123 4567" placeholderTextColor={colors.muted} style={styles.input} keyboardType="phone-pad" />
              </View>
            </Field>
          </>
        )}

        <View style={styles.sectionHead}>
          <SectionHeader title="Role" />
        </View>

        {[
          { id: 'G12 Leader' as const, sub: 'Can oversee leaders + create cell groups.', Ico: ShieldCheck },
          { id: 'Leader'     as const, sub: 'Can run one cell + file its reports.',      Ico: Flag },
        ].map(({ id, sub, Ico }) => {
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
                <Ico size={16} color={colors.primary} />
              </View>
              <View style={styles.grow}>
                <Text style={styles.title}>{id}</Text>
                <Text style={styles.muted}>{sub}</Text>
              </View>
            </Pressable>
          );
        })}

        <Field label="Assign to cell (optional)" hint="They become this cell's leader.">
          <View style={styles.selectWrap}>
            <Text style={styles.selectText}>—</Text>
            <ChevronDown size={16} color={colors.bodyGreen} />
          </View>
        </Field>

        <Field label="Note (optional)">
          <View style={styles.textareaWrap}>
            <TextInput
              multiline
              numberOfLines={3}
              placeholder="Why are you adding them?"
              placeholderTextColor={colors.muted}
              style={styles.textarea}
            />
          </View>
        </Field>
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="secondary" full onPress={onBack}>Cancel</Button>
        <Button
          variant="primary"
          full
          leftIcon={
            mode === 'promote'
              ? <ShieldCheck size={16} color={colors.white} />
              : <Send size={16} color={colors.white} />
          }
          onPress={onSubmit}
        >
          {mode === 'promote' ? `Promote to ${role}` : 'Send invite'}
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
  cancelTrailing: { fontSize: 12, fontWeight: '700', color: colors.bodyGreen, paddingHorizontal: 6 },
  sectionHead: { marginTop: 6, marginBottom: 4 },
  row2:        { flexDirection: 'row', gap: 10 },

  segments: {
    flexDirection: 'row', gap: 4, padding: 4,
    backgroundColor: colors.lightGray, borderRadius: 12,
  },
  seg: {
    flex: 1, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 9,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  segActive:   { backgroundColor: colors.surface },
  segText:     { fontSize: 13, fontWeight: '600', color: colors.bodyGreen },
  segTextActive:{ color: colors.primary },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },

  eyebrow:     { fontSize: 10, fontWeight: '600', color: colors.bodyGreen, letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 4 },
  title:       { fontSize: 13, fontWeight: '700', color: colors.primary },
  muted:       { fontSize: 11, color: colors.bodyGreen },
  grow:        { flex: 1, minWidth: 0 },

  listCard:    { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  listRow:     { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  listRowBorder:{ borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  listRowActive:{ backgroundColor: 'rgba(188,233,85,0.18)' },
  tickActive:  { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  empty:       { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', padding: 20 },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  input:       { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },

  roleCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, padding: 12, marginBottom: 8,
  },
  roleCardActive: { borderColor: colors.primary, borderWidth: 2, backgroundColor: 'rgba(188,233,85,0.10)' },
  radio: {
    width: 18, height: 18, borderRadius: 9,
    borderColor: colors.stroke, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  radioActive: { borderColor: colors.primary },
  radioDot:    { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  roleIco:     { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  roleIcoActive:{ backgroundColor: colors.accent },

  selectWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  selectText:  { flex: 1, fontSize: 14, color: colors.primary },

  textareaWrap:{
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, padding: 12, minHeight: 84,
  },
  textarea:    { fontSize: 14, color: colors.primary, textAlignVertical: 'top', padding: 0 },

  footer: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
