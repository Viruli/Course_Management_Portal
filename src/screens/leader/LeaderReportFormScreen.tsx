import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  ArrowLeft,
  Calendar as CalendarIco,
  Check,
  CheckCircle2,
  ChevronDown,
  Plus,
  Send,
  UserPlus,
  X,
  Zap,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { getCellMembers, ApiCellMember } from '../../services/cellGroups';
import { submitCellReport } from '../../services/cellReports';
import { saveCellReportDraft, loadCellReportDraft, clearCellReportDraft } from '../../services/draftStore';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  cellId?: string;
  onBack: () => void;
  onSubmit: () => void;
}

interface PickProps<T extends string> {
  value: T;
  options: T[];
  onChange: (v: T) => void;
  columns?: number;
}

function ChoiceGroup<T extends string>({ value, options, onChange, columns = 2 }: PickProps<T>) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {options.map((opt) => {
        const active = value === opt;
        return (
          <Pressable
            key={opt}
            onPress={() => onChange(opt)}
            style={{
              flexBasis: `${100 / columns - 2}%`,
              flexGrow: 1,
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderRadius: 12,
              borderWidth: 1.5,
              borderColor: active ? colors.primary : colors.stroke,
              backgroundColor: active ? 'rgba(188,233,85,0.18)' : colors.surface,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: '600', color: active ? colors.primary : colors.bodyGreen }}>
              {opt}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function LeaderReportFormScreen({ cellId, onBack, onSubmit }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  // Form state
  const [met,          setMet]          = useState<'Yes' | 'No'>('Yes');
  const [present,      setPresent]      = useState<'Yes' | 'No'>('Yes');
  const [where,        setWhere]        = useState("Pastor Roshan's home, Mt Lavinia");
  const [language,     setLanguage]     = useState<'English' | 'සිංහල' | 'தமிழ்'>('English');
  const [cellType,     setCellType]     = useState<'G12' | 'Care' | 'Children' | 'Outreach'>('Care');
  const [satisfaction, setSatisfaction] = useState(8);
  const [visitor,      setVisitor]      = useState('');
  const [visitors,     setVisitors]     = useState<string[]>([]);

  // Attendance loaded from API
  const [participants, setParticipants] = useState<string[]>([]);
  const [absent,       setAbsent]       = useState<string[]>([]);

  // Submit state
  const [submitting,        setSubmitting]        = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [draftBanner,       setDraftBanner]       = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load cell members from API to pre-populate attendance
  useEffect(() => {
    if (!cellId) return;
    getCellMembers(cellId).then((r) => {
      const names = r.data.items.map((m: ApiCellMember) => m.displayName);
      setParticipants(names);
    }).catch(() => {}); // silent fail — form still usable
  }, [cellId]);

  // Restore draft on mount
  useEffect(() => {
    if (!cellId) return;
    loadCellReportDraft(cellId).then((draft) => {
      if (!draft) return;
      const d = draft as any;
      if (d.met)          setMet(d.met);
      if (d.where)        setWhere(d.where);
      if (d.language)     setLanguage(d.language);
      if (d.cellType)     setCellType(d.cellType);
      if (d.satisfaction) setSatisfaction(d.satisfaction);
      if (d.visitors)     setVisitors(d.visitors);
      setDraftBanner(true);
    }).catch(() => {});
  }, [cellId]);

  // Debounced draft save
  const saveDraft = () => {
    if (!cellId) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      saveCellReportDraft(cellId, { met, where, language, cellType, satisfaction, visitors }).catch(() => {});
    }, 2000);
  };

  // idempotency key generated once per form session; a new key forces re-submit
  // when the user confirms overriding a DUPLICATE_REPORT
  const idempotencyKey = useRef(`${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);

  const handleSubmitReport = async (overrideDuplicate = false) => {
    if (!cellId) { toast.error('No cell selected.'); return; }
    setSubmitting(true);
    // A new key tells the server to treat this as a distinct request (override duplicate)
    const key = overrideDuplicate
      ? `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
      : idempotencyKey.current;
    try {
      await submitCellReport(cellId, {
        date:              new Date().toISOString().slice(0, 10),
        didMeet:           met === 'Yes',
        leaderPresent:     present === 'Yes',
        location:          where || undefined,
        language:          language === 'සිංහල' ? 'si' : language === 'தமிழ்' ? 'ta' : 'en',
        cellType:          cellType.toLowerCase() as any,
        subjectDiscussed:  'sunday_sermon',
        satisfactionRate:  satisfaction,
        attendance:        [
          ...participants.map((name) => ({ name, status: 'present' as const, isNew: false })),
          ...absent.map((name) => ({ name, status: 'absent' as const, isNew: false })),
          ...visitors.map((name) => ({ name, status: 'present' as const, isNew: true })),
        ],
        contactedAbsentees: absent.length > 0 ? 'no' : undefined,
        additionalVisitors: visitors.length,
        childrenCount:      0,
      }, key);
      await clearCellReportDraft(cellId);
      toast.success('Report submitted.');
      onSubmit();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === 'DUPLICATE_REPORT') {
          setShowDuplicateModal(true);
        } else if (err.code === 'NETWORK_ERROR' || err.code === 'TIMEOUT') {
          if (cellId) saveCellReportDraft(cellId, { met, where, language, cellType, satisfaction, visitors }).catch(() => {});
          toast.error("Couldn't reach the server. Draft saved — try again later.");
        } else {
          toast.error(err.message);
        }
      } else {
        toast.error('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const didMeet = met === 'Yes';

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Cell report"
        subtitle={didMeet ? 'Care Cell — Mt Lavinia · today' : 'No-meet report · Mt Lavinia · today'}
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={<Text style={styles.saveDraft}>Save draft</Text>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {didMeet && (
          <View style={styles.tipCard}>
            <View style={styles.tipIco}><Zap size={14} color={colors.brand} /></View>
            <Text style={styles.tipText}>
              Most fields are pre-filled from the live cell. Review and submit — under 2 minutes.
            </Text>
          </View>
        )}

        {/* Section A */}
        <View style={styles.block}>
          <View style={styles.blockHead}>
            <View style={styles.num}><Text style={styles.numText}>A</Text></View>
            <Text style={styles.blockH}>About this meeting</Text>
          </View>

          <Field label="Name (auto)">
            <View style={styles.inputLocked}>
              <Text style={styles.inputLockedText}>Sahan Wijeratne</Text>
            </View>
          </Field>

          <Field
            label="Date the cell was held"
            hint="Defaults to today — change if you're filing late."
          >
            <View style={styles.inputWrap}>
              <TextInput defaultValue="Sat, May 16, 2026" style={styles.input} />
              <CalendarIco size={16} color={colors.bodyGreen} />
            </View>
          </Field>

          <Field label="Did your cell meet?">
            <ChoiceGroup value={met} options={['Yes', 'No']} onChange={setMet} />
          </Field>

          {didMeet && (
            <>
              <Field label="Were you present?">
                <ChoiceGroup value={present} options={['Yes', 'No']} onChange={setPresent} />
              </Field>
              {present === 'No' && (
                <Field label="Who conducted the cell?" hint="Type their name — they don't need a TCCR account.">
                  <View style={styles.inputWrap}>
                    <TextInput placeholder="e.g. Tharushi Jayawardena" placeholderTextColor={colors.muted} style={styles.input} />
                  </View>
                </Field>
              )}
            </>
          )}
        </View>

        {!didMeet && (
          <View style={[styles.block, styles.blockWarn]}>
            <View style={styles.blockHead}>
              <View style={[styles.num, styles.numWarn]}><Text style={styles.numWarnText}>!</Text></View>
              <Text style={styles.blockH}>Why didn't it meet?</Text>
            </View>
            <View style={styles.textareaWrap}>
              <TextInput
                multiline
                numberOfLines={4}
                placeholder="e.g. Public holiday, leader unavailable, host's family event…"
                placeholderTextColor={colors.muted}
                defaultValue="Public holiday — Vesak. Rescheduled to next Wednesday."
                style={styles.textarea}
              />
            </View>
            <View style={styles.noMeetHint}>
              <CheckCircle2 size={14} color={colors.successDeep} />
              <Text style={styles.muted}>That's all we need — submit and we'll log this as a no-meet week.</Text>
            </View>
          </View>
        )}

        {didMeet && (
          <>
            {/* Section B */}
            <View style={styles.block}>
              <View style={styles.blockHead}>
                <View style={styles.num}><Text style={styles.numText}>B</Text></View>
                <Text style={styles.blockH}>When & where</Text>
              </View>
              <Field label="Where was the cell held?">
                <Selector value={where} />
              </Field>
              <View style={styles.row2}>
                <Field label="Started">
                  <View style={styles.inputWrap}><TextInput defaultValue="7:00 PM" style={styles.input} /></View>
                </Field>
                <Field label="Ended">
                  <View style={styles.inputWrap}><TextInput defaultValue="8:42 PM" style={styles.input} /></View>
                </Field>
              </View>
              <Field label="Language">
                <ChoiceGroup
                  value={language}
                  options={['English', 'සිංහල', 'தமிழ்']}
                  onChange={setLanguage}
                  columns={3}
                />
              </Field>
            </View>

            {/* Section C */}
            <View style={styles.block}>
              <View style={styles.blockHead}>
                <View style={styles.num}><Text style={styles.numText}>C</Text></View>
                <Text style={styles.blockH}>What was discussed</Text>
              </View>
              <Field label="Subject discussed">
                <ChoiceGroup value="Sunday Sermon" options={['Sunday Sermon', 'Other']} onChange={() => {}} />
              </Field>
              <Field label="Cell type">
                <ChoiceGroup value={cellType} options={['G12', 'Care', 'Children', 'Outreach']} onChange={setCellType} />
              </Field>
              <Field label="Related main G12 leader">
                <View style={styles.leaderCard}>
                  <Avatar name="Roshan F." variant="dark" size={36} />
                  <View style={styles.grow}>
                    <Text style={styles.leaderName}>Pastor Roshan F.</Text>
                    <Text style={styles.muted}>Your G12 line</Text>
                  </View>
                  <ChevronDown size={16} color={colors.bodyGreen} />
                </View>
              </Field>
            </View>

            {/* Section D */}
            <View style={styles.block}>
              <View style={styles.blockHead}>
                <View style={styles.num}><Text style={styles.numText}>D</Text></View>
                <Text style={styles.blockH}>Who came</Text>
              </View>

              <View style={styles.attRow}>
                <View style={styles.attChip}>
                  <CheckCircle2 size={12} color={colors.successDeep} />
                  <Text style={[styles.attChipText, { color: colors.successDeep }]}>Present · {participants.length}</Text>
                </View>
                <View style={{ flex: 1 }} />
                <View style={styles.attChip}>
                  <X size={12} color={colors.errorDeep} />
                  <Text style={[styles.attChipText, { color: colors.errorDeep }]}>Absent · {absent.length}</Text>
                </View>
              </View>

              {participants.map((n) => (
                <View key={n} style={styles.checkRow}>
                  <View style={[styles.tickBox, { backgroundColor: colors.successBg }]}>
                    <Check size={12} color={colors.successDeep} strokeWidth={3} />
                  </View>
                  <Text style={styles.checkRowText}>{n}</Text>
                  <Pressable style={styles.xBtn} onPress={() => {
                    setParticipants((p) => p.filter((x) => x !== n));
                    setAbsent((a) => [...a, n]);
                  }}>
                    <X size={13} color={colors.bodyGreen} strokeWidth={2.5} />
                  </Pressable>
                </View>
              ))}
              <View style={[styles.checkRow, styles.checkRowDashed]}>
                <Plus size={14} color={colors.bodyGreen} />
                <Text style={[styles.checkRowText, { color: colors.bodyGreen, fontWeight: '600' }]}>Add new participant</Text>
              </View>

              <Text style={styles.subSection}>Absent ({absent.length})</Text>
              {absent.map((n) => (
                <View key={n} style={[styles.checkRow, styles.checkRowError]}>
                  <View style={styles.crossBox}>
                    <X size={11} color={colors.error} strokeWidth={3} />
                  </View>
                  <Text style={styles.checkRowText}>{n}</Text>
                  <Pressable style={[styles.xBtn, { backgroundColor: colors.successBg }]} onPress={() => {
                    setAbsent((a) => a.filter((x) => x !== n));
                    setParticipants((p) => [...p, n]);
                  }}>
                    <Check size={13} color={colors.successDeep} strokeWidth={2.5} />
                  </Pressable>
                </View>
              ))}

              <Field label="Did you contact absentees?" hint="Required if anyone was absent.">
                <ChoiceGroup value="Yes" options={['Yes', 'Not yet']} onChange={() => {}} />
              </Field>

              <View style={styles.visitorsHead}>
                <UserPlus size={12} color={colors.bodyGreen} />
                <Text style={styles.subSection}>Visitors</Text>
                <Text style={styles.muted}>— people not in your cell yet</Text>
              </View>
              {visitors.map((v, i) => (
                <View key={v + i} style={[styles.checkRow, styles.checkRowAccent]}>
                  <View style={styles.upChip}>
                    <UserPlus size={11} color={colors.brand} />
                  </View>
                  <Text style={styles.checkRowText}>{v}</Text>
                  <Pressable style={styles.xBtn} onPress={() => setVisitors(visitors.filter((_, j) => j !== i))}>
                    <X size={13} color={colors.bodyGreen} strokeWidth={2.5} />
                  </Pressable>
                </View>
              ))}
              <View style={[styles.inputWrap, { marginTop: 6 }]}>
                <Plus size={14} color={colors.bodyGreen} />
                <TextInput
                  value={visitor}
                  onChangeText={setVisitor}
                  placeholder="Type a visitor's name and press +"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  onSubmitEditing={() => {
                    const v = visitor.trim();
                    if (v) { setVisitors([...visitors, v]); setVisitor(''); }
                  }}
                />
                <Pressable
                  onPress={() => {
                    const v = visitor.trim();
                    if (v) { setVisitors([...visitors, v]); setVisitor(''); }
                  }}
                  style={styles.miniSubmit}
                >
                  <Check size={14} color={colors.accent} strokeWidth={3} />
                </Pressable>
              </View>

              <Field
                label="Children present (count)"
                hint="Just a head count — names not needed."
                style={{ marginTop: 14 }}
              >
                <View style={[styles.inputWrap, { maxWidth: 140 }]}>
                  <TextInput defaultValue="0" inputMode="numeric" style={styles.input} />
                </View>
              </Field>
            </View>

            {/* Section E */}
            <View style={styles.block}>
              <View style={styles.blockHead}>
                <View style={styles.num}><Text style={styles.numText}>E</Text></View>
                <Text style={styles.blockH}>Wrap-up</Text>
              </View>
              <Field label="How satisfied were you?">
                <View style={styles.satRow}>
                  <View style={styles.satTrack}>
                    <View style={styles.satGradient} />
                    <View style={[styles.satKnob, { left: `${(satisfaction / 10) * 100}%` }]} />
                  </View>
                  <Text style={styles.satVal}>{satisfaction}</Text>
                  <Text style={styles.muted}>/10</Text>
                </View>
                <View style={styles.satButtons}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <Pressable
                      key={n}
                      onPress={() => setSatisfaction(n)}
                      style={[styles.satBtn, satisfaction === n && styles.satBtnActive]}
                    >
                      <Text style={[styles.satBtnText, satisfaction === n && styles.satBtnTextActive]}>{n}</Text>
                    </Pressable>
                  ))}
                </View>
              </Field>
              <Field label="Additional info">
                <View style={styles.textareaWrap}>
                  <TextInput
                    multiline
                    numberOfLines={3}
                    defaultValue="Strong worship time. Maya R. is opening up — pray for follow-up next week."
                    placeholderTextColor={colors.muted}
                    style={styles.textarea}
                  />
                </View>
              </Field>
            </View>
          </>
        )}
      </ScrollView>

      {draftBanner && (
        <View style={styles.draftBanner}>
          <Text style={styles.draftBannerText}>Draft restored</Text>
          <Pressable onPress={() => {
            if (cellId) clearCellReportDraft(cellId).catch(() => {});
            setDraftBanner(false);
          }}>
            <Text style={styles.draftBannerDiscard}>Discard</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.footer}>
        <Button variant="secondary" full onPress={() => {
          if (cellId) saveCellReportDraft(cellId, { met, where, language, cellType, satisfaction, visitors }).catch(() => {});
          toast.success('Draft saved.');
        }}>Save draft</Button>
        <Button
          variant="primary" full
          leftIcon={<Send size={16} color={colors.white} />}
          disabled={submitting}
          onPress={() => handleSubmitReport(false)}
        >
          {submitting ? 'Submitting…' : didMeet ? 'Submit report' : 'Submit no-meet report'}
        </Button>
      </View>

      {/* Duplicate report confirmation */}
      <Modal transparent animationType="fade" visible={showDuplicateModal} onRequestClose={() => setShowDuplicateModal(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowDuplicateModal(false)}>
          <Pressable style={styles.modalDialog} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Report already exists</Text>
            <Text style={styles.modalBody}>A report for this date already exists. Submit anyway?</Text>
            <View style={styles.modalActions}>
              <View style={{ flex: 1 }}>
                <Button variant="secondary" full onPress={() => setShowDuplicateModal(false)}>Cancel</Button>
              </View>
              <View style={{ flex: 1 }}>
                <Button full onPress={() => { setShowDuplicateModal(false); handleSubmitReport(true /* override */); }}>
                  Submit anyway
                </Button>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

function Field({
  label, hint, children, style,
}: { label?: string; hint?: string; children: React.ReactNode; style?: any }) {
  const colors = useColors();
  return (
    <View style={[{ gap: 6, marginBottom: 14 }, style]}>
      {label ? <Text style={{ fontSize: 12, fontWeight: '600', color: colors.bodyGreen }}>{label}</Text> : null}
      {children}
      {hint ? <Text style={{ fontSize: 11, color: colors.muted }}>{hint}</Text> : null}
    </View>
  );
}

function Selector({ value }: { value: string }) {
  const colors = useColors();
  return (
    <View style={{
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
      borderRadius: 12, height: 48, paddingHorizontal: 14,
    }}>
      <Text style={{ flex: 1, fontSize: 14, color: colors.primary }}>{value}</Text>
      <ChevronDown size={16} color={colors.bodyGreen} />
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:       { padding: 16, paddingBottom: 130 },
  saveDraft:  { fontSize: 12, fontWeight: '700', color: colors.bodyGreen, paddingHorizontal: 6 },

  tipCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, borderRadius: 12,
    backgroundColor: 'rgba(188,233,85,0.10)',
    borderColor: 'rgba(188,233,85,0.30)', borderWidth: 1,
    marginBottom: 12,
  },
  tipIco:     { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  tipText:    { flex: 1, fontSize: 12, color: colors.bodyGreen, lineHeight: 17 },

  block: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, padding: 14, marginBottom: 12,
  },
  blockWarn:  { borderColor: 'rgba(217,119,6,0.30)', backgroundColor: 'rgba(217,119,6,0.04)' },
  blockHead:  { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  num:        { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  numText:    { fontSize: 11, fontWeight: '700', color: colors.accent },
  numWarn:    { backgroundColor: colors.warning },
  numWarnText:{ fontSize: 11, fontWeight: '700', color: colors.white },
  blockH:     { fontSize: 14, fontWeight: '700', color: colors.primary },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  input:      { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },
  inputLocked:{
    backgroundColor: colors.lightGray, borderColor: colors.stroke2, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48, justifyContent: 'center',
  },
  inputLockedText: { fontSize: 14, color: colors.bodyGreen, fontWeight: '500' },
  textareaWrap: {
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, padding: 12, minHeight: 90,
  },
  textarea:   { fontSize: 14, color: colors.primary, textAlignVertical: 'top', padding: 0 },

  row2:       { flexDirection: 'row', gap: 10 },
  muted:      { fontSize: 11, color: colors.bodyGreen },

  leaderCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1.5,
    borderRadius: 12, padding: 10,
  },
  leaderName: { fontSize: 13, fontWeight: '700', color: colors.primary },
  grow:       { flex: 1 },

  attRow:     { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  attChip:    { flexDirection: 'row', alignItems: 'center', gap: 4 },
  attChipText:{ fontSize: 12, fontWeight: '700' },

  checkRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.lightGray, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 6,
  },
  checkRowDashed: { backgroundColor: colors.lightGray, borderStyle: 'dashed', justifyContent: 'center' },
  checkRowError:  { backgroundColor: colors.errorBg,  borderColor: '#F3C7C7' },
  checkRowAccent: { backgroundColor: 'rgba(188,233,85,0.12)', borderColor: 'rgba(188,233,85,0.40)' },
  checkRowText:   { flex: 1, fontSize: 13, color: colors.primary },
  tickBox:    { width: 20, height: 20, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  crossBox: {
    width: 20, height: 20, borderRadius: 4,
    backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center',
    borderColor: colors.error, borderWidth: 1.5,
  },
  xBtn:       { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  upChip:     { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },

  subSection: { fontSize: 12, fontWeight: '600', color: colors.primary, marginTop: 12, marginBottom: 6 },
  visitorsHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14, marginBottom: 4 },

  miniSubmit: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },

  satRow:     { flexDirection: 'row', alignItems: 'center', gap: 10 },
  satTrack:   { flex: 1, height: 10, borderRadius: 5, overflow: 'hidden', backgroundColor: colors.lightGray },
  satGradient:{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: colors.accent, opacity: 0.5 },
  satKnob:    { position: 'absolute', top: -3, width: 16, height: 16, borderRadius: 8, backgroundColor: colors.white, borderColor: colors.primary, borderWidth: 3, marginLeft: -8 },
  satVal:     { fontSize: 18, fontWeight: '700', color: colors.primary },
  satButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  satBtn:     { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.lightGray },
  satBtnActive:{ backgroundColor: colors.primary },
  satBtnText: { fontSize: 12, fontWeight: '700', color: colors.bodyGreen },
  satBtnTextActive: { color: colors.accent },

  noMeetHint: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.lightGray, borderRadius: 10,
    paddingVertical: 10, paddingHorizontal: 12, marginTop: 6,
  },

  footer: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth,
  },
  draftBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 8,
    backgroundColor: 'rgba(188,233,85,0.12)',
    borderBottomColor: 'rgba(188,233,85,0.30)', borderBottomWidth: 1,
  },
  draftBannerText:    { fontSize: 12, fontWeight: '600', color: colors.primary },
  draftBannerDiscard: { fontSize: 12, fontWeight: '700', color: colors.error },
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24,
  },
  modalDialog: {
    width: '100%', maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: 18, padding: 20, gap: 10,
  },
  modalTitle:   { fontSize: 16, fontWeight: '700', color: colors.primary, textAlign: 'center' },
  modalBody:    { fontSize: 13, color: colors.bodyGreen, textAlign: 'center', lineHeight: 18 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
});
