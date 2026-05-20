import React, { useState } from 'react';
import {
  Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { ArrowLeft, Calendar as CalendarIco, Check, ChevronDown, Plus } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { DebugPanel } from '../../components/DebugPanel';
import { createCell, CellType } from '../../services/cellGroups';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import { useProfileStore } from '../../store/profileStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBack: () => void;
  onAddMembers: () => void;
  onCreate: () => void;
}

const CELL_TYPES: { value: CellType; label: string }[] = [
  { value: 'care',     label: 'Care'     },
  { value: 'g12',      label: 'G12'      },
  { value: 'children', label: 'Children' },
  { value: 'outreach', label: 'Outreach' },
];

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });
}

export function LeaderCreateCellScreen({ onBack, onAddMembers, onCreate }: Props) {
  const colors     = useColors();
  const styles     = useThemedStyles(createStyles);
  const apiProfile = useProfileStore((s) => s.apiProfile);

  const [cellName,      setCellName]      = useState('');
  const [cellType,      setCellType]      = useState<CellType>('care');
  const [typeOpen,      setTypeOpen]      = useState(false);
  const [area,          setArea]          = useState('');
  const [meetingDate,   setMeetingDate]   = useState(new Date());
  const [showDatePicker,setShowDatePicker]= useState(false);
  const [saving,        setSaving]        = useState(false);

  const canCreate = cellName.trim().length > 0 && area.trim().length > 0;

  const onDateChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
      if (event.type === 'set' && selected) setMeetingDate(selected);
    } else {
      if (selected) setMeetingDate(selected);
    }
  };

  const handleCreate = async () => {
    if (!cellName.trim()) { toast.error('Cell name is required.'); return; }
    if (!area.trim())     { toast.error('Area is required.'); return; }
    setSaving(true);
    try {
      await createCell({
        name:         cellName.trim(),
        type:         cellType,
        area:         area.trim(),
        g12LeaderUid: apiProfile?.uid,
        meetingDate:  meetingDate.toISOString(),
      });
      toast.success('Cell created.');
      onCreate();
    } catch (err) {
      if (err instanceof ApiError) toast.error(err.message);
      else toast.error('Failed to create cell. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const selectedTypeLabel = CELL_TYPES.find((t) => t.value === cellType)?.label ?? cellType;

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="New cell group"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>

        {/* Cell name */}
        <Field label="Cell name *">
          <View style={styles.inputWrap}>
            <TextInput
              value={cellName}
              onChangeText={setCellName}
              placeholder="e.g. Colombo South Cell"
              placeholderTextColor={colors.muted}
              style={styles.input}
              autoFocus
            />
          </View>
        </Field>

        {/* Cell type — dropdown */}
        <Field label="Cell type *">
          <Pressable
            style={styles.inputWrap}
            onPress={() => setTypeOpen((v) => !v)}
          >
            <Text style={styles.input}>{selectedTypeLabel}</Text>
            <ChevronDown size={16} color={colors.bodyGreen} />
          </Pressable>
          {typeOpen && (
            <View style={styles.dropdown}>
              {CELL_TYPES.map(({ value, label }) => (
                <Pressable
                  key={value}
                  style={[styles.dropdownItem, value === cellType && styles.dropdownItemActive]}
                  onPress={() => { setCellType(value); setTypeOpen(false); }}
                >
                  <Text style={[styles.dropdownText, value === cellType && styles.dropdownTextActive]}>
                    {label}
                  </Text>
                  {value === cellType && <Check size={14} color={colors.primary} strokeWidth={2.5} />}
                </Pressable>
              ))}
            </View>
          )}
        </Field>

        {/* Area */}
        <Field label="Area *">
          <View style={styles.inputWrap}>
            <TextInput
              value={area}
              onChangeText={setArea}
              placeholder="e.g. Colombo South"
              placeholderTextColor={colors.muted}
              style={styles.input}
              autoCapitalize="words"
            />
          </View>
        </Field>

        {/* Meeting date */}
        <Field label="Meeting date" hint="The day this cell meets.">
          <Pressable style={styles.inputWrap} onPress={() => setShowDatePicker(true)}>
            <Text style={styles.input}>{formatDate(meetingDate)}</Text>
            <CalendarIco size={16} color={colors.bodyGreen} />
          </Pressable>
        </Field>

        {/* Android native date dialog */}
        {Platform.OS === 'android' && showDatePicker && (
          <DateTimePicker
            value={meetingDate}
            mode="date"
            display="default"
            onChange={onDateChange}
          />
        )}

        {/* Members */}
        <View style={styles.sectionHead}>
          <SectionHeader title="Members (0)" actionLabel="Add" onAction={onAddMembers} />
        </View>
        <Pressable style={styles.addAnother} onPress={onAddMembers}>
          <Plus size={14} color={colors.bodyGreen} />
          <Text style={styles.addAnotherText}>Add member</Text>
        </Pressable>

        <DebugPanel tags={['cells.create']} title="Create cell debug" />
      </ScrollView>

      {/* iOS date picker modal */}
      {Platform.OS === 'ios' && (
        <Modal
          visible={showDatePicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <Pressable style={styles.modalOverlay} onPress={() => setShowDatePicker(false)}>
            <Pressable style={styles.pickerSheet}>
              <View style={styles.pickerHandle} />
              <DateTimePicker
                value={meetingDate}
                mode="date"
                display="inline"
                onChange={onDateChange}
                style={{ width: '100%' }}
                themeVariant="light"
              />
              <View style={styles.pickerDone}>
                <Button full onPress={() => setShowDatePicker(false)}>Done</Button>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      )}

      <View style={styles.footer}>
        <Button variant="secondary" style={{ flex: 1 }} onPress={onBack}>Cancel</Button>
        <Button
          variant="primary"
          style={{ flex: 1 }}
          leftIcon={<Check size={16} color={colors.white} />}
          disabled={saving || !canCreate}
          onPress={handleCreate}
        >
          {saving ? 'Creating…' : 'Create Cell'}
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
  input: { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },

  dropdown: {
    marginTop: 4, backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 13,
    borderBottomColor: colors.stroke2, borderBottomWidth: 1,
  },
  dropdownItemActive: { backgroundColor: colors.lightGray },
  dropdownText:       { flex: 1, fontSize: 14, color: colors.primary, fontWeight: '500' },
  dropdownTextActive: { fontWeight: '700' },

  addAnother: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.lightGray, borderColor: colors.stroke, borderWidth: 1.5,
    borderStyle: 'dashed', borderRadius: 12,
    paddingVertical: 12, justifyContent: 'center', marginTop: 4,
  },
  addAnotherText: { fontSize: 12, fontWeight: '600', color: colors.bodyGreen },

  footer: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  pickerSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingBottom: 34, paddingHorizontal: 16, alignItems: 'center',
  },
  pickerHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: colors.stroke, marginVertical: 12,
  },
  pickerDone: { width: '100%', marginTop: 8 },
});
