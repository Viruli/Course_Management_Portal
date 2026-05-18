import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArrowLeft, ShieldCheck, Flag } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  uid?: string;
  onBack: () => void;
}

type NewRole = 'g12' | 'leader';

const ROLE_OPTIONS: { id: NewRole; title: string; sub: string; Icon: any }[] = [
  { id: 'g12',    title: 'G12 Leader', sub: 'Can oversee leaders + create cell groups.',       Icon: ShieldCheck },
  { id: 'leader', title: 'Leader',     sub: 'Can run one cell and file its reports.',           Icon: Flag        },
];

const MOCK_MEMBER = { name: 'Maya Rodrigo', email: 'maya@gmail.com', memberSince: 'May 2, 2026', area: 'Mt Lavinia' };

export function PromoteMemberScreen({ onBack }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [selected, setSelected] = useState<NewRole>('leader');
  const [note,     setNote]     = useState('');
  const [saving,   setSaving]   = useState(false);

  const handlePromote = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success(`${MOCK_MEMBER.name} promoted to ${selected === 'g12' ? 'G12 Leader' : 'Leader'}.`);
      onBack();
    }, 800);
  };

  return (
    <ScreenContainer edges={['top']} bg={colors.surface2}>
      <AppBar
        title="Promote member"
        subtitle={MOCK_MEMBER.name}
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Member card */}
        <View style={styles.memberCard}>
          <Avatar size={64} name={MOCK_MEMBER.name} variant="lime" />
          <Text style={styles.memberName}>{MOCK_MEMBER.name}</Text>
          <Text style={styles.memberEmail}>{MOCK_MEMBER.email}</Text>
          <View style={styles.pillRow}>
            <View style={styles.pill}><Text style={styles.pillText}>Member since {MOCK_MEMBER.memberSince}</Text></View>
            <View style={styles.pill}><Text style={styles.pillText}>{MOCK_MEMBER.area}</Text></View>
          </View>
        </View>

        {/* Role picker */}
        <Text style={styles.sectionLabel}>Choose new role</Text>
        {ROLE_OPTIONS.map((r) => {
          const active = selected === r.id;
          return (
            <Pressable
              key={r.id}
              onPress={() => setSelected(r.id)}
              style={[styles.roleCard, active && styles.roleCardActive]}
            >
              <View style={[styles.radio, active && styles.radioActive]}>
                {active && <View style={styles.radioDot} />}
              </View>
              <View style={[styles.roleIco, active && styles.roleIcoActive]}>
                <r.Icon size={18} color={colors.primary} />
              </View>
              <View style={styles.grow}>
                <Text style={styles.roleTitle}>{r.title}</Text>
                <Text style={styles.roleSub}>{r.sub}</Text>
              </View>
            </Pressable>
          );
        })}

        {/* Note */}
        <Text style={styles.sectionLabel}>Note (optional)</Text>
        <TextInput
          style={styles.textarea}
          value={note}
          onChangeText={setNote}
          placeholder="Why are you promoting this member?"
          placeholderTextColor={colors.muted}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={{ flex: 1 }}>
          <Button variant="secondary" full onPress={onBack}>Cancel</Button>
        </View>
        <View style={{ flex: 1 }}>
          <Button full disabled={saving} leftIcon={<ShieldCheck size={16} color={colors.primary} />} onPress={handlePromote}>
            {saving ? 'Promoting…' : `Promote to ${selected === 'g12' ? 'G12 Leader' : 'Leader'}`}
          </Button>
        </View>
      </View>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:          { padding: 16, gap: 14, paddingBottom: 110 },
  memberCard: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, padding: 20,
    alignItems: 'center', gap: 8,
  },
  memberName:    { fontSize: 17, fontWeight: '700', color: colors.primary, letterSpacing: -0.3 },
  memberEmail:   { fontSize: 12, color: colors.bodyGreen },
  pillRow:       { flexDirection: 'row', gap: 6, marginTop: 4 },
  pill:          { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 9999, backgroundColor: colors.lightGray },
  pillText:      { fontSize: 11, fontWeight: '600', color: colors.primary },
  sectionLabel:  { fontSize: 11, fontWeight: '600', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8 },
  roleCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, padding: 14,
  },
  roleCardActive:{ borderColor: colors.primary, borderWidth: 2, backgroundColor: 'rgba(188,233,85,0.10)' },
  radio: {
    width: 18, height: 18, borderRadius: 9,
    borderColor: colors.stroke, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  radioActive:   { borderColor: colors.primary },
  radioDot:      { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  roleIco: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center',
  },
  roleIcoActive: { backgroundColor: colors.accent },
  grow:          { flex: 1 },
  roleTitle:     { fontSize: 14, fontWeight: '700', color: colors.primary },
  roleSub:       { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },
  textarea: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, padding: 12,
    fontSize: 14, color: colors.primary,
    minHeight: 96,
  },
  bottomBar: {
    flexDirection: 'row', gap: 10, padding: 16,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
