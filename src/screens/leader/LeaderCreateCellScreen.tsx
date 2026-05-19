import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArrowLeft, Calendar as CalendarIco, Check, Plus, X } from 'lucide-react-native';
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
  onAddMembers: () => void;
  onCreate: () => void;
}

const MEMBERS = [
  { initials: 'TJ', name: 'Tharushi Jayawardena', sub: 'TCCR member',           guest: false },
  { initials: 'SK', name: 'Sithuru Kawinda',       sub: 'TCCR member',           guest: false },
  { initials: 'AN', name: 'Anjali Silva',          sub: 'TCCR member',           guest: false },
  { initials: 'MR', name: 'Maya R.',                sub: 'Guest · not on TCCR yet', guest: true  },
];

export function LeaderCreateCellScreen({ onBack, onAddMembers, onCreate }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="New cell group"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Field label="Cell name">
          <View style={styles.inputWrap}>
            <TextInput
              defaultValue="Care Cell — Mt Lavinia"
              placeholder="e.g. Care Cell — Mt Lavinia"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
          </View>
        </Field>

        <Field label="Meeting date" hint="Defaults to today. The day this cell meets.">
          <View style={styles.inputWrap}>
            <TextInput defaultValue="Sat, May 16, 2026" style={styles.input} />
            <CalendarIco size={16} color={colors.bodyGreen} />
          </View>
        </Field>

        <View style={styles.sectionHead}>
          <SectionHeader title={`Members (${MEMBERS.length})`} actionLabel="Add" onAction={onAddMembers} />
        </View>

        {MEMBERS.map((m) => (
          <View
            key={m.initials + m.name}
            style={[styles.memberRow, m.guest && styles.memberRowGuest]}
          >
            <Avatar size={28} name={m.name} variant={m.guest ? 'default' : 'lime'} />
            <View style={styles.grow}>
              <Text style={styles.memberName}>{m.name}</Text>
              <Text style={styles.muted}>{m.sub}</Text>
            </View>
            <Pressable style={styles.xBtn}>
              <X size={13} color={colors.bodyGreen} strokeWidth={2.5} />
            </Pressable>
          </View>
        ))}

        <Pressable style={styles.addAnother} onPress={onAddMembers}>
          <Plus size={14} color={colors.bodyGreen} />
          <Text style={styles.addAnotherText}>Add another member</Text>
        </Pressable>
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="secondary" style={{ flex: 1 }} onPress={onBack}>Cancel</Button>
        <Button variant="primary" style={{ flex: 1 }} leftIcon={<Check size={16} color={colors.white} />} onPress={onCreate}>
          Create Cell
        </Button>
      </View>
    </ScreenContainer>
  );
}

function Field({ label, hint, children }: { label?: string; hint?: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={{ gap: 6, marginBottom: 14 }}>
      {label ? <Text style={{ fontSize: 12, fontWeight: '600', color: colors.bodyGreen }}>{label}</Text> : null}
      {children}
      {hint ? <Text style={{ fontSize: 11, color: colors.muted }}>{hint}</Text> : null}
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:        { padding: 16, paddingBottom: 120 },
  sectionHead: { marginTop: 6, marginBottom: 8 },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  input:       { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },

  memberRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 6,
  },
  memberRowGuest: { backgroundColor: colors.warningBg, borderColor: '#F3DAA8' },
  memberName:  { fontSize: 13, fontWeight: '700', color: colors.primary },
  muted:       { fontSize: 11, color: colors.bodyGreen },
  grow:        { flex: 1, minWidth: 0 },
  xBtn:        { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },

  addAnother: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.lightGray, borderColor: colors.stroke, borderWidth: 1.5,
    borderStyle: 'dashed', borderRadius: 12,
    paddingVertical: 12, justifyContent: 'center',
    marginTop: 4,
  },
  addAnotherText: { fontSize: 12, fontWeight: '600', color: colors.bodyGreen },

  footer: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
