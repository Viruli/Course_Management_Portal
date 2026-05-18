import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AlertCircle, ArrowLeft, Check, ChevronDown } from 'lucide-react-native';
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
  onSave: () => void;
}

const CELL_TYPES = ['Care', 'G12', 'Children', 'Outreach'] as const;
const LANGUAGES = ['English', 'සිංහල', 'தமிழ்'] as const;

export function LeaderEditCellScreen({ onBack, onSave }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const [cellType, setCellType] = React.useState<typeof CELL_TYPES[number]>('Care');
  const [lang, setLang] = React.useState<typeof LANGUAGES[number]>('English');

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Edit cell"
        subtitle="Care Cell — Mt Lavinia"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={
          <Pressable onPress={onBack} hitSlop={8}>
            <Text style={styles.cancelTrailing}>Cancel</Text>
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Field label="Cell name">
          <View style={styles.inputWrap}>
            <TextInput defaultValue="Care Cell — Mt Lavinia" style={styles.input} />
          </View>
        </Field>

        <View style={styles.row2}>
          <Field label="Cell type">
            <Selector value={cellType} onChange={(v) => setCellType(v as any)} options={[...CELL_TYPES]} />
          </Field>
          <Field label="Language">
            <Selector value={lang} onChange={(v) => setLang(v as any)} options={[...LANGUAGES]} />
          </Field>
        </View>

        <Field label="Description (optional)" hint="What this cell is about. Shown to members.">
          <View style={styles.textareaWrap}>
            <TextInput
              multiline
              numberOfLines={3}
              defaultValue="A care cell meeting in Mt Lavinia, serving families and young couples in the area."
              style={styles.textarea}
            />
          </View>
        </Field>

        <Field label="Cell leader">
          <View style={styles.leaderCard}>
            <Avatar size={40} name="Sahan Wijeratne" variant="dark" />
            <View style={styles.grow}>
              <Text style={styles.leaderName}>Sahan Wijeratne</Text>
              <Text style={styles.muted}>You</Text>
            </View>
            <ChevronDown size={16} color={colors.bodyGreen} />
          </View>
        </Field>

        <Field label="Reports to (G12 leader)">
          <Selector value="Pastor Roshan F." options={['Pastor Roshan F.', 'Tharushi J.']} onChange={() => {}} />
        </Field>

        <View style={styles.sectionHead}>
          <SectionHeader title="Danger zone" />
        </View>
        <View style={styles.dangerCard}>
          <AlertCircle size={18} color={colors.errorDeep} />
          <View style={styles.grow}>
            <Text style={styles.dangerTitle}>Delete cell</Text>
            <Text style={styles.dangerSub}>Members keep their accounts; reports stay archived.</Text>
          </View>
          <Pressable style={styles.dangerBtn}>
            <Text style={styles.dangerBtnText}>Delete</Text>
          </Pressable>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="secondary" full onPress={onBack}>Cancel</Button>
        <Button variant="primary" full leftIcon={<Check size={16} color={colors.white} />} onPress={onSave}>
          Save changes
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

function Selector({
  value, options, onChange,
}: { value: string; options: string[]; onChange: (v: string) => void }) {
  const colors = useColors();
  const [open, setOpen] = React.useState(false);
  return (
    <View>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        style={{
          flexDirection: 'row', alignItems: 'center',
          backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
          borderRadius: 12, height: 48, paddingHorizontal: 14,
        }}
      >
        <Text style={{ flex: 1, fontSize: 14, color: colors.primary }}>{value}</Text>
        <ChevronDown size={16} color={colors.bodyGreen} />
      </Pressable>
      {open && (
        <View style={{
          marginTop: 4, backgroundColor: colors.surface,
          borderColor: colors.stroke, borderWidth: 1, borderRadius: 12, overflow: 'hidden',
        }}>
          {options.map((o) => (
            <Pressable
              key={o}
              onPress={() => { onChange(o); setOpen(false); }}
              style={{
                paddingHorizontal: 14, paddingVertical: 12,
                backgroundColor: value === o ? colors.lightGray : colors.surface,
              }}
            >
              <Text style={{ fontSize: 13, color: colors.primary, fontWeight: value === o ? '700' : '500' }}>{o}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:        { padding: 16, paddingBottom: 130 },
  sectionHead: { marginTop: 6, marginBottom: 8 },
  cancelTrailing: { fontSize: 12, fontWeight: '700', color: colors.bodyGreen, paddingHorizontal: 6 },

  row2:        { flexDirection: 'row', gap: 10 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  input:       { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },
  textareaWrap:{
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, padding: 12, minHeight: 84,
  },
  textarea:    { fontSize: 14, color: colors.primary, textAlignVertical: 'top', padding: 0 },

  leaderCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1.5,
    borderRadius: 12, padding: 10,
  },
  leaderName:  { fontSize: 13, fontWeight: '700', color: colors.primary },
  muted:       { fontSize: 11, color: colors.bodyGreen },
  grow:        { flex: 1 },

  dangerCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.errorBg, borderColor: '#F3C7C7', borderWidth: 1,
    borderRadius: 14, padding: 14,
  },
  dangerTitle: { fontSize: 13, fontWeight: '700', color: colors.errorDeep },
  dangerSub:   { fontSize: 11, color: colors.errorDeep, marginTop: 2 },
  dangerBtn:   { backgroundColor: colors.error, paddingHorizontal: 14, height: 36, borderRadius: 9999, alignItems: 'center', justifyContent: 'center' },
  dangerBtnText:{ color: colors.white, fontSize: 13, fontWeight: '700' },

  footer: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
