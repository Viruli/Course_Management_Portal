import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { AlertCircle, ArrowLeft, Check, ChevronDown } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { DebugPanel } from '../../components/DebugPanel';
import { getCellById, updateCell, archiveCell, CellType } from '../../services/cellGroups';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  cellId?: string;
  onBack: () => void;
  onSave: () => void;
}

const CELL_TYPES: { value: CellType; label: string }[] = [
  { value: 'care',     label: 'Care'     },
  { value: 'g12',      label: 'G12'      },
  { value: 'children', label: 'Children' },
  { value: 'outreach', label: 'Outreach' },
];

export function LeaderEditCellScreen({ cellId, onBack, onSave }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [name,      setName]      = useState('');
  const [cellType,  setCellType]  = useState<CellType>('care');
  const [typeOpen,  setTypeOpen]  = useState(false);
  const [area,      setArea]      = useState('');
  const [loading,   setLoading]   = useState(!!cellId);
  const [saving,    setSaving]    = useState(false);
  const [archiving, setArchiving] = useState(false);

  const canSave = name.trim().length > 0 && area.trim().length > 0;

  useEffect(() => {
    if (!cellId) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const result = await getCellById(cellId);
        if (cancelled) return;
        const cell = result.data;
        setName(cell.name);
        setCellType(cell.type);
        setArea(cell.area);
      } catch {
        if (!cancelled) toast.error('Failed to load cell details.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [cellId]);

  const handleSave = async () => {
    if (!cellId) { onSave(); return; }
    if (!name.trim()) { toast.error('Cell name is required.'); return; }
    if (!area.trim()) { toast.error('Area is required.'); return; }
    setSaving(true);
    try {
      await updateCell(cellId, { name: name.trim(), type: cellType, area: area.trim() });
      onSave();
    } catch (err) {
      if (err instanceof ApiError) toast.error(err.message);
      else toast.error('Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!cellId) return;
    setArchiving(true);
    try {
      await archiveCell(cellId);
      toast.success('Cell archived.');
      onSave();
    } catch (err) {
      if (err instanceof ApiError) toast.error(err.message);
      else toast.error('Failed to archive cell.');
    } finally {
      setArchiving(false);
    }
  };

  if (loading) {
    return (
      <ScreenContainer edges={['top']} bg={colors.pageBg}>
        <AppBar
          title="Edit cell"
          leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        />
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      </ScreenContainer>
    );
  }

  const selectedTypeLabel = CELL_TYPES.find((t) => t.value === cellType)?.label ?? cellType;

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Edit cell"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={
          <Pressable onPress={onBack} hitSlop={8}>
            <Text style={styles.cancelTrailing}>Cancel</Text>
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>

        {/* Name */}
        <Field label="Cell name *">
          <View style={styles.inputWrap}>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Colombo South Cell"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
          </View>
        </Field>

        {/* Type — dropdown */}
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

        {/* Danger zone */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionLabel}>Danger zone</Text>
        </View>
        <View style={styles.dangerCard}>
          <AlertCircle size={18} color={colors.errorDeep} />
          <View style={styles.grow}>
            <Text style={styles.dangerTitle}>Archive cell</Text>
            <Text style={styles.dangerSub}>Members keep their accounts. Reports stay archived.</Text>
          </View>
          <Pressable
            style={[styles.dangerBtn, (archiving || !cellId) && { opacity: 0.6 }]}
            onPress={handleArchive}
            disabled={archiving || !cellId}
          >
            <Text style={styles.dangerBtnText}>{archiving ? '…' : 'Archive'}</Text>
          </Pressable>
        </View>

        <DebugPanel tags={['cells.getById', 'cells.update', 'cells.archive']} title="Edit cell debug" />
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="secondary" full onPress={onBack}>Cancel</Button>
        <Button
          variant="primary"
          full
          leftIcon={<Check size={16} color={colors.white} />}
          disabled={saving || !canSave}
          onPress={handleSave}
        >
          {saving ? 'Saving…' : 'Save changes'}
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
  body:           { padding: 16, paddingBottom: 130 },
  sectionHead:    { marginTop: 6, marginBottom: 8 },
  sectionLabel:   { fontSize: 11, fontWeight: '700', color: colors.bodyGreen, letterSpacing: 0.6, textTransform: 'uppercase' },
  cancelTrailing: { fontSize: 12, fontWeight: '700', color: colors.bodyGreen, paddingHorizontal: 6 },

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

  grow: { flex: 1 },

  dangerCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.errorBg, borderColor: '#F3C7C7', borderWidth: 1,
    borderRadius: 14, padding: 14,
  },
  dangerTitle:   { fontSize: 13, fontWeight: '700', color: colors.errorDeep },
  dangerSub:     { fontSize: 11, color: colors.errorDeep, marginTop: 2 },
  dangerBtn: {
    backgroundColor: colors.error,
    paddingHorizontal: 14, height: 36,
    borderRadius: 9999, alignItems: 'center', justifyContent: 'center',
  },
  dangerBtnText: { color: colors.white, fontSize: 13, fontWeight: '700' },

  footer: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
