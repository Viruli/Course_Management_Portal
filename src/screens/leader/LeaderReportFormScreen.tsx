import React, { useEffect, useRef, useState } from 'react';
import {
  Modal, Platform, Pressable, ScrollView, StyleSheet,
  Text, TextInput, View,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import {
  ArrowLeft, Calendar as CalendarIco, Check, CheckCircle2,
  ChevronDown, Plus, Send, UserPlus, X, Zap,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { DebugPanel } from '../../components/DebugPanel';
import { getCellById, getCellMembers, ApiCellMember } from '../../services/cellGroups';
import { submitCellReport } from '../../services/cellReports';
import { saveCellReportDraft, loadCellReportDraft, clearCellReportDraft } from '../../services/draftStore';
import { ApiError } from '../../services/api';
import { useProfileStore } from '../../store/profileStore';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

/** Generate a UUID v4 (required by X-Idempotency-Key header) */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

interface Props {
  cellId?: string;
  onBack: () => void;
  onSubmit: () => void;
}

interface AttendanceMember {
  uid?:  string;
  name:  string;
}

function ChoiceGroup<T extends string>({
  value, options, onChange, columns = 2,
}: { value: T; options: T[]; onChange: (v: T) => void; columns?: number }) {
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
              flexBasis: `${100 / columns - 2}%`, flexGrow: 1,
              paddingVertical: 10, paddingHorizontal: 12,
              borderRadius: 12, borderWidth: 1.5,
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

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });
}

function pad(n: number) { return n < 10 ? `0${n}` : `${n}`; }

function formatTime(d: Date): string {
  const h = d.getHours(), m = d.getMinutes();
  return `${pad(h)}:${pad(m)}`;
}

export function LeaderReportFormScreen({ cellId, onBack, onSubmit }: Props) {
  const colors    = useColors();
  const styles    = useThemedStyles(createStyles);
  const apiProfile = useProfileStore((s) => s.apiProfile);

  // Logged-in leader name (read-only)
  const leaderName = apiProfile
    ? `${apiProfile.firstName} ${apiProfile.lastName}`.trim()
    : 'Loading…';

  // Cell data (for g12LeaderUid)
  const [g12LeaderUid, setG12LeaderUid] = useState<string | undefined>();

  // Form state
  const today = new Date();
  const [meetDate,       setMeetDate]       = useState(today);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [met,            setMet]            = useState<'Yes' | 'No'>('Yes');
  const [noMeetReason,   setNoMeetReason]   = useState('');
  const [present,        setPresent]        = useState<'Yes' | 'No'>('Yes');
  const [conductedBy,    setConductedBy]    = useState('');
  const [where,          setWhere]          = useState('TCCR');
  const [timeStarted,    setTimeStarted]    = useState(() => {
    const d = new Date(); d.setHours(18, 0, 0); return formatTime(d);
  });
  const [timeEnded,      setTimeEnded]      = useState(() => {
    const d = new Date(); d.setHours(19, 30, 0); return formatTime(d);
  });
  const [language,       setLanguage]       = useState<'English' | 'සිංහල' | 'தமிழ்'>('English');
  const [subject,        setSubject]        = useState<'Sunday Sermon' | 'Other'>('Sunday Sermon');
  const [otherSubject,   setOtherSubject]   = useState('');
  const [cellType,       setCellType]       = useState<'G12' | 'Care' | 'Children' | 'Outreach'>('Care');
  const [satisfaction,   setSatisfaction]   = useState(4);  // 1–6 per API spec
  const [childrenCount,  setChildrenCount]  = useState('0');
  const [contacted,      setContacted]      = useState<'Yes' | 'No' | 'Not yet'>('Yes');
  const [absenteeNotes,  setAbsenteeNotes]  = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [visitor,        setVisitor]        = useState('');
  const [visitors,       setVisitors]       = useState<string[]>([]);

  // Attendance (present/absent from cell roster)
  const [participants, setParticipants] = useState<AttendanceMember[]>([]);
  const [absent,       setAbsent]       = useState<AttendanceMember[]>([]);

  const [submitting,         setSubmitting]         = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [draftBanner,        setDraftBanner]        = useState(false);
  const [debugLines,         setDebugLines]         = useState<string[]>([]);

  const debounceRef    = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idempotencyKey = useRef(generateUUID());

  // Load cell data + member roster
  useEffect(() => {
    if (!cellId) return;
    // Load cell for g12LeaderUid and cell type
    getCellById(cellId).then((r) => {
      const cell = r.data as any;
      if (cell.g12LeaderUid) setG12LeaderUid(cell.g12LeaderUid);
      if (cell.type)         setCellType(
        (cell.type.charAt(0).toUpperCase() + cell.type.slice(1).toLowerCase()) as any,
      );
    }).catch(() => {});

    // Load member roster to pre-populate attendance
    getCellMembers(cellId).then((r) => {
      const raw  = r.data as any;
      const items: any[] = Array.isArray(raw) ? raw : (raw?.items ?? raw?.members ?? []);
      const members: AttendanceMember[] = items.map((m: any) =>
        typeof m === 'string'
          ? { uid: m, name: m.slice(0, 8) }                          // plain UID fallback
          : { uid: m.uid ?? m.id, name: m.displayName ?? m.name ?? '' },
      );
      setParticipants(members);
    }).catch(() => {});
  }, [cellId]);

  // Restore draft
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
      if (d.additionalInfo) setAdditionalInfo(d.additionalInfo);
      setDraftBanner(true);
    }).catch(() => {});
  }, [cellId]);

  const saveDraft = () => {
    if (!cellId) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      saveCellReportDraft(cellId, {
        met, where, language, cellType, satisfaction, visitors, additionalInfo,
      }).catch(() => {});
    }, 2000);
  };

  const onDateChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
      if (event.type === 'set' && selected) setMeetDate(selected);
    } else {
      if (selected) setMeetDate(selected);
    }
  };

  const handleSubmitReport = async (overrideDuplicate = false) => {
    if (!cellId) { toast.error('No cell selected.'); return; }

    const didMeetBool = met === 'Yes';
    const dateStr     = meetDate.toISOString().slice(0, 10);
    const tz          = Intl.DateTimeFormat().resolvedOptions().timeZone;

    // Build ISO datetime strings with date + time
    const buildISO = (timeStr: string) => {
      if (!timeStr) return undefined;
      const [h, m] = timeStr.split(':').map(Number);
      const d = new Date(meetDate);
      d.setHours(h, m, 0, 0);
      return d.toISOString();
    };

    // Build attendance — filter out entries with no usable name (API rejects empty name)
    const attendance = [
      ...participants
        .filter((m) => m.name || m.uid)
        .map((m) => ({
          ...(m.uid ? { userUid: m.uid } : {}),
          name:   m.name || `Member ${m.uid?.slice(0, 6) ?? '?'}`,
          status: 'present' as const,
          isNew:  false,
        })),
      ...absent
        .filter((m) => m.name || m.uid)
        .map((m) => ({
          ...(m.uid ? { userUid: m.uid } : {}),
          name:   m.name || `Member ${m.uid?.slice(0, 6) ?? '?'}`,
          status: 'absent' as const,
          isNew:  false,
        })),
      ...visitors.map((name) => ({ name, status: 'present' as const, isNew: true })),
    ];

    const langCode = language === 'සිංහල' ? 'si' : language === 'தமிழ்' ? 'ta' : 'en';

    // g12LeaderUid is required when didMeet=true; fall back to current user if not loaded
    const resolvedG12Uid = g12LeaderUid ?? apiProfile?.uid ?? '';

    const payload = {
      date:              dateStr,
      didMeet:           didMeetBool,
      noMeetReason:      !didMeetBool ? noMeetReason || undefined : undefined,
      leaderPresent:     didMeetBool ? present === 'Yes' : undefined,
      conductedByIfAbsent: didMeetBool && present === 'No' ? conductedBy || undefined : undefined,
      location:          didMeetBool ? (where || 'TCCR') : undefined,
      timeStarted:       didMeetBool ? buildISO(timeStarted) : undefined,
      timeEnded:         didMeetBool ? buildISO(timeEnded) : undefined,
      language:          didMeetBool ? langCode : undefined,
      subjectDiscussed:  didMeetBool ? (subject === 'Sunday Sermon' ? 'sunday_sermon' : 'other') : undefined,
      otherSubjectReason: didMeetBool && subject === 'Other' ? otherSubject || undefined : undefined,
      cellType:          cellType.toLowerCase(),
      g12LeaderUid:      didMeetBool ? resolvedG12Uid : undefined,
      attendance:        didMeetBool ? attendance : undefined,
      contactedAbsentees: didMeetBool && absent.length > 0
        ? (contacted === 'Yes' ? 'yes' : contacted === 'Not yet' ? 'future' : 'no')
        : undefined,
      absenteeNotes:     absenteeNotes || undefined,
      additionalVisitors: didMeetBool ? visitors.length : undefined,
      childrenCount:     didMeetBool ? (parseInt(childrenCount, 10) || 0) : undefined,
      satisfactionRate:  didMeetBool ? satisfaction : undefined,
      additionalInfo:    additionalInfo || undefined,
    };

    // Debug: log full payload
    const log: string[] = [];
    log.push('=== PAYLOAD ===');
    log.push(JSON.stringify(payload, null, 2).split('\n').slice(0, 30).join('\n'));
    log.push(`g12LeaderUid: ${resolvedG12Uid || 'MISSING!'}`);
    log.push(`attendance[0]: ${JSON.stringify(attendance[0] ?? 'empty')}`);
    setDebugLines(log);
    console.log('[Report] submitting payload:', JSON.stringify(payload, null, 2));

    setSubmitting(true);
    const key = overrideDuplicate ? generateUUID() : idempotencyKey.current;

    try {
      await submitCellReport(cellId, payload as any, key);

      await clearCellReportDraft(cellId);
      toast.success('Report submitted successfully.');
      onSubmit();
    } catch (err) {
      if (err instanceof ApiError) {
        // Show full error in debug card
        const errLog: string[] = [
          '=== ERROR ===',
          `code: ${err.code}`,
          `status: ${err.status}`,
          `message: ${err.message}`,
          `details: ${JSON.stringify(err.details ?? {})}`,
          `requestId: ${err.requestId ?? 'n/a'}`,
        ];
        setDebugLines((prev) => [...prev, ...errLog]);
        console.error('[Report] submit error:', err.code, err.message, err.details);

        if (err.code === 'DUPLICATE_REPORT') {
          setShowDuplicateModal(true);
        } else if (err.code === 'NETWORK_ERROR' || err.code === 'TIMEOUT') {
          if (cellId) saveCellReportDraft(cellId, { met, where, language, cellType, satisfaction, visitors, additionalInfo }).catch(() => {});
          toast.error("Couldn't reach the server. Draft saved — try again later.");
        } else if (err.code === 'VALIDATION_ERROR') {
          const fieldErrors = Object.entries(err.details ?? {})
            .map(([f, v]) => `${f}: ${v}`)
            .join('\n');
          toast.error(`Validation failed:\n${fieldErrors || err.message}`);
        } else {
          toast.error(err.message);
        }
      } else {
        setDebugLines((prev) => [...prev, `=== ERROR ===`, String(err)]);
        console.error('[Report] unexpected error:', err);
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
        subtitle={`${formatDate(meetDate)}`}
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* ── DEBUG CARD — shows payload + errors ───────────────────── */}
        {debugLines.length > 0 && (
          <View style={{ backgroundColor: '#0d1117', borderRadius: 10, padding: 10, marginBottom: 10, gap: 2 }}>
            <Text style={{ fontSize: 9, fontWeight: '700', color: '#BCE955', letterSpacing: 0.6, marginBottom: 4 }}>REPORT SUBMIT DEBUG</Text>
            {debugLines.map((line, i) => (
              <Text key={`dl-${i}`} style={{ fontSize: 9, color: line.startsWith('=== ERROR') || line.includes('MISSING') ? '#f87171' : '#8b949e', fontFamily: 'monospace' }}>
                {line}
              </Text>
            ))}
          </View>
        )}
        {/* ─────────────────────────────────────────────────────────── */}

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

        {didMeet && (
          <View style={styles.tipCard}>
            <View style={styles.tipIco}><Zap size={14} color={colors.brand} /></View>
            <Text style={styles.tipText}>
              Attendance is pre-filled from your cell. Tap ✕ to mark someone absent.
            </Text>
          </View>
        )}

        {/* Section A — About this meeting */}
        <View style={styles.block}>
          <BlockHeader letter="A" title="About this meeting" />

          <Field label="Filed by (auto)">
            <View style={styles.inputLocked}>
              <Text style={styles.inputLockedText}>{leaderName}</Text>
            </View>
          </Field>

          <Field label="Date the cell was held" hint="Tap to change if filing late.">
            <Pressable style={styles.inputWrap} onPress={() => setShowDatePicker(true)}>
              <Text style={styles.input}>{formatDate(meetDate)}</Text>
              <CalendarIco size={16} color={colors.bodyGreen} />
            </Pressable>
          </Field>

          {/* Android date picker */}
          {Platform.OS === 'android' && showDatePicker && (
            <DateTimePicker value={meetDate} mode="date" display="default" onChange={onDateChange} />
          )}

          <Field label="Did your cell meet?">
            <ChoiceGroup value={met} options={['Yes', 'No']} onChange={setMet} />
          </Field>

          {didMeet && (
            <>
              <Field label="Were you (the leader) present?">
                <ChoiceGroup value={present} options={['Yes', 'No']} onChange={setPresent} />
              </Field>
              {present === 'No' && (
                <Field label="Who conducted the cell?" hint="Type their name.">
                  <View style={styles.inputWrap}>
                    <TextInput
                      value={conductedBy}
                      onChangeText={setConductedBy}
                      placeholder="e.g. Tharushi Jayawardena"
                      placeholderTextColor={colors.muted}
                      style={styles.input}
                    />
                  </View>
                </Field>
              )}
            </>
          )}
        </View>

        {/* No-meet block */}
        {!didMeet && (
          <View style={[styles.block, styles.blockWarn]}>
            <BlockHeader letter="!" title="Why didn't it meet?" warn />
            <View style={styles.textareaWrap}>
              <TextInput
                multiline
                numberOfLines={4}
                value={noMeetReason}
                onChangeText={setNoMeetReason}
                placeholder="e.g. Public holiday, leader unavailable…"
                placeholderTextColor={colors.muted}
                style={styles.textarea}
              />
            </View>
            <View style={styles.noMeetHint}>
              <CheckCircle2 size={14} color={colors.successDeep} />
              <Text style={styles.muted}>That's all we need — submit to log this as a no-meet week.</Text>
            </View>
          </View>
        )}

        {didMeet && (
          <>
            {/* Section B — When & where */}
            <View style={styles.block}>
              <BlockHeader letter="B" title="When & where" />
              <Field label="Where was the cell held?">
                <View style={styles.inputWrap}>
                  <TextInput
                    value={where}
                    onChangeText={(t) => { setWhere(t); saveDraft(); }}
                    placeholder="e.g. TCCR, Online, Pastor's home…"
                    placeholderTextColor={colors.muted}
                    style={styles.input}
                  />
                </View>
              </Field>
              <View style={styles.row2}>
                <Field label="Started">
                  <View style={styles.inputWrap}>
                    <TextInput
                      value={timeStarted}
                      onChangeText={setTimeStarted}
                      placeholder="18:00"
                      placeholderTextColor={colors.muted}
                      style={styles.input}
                      keyboardType="numbers-and-punctuation"
                    />
                  </View>
                </Field>
                <Field label="Ended">
                  <View style={styles.inputWrap}>
                    <TextInput
                      value={timeEnded}
                      onChangeText={setTimeEnded}
                      placeholder="19:30"
                      placeholderTextColor={colors.muted}
                      style={styles.input}
                      keyboardType="numbers-and-punctuation"
                    />
                  </View>
                </Field>
              </View>
              <Field label="Language">
                <ChoiceGroup
                  value={language}
                  options={['English', 'සිංහල', 'தமிழ்']}
                  onChange={(v) => { setLanguage(v); saveDraft(); }}
                  columns={3}
                />
              </Field>
            </View>

            {/* Section C — What was discussed */}
            <View style={styles.block}>
              <BlockHeader letter="C" title="What was discussed" />
              <Field label="Subject discussed">
                <ChoiceGroup
                  value={subject}
                  options={['Sunday Sermon', 'Other']}
                  onChange={setSubject}
                />
              </Field>
              {subject === 'Other' && (
                <Field label="Topic">
                  <View style={styles.inputWrap}>
                    <TextInput
                      value={otherSubject}
                      onChangeText={setOtherSubject}
                      placeholder="Describe the topic…"
                      placeholderTextColor={colors.muted}
                      style={styles.input}
                    />
                  </View>
                </Field>
              )}
              <Field label="Cell type">
                <ChoiceGroup
                  value={cellType}
                  options={['G12', 'Care', 'Children', 'Outreach']}
                  onChange={(v) => { setCellType(v); saveDraft(); }}
                />
              </Field>
              <Field label="G12 leader">
                <View style={styles.inputLocked}>
                  <Text style={styles.inputLockedText}>
                    {g12LeaderUid ? `G12 Leader (UID: ${g12LeaderUid.slice(0, 8)}…)` : 'Loading from cell…'}
                  </Text>
                </View>
              </Field>
            </View>

            {/* Section D — Who came */}
            <View style={styles.block}>
              <BlockHeader letter="D" title="Who came" />

              <View style={styles.attRow}>
                <View style={styles.attChip}>
                  <CheckCircle2 size={12} color={colors.successDeep} />
                  <Text style={[styles.attChipText, { color: colors.successDeep }]}>
                    Present · {participants.length}
                  </Text>
                </View>
                <View style={{ flex: 1 }} />
                <View style={styles.attChip}>
                  <X size={12} color={colors.errorDeep} />
                  <Text style={[styles.attChipText, { color: colors.errorDeep }]}>
                    Absent · {absent.length}
                  </Text>
                </View>
              </View>

              {participants.length === 0 && (
                <Text style={[styles.muted, { marginBottom: 8, fontStyle: 'italic' }]}>
                  No members loaded — add walk-ins below.
                </Text>
              )}

              {participants.map((m, i) => (
                <View key={m.uid ?? `p-${i}`} style={styles.checkRow}>
                  <View style={[styles.tickBox, { backgroundColor: colors.successBg }]}>
                    <Check size={12} color={colors.successDeep} strokeWidth={3} />
                  </View>
                  <Text style={styles.checkRowText}>{m.name || m.uid?.slice(0, 8) || 'Member'}</Text>
                  <Pressable style={styles.xBtn} onPress={() => {
                    setParticipants((p) => p.filter((_, j) => j !== i));
                    setAbsent((a) => [...a, m]);
                  }}>
                    <X size={13} color={colors.bodyGreen} strokeWidth={2.5} />
                  </Pressable>
                </View>
              ))}

              <Text style={styles.subSection}>Absent ({absent.length})</Text>
              {absent.map((m, i) => (
                <View key={m.uid ?? `a-${i}`} style={[styles.checkRow, styles.checkRowError]}>
                  <View style={styles.crossBox}>
                    <X size={11} color={colors.error} strokeWidth={3} />
                  </View>
                  <Text style={styles.checkRowText}>{m.name || m.uid?.slice(0, 8) || 'Member'}</Text>
                  <Pressable style={[styles.xBtn, { backgroundColor: colors.successBg }]} onPress={() => {
                    setAbsent((a) => a.filter((_, j) => j !== i));
                    setParticipants((p) => [...p, m]);
                  }}>
                    <Check size={13} color={colors.successDeep} strokeWidth={2.5} />
                  </Pressable>
                </View>
              ))}

              {absent.length > 0 && (
                <Field label="Did you contact absentees?">
                  <ChoiceGroup
                    value={contacted}
                    options={['Yes', 'No', 'Not yet']}
                    onChange={setContacted}
                    columns={3}
                  />
                </Field>
              )}

              <View style={styles.visitorsHead}>
                <UserPlus size={12} color={colors.bodyGreen} />
                <Text style={styles.subSection}>Visitors</Text>
                <Text style={styles.muted}>— not in your cell yet</Text>
              </View>
              {visitors.map((v, i) => (
                <View key={`v-${i}`} style={[styles.checkRow, styles.checkRowAccent]}>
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
                  placeholder="Visitor name — tap + to add"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  onSubmitEditing={() => {
                    const v = visitor.trim();
                    if (v) { setVisitors([...visitors, v]); setVisitor(''); }
                  }}
                />
                <Pressable
                  onPress={() => { const v = visitor.trim(); if (v) { setVisitors([...visitors, v]); setVisitor(''); } }}
                  style={styles.miniSubmit}
                >
                  <Check size={14} color={colors.accent} strokeWidth={3} />
                </Pressable>
              </View>

              <Field label="Children present" hint="Head count only." style={{ marginTop: 14 }}>
                <View style={[styles.inputWrap, { maxWidth: 140 }]}>
                  <TextInput
                    value={childrenCount}
                    onChangeText={setChildrenCount}
                    inputMode="numeric"
                    style={styles.input}
                  />
                </View>
              </Field>
            </View>

            {/* Section E — Wrap-up */}
            <View style={styles.block}>
              <BlockHeader letter="E" title="Wrap-up" />
              <Field label="Satisfaction (1 = poor · 6 = excellent)">
                <View style={styles.satButtons}>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <Pressable
                      key={n}
                      onPress={() => { setSatisfaction(n); saveDraft(); }}
                      style={[styles.satBtn, satisfaction === n && styles.satBtnActive]}
                    >
                      <Text style={[styles.satBtnText, satisfaction === n && styles.satBtnTextActive]}>{n}</Text>
                    </Pressable>
                  ))}
                </View>
              </Field>
              <Field label="Additional notes (optional)">
                <View style={styles.textareaWrap}>
                  <TextInput
                    multiline
                    numberOfLines={3}
                    value={additionalInfo}
                    onChangeText={(t) => { setAdditionalInfo(t); saveDraft(); }}
                    placeholder="Any extra notes about the meeting…"
                    placeholderTextColor={colors.muted}
                    style={styles.textarea}
                  />
                </View>
              </Field>
            </View>

            <DebugPanel tags={['cellReports.submit']} title="Report submit debug" />
          </>
        )}
      </ScrollView>

      {/* iOS date picker modal */}
      {Platform.OS === 'ios' && showDatePicker && (
        <Modal transparent animationType="slide" visible onRequestClose={() => setShowDatePicker(false)}>
          <Pressable style={styles.modalBackdrop} onPress={() => setShowDatePicker(false)}>
            <Pressable style={styles.datePickerSheet}>
              <View style={styles.datePickerHandle} />
              <DateTimePicker value={meetDate} mode="date" display="inline" onChange={onDateChange} themeVariant="light" style={{ width: '100%' }} />
              <Button full onPress={() => setShowDatePicker(false)}>Done</Button>
            </Pressable>
          </Pressable>
        </Modal>
      )}

      {/* Duplicate report modal */}
      <Modal transparent animationType="fade" visible={showDuplicateModal} onRequestClose={() => setShowDuplicateModal(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowDuplicateModal(false)}>
          <Pressable style={styles.modalDialog}>
            <Text style={styles.modalTitle}>Report already exists</Text>
            <Text style={styles.modalBody}>A report for this date already exists. Submit anyway?</Text>
            <View style={styles.modalActions}>
              <Button variant="secondary" style={{ flex: 1 }} onPress={() => setShowDuplicateModal(false)}>Cancel</Button>
              <Button style={{ flex: 1 }} onPress={() => { setShowDuplicateModal(false); handleSubmitReport(true); }}>Submit anyway</Button>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <View style={styles.footer}>
        <Button
          variant="secondary"
          style={{ flex: 1 }}
          onPress={() => {
            if (cellId) saveCellReportDraft(cellId, { met, where, language, cellType, satisfaction, visitors, additionalInfo }).catch(() => {});
            toast.success('Draft saved.');
          }}
        >
          Save draft
        </Button>
        <Button
          variant="primary"
          style={{ flex: 1 }}
          leftIcon={<Send size={16} color={colors.white} />}
          disabled={submitting}
          onPress={() => handleSubmitReport(false)}
        >
          {submitting ? 'Submitting…' : didMeet ? 'Submit report' : 'Submit no-meet'}
        </Button>
      </View>
    </ScreenContainer>
  );
}

function BlockHeader({ letter, title, warn }: { letter: string; title: string; warn?: boolean }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
      <View style={{
        width: 24, height: 24, borderRadius: 12,
        backgroundColor: warn ? colors.warning : colors.primary,
        alignItems: 'center', justifyContent: 'center',
      }}>
        <Text style={{ fontSize: 11, fontWeight: '700', color: warn ? colors.white : colors.accent }}>{letter}</Text>
      </View>
      <Text style={{ fontSize: 14, fontWeight: '700', color: colors.primary }}>{title}</Text>
    </View>
  );
}

function Field({ label, hint, children, style }: { label?: string; hint?: string; children: React.ReactNode; style?: any }) {
  const colors = useColors();
  return (
    <View style={[{ gap: 6, marginBottom: 14 }, style]}>
      {label ? <Text style={{ fontSize: 12, fontWeight: '600', color: colors.bodyGreen }}>{label}</Text> : null}
      {children}
      {hint ? <Text style={{ fontSize: 11, color: colors.muted }}>{hint}</Text> : null}
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:     { padding: 16, paddingBottom: 130 },

  tipCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12,
    backgroundColor: 'rgba(188,233,85,0.10)', borderColor: 'rgba(188,233,85,0.30)', borderWidth: 1, marginBottom: 12,
  },
  tipIco:   { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  tipText:  { flex: 1, fontSize: 12, color: colors.bodyGreen, lineHeight: 17 },

  block: {
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, padding: 14, marginBottom: 12,
  },
  blockWarn: { borderColor: 'rgba(217,119,6,0.30)', backgroundColor: 'rgba(217,119,6,0.04)' },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, height: 48,
  },
  input:           { flex: 1, fontSize: 14, color: colors.primary, padding: 0 },
  inputLocked:     { backgroundColor: colors.lightGray, borderColor: colors.stroke2, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 48, justifyContent: 'center' },
  inputLockedText: { fontSize: 14, color: colors.bodyGreen, fontWeight: '500' },
  textareaWrap:    { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 90 },
  textarea:        { fontSize: 14, color: colors.primary, textAlignVertical: 'top', padding: 0 },

  row2:     { flexDirection: 'row', gap: 10 },
  muted:    { fontSize: 11, color: colors.bodyGreen },

  attRow:      { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  attChip:     { flexDirection: 'row', alignItems: 'center', gap: 4 },
  attChipText: { fontSize: 12, fontWeight: '700' },

  checkRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.lightGray, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 6,
  },
  checkRowError:  { backgroundColor: colors.errorBg, borderColor: '#F3C7C7' },
  checkRowAccent: { backgroundColor: 'rgba(188,233,85,0.12)', borderColor: 'rgba(188,233,85,0.40)' },
  checkRowText:   { flex: 1, fontSize: 13, color: colors.primary },
  tickBox:   { width: 20, height: 20, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  crossBox:  { width: 20, height: 20, borderRadius: 4, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', borderColor: colors.error, borderWidth: 1.5 },
  xBtn:      { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  upChip:    { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },

  subSection:   { fontSize: 12, fontWeight: '600', color: colors.primary, marginTop: 12, marginBottom: 6 },
  visitorsHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14, marginBottom: 4 },
  miniSubmit:   { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },

  satButtons: { flexDirection: 'row', gap: 8 },
  satBtn:     { flex: 1, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.lightGray },
  satBtnActive:     { backgroundColor: colors.primary },
  satBtnText:       { fontSize: 14, fontWeight: '700', color: colors.bodyGreen },
  satBtnTextActive: { color: colors.accent },

  noMeetHint: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.lightGray, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12, marginTop: 6,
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
    backgroundColor: 'rgba(188,233,85,0.12)', borderBottomColor: 'rgba(188,233,85,0.30)', borderBottomWidth: 1,
  },
  draftBannerText:    { fontSize: 12, fontWeight: '600', color: colors.primary },
  draftBannerDiscard: { fontSize: 12, fontWeight: '700', color: colors.error },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'flex-end' },
  modalDialog:   { width: '100%', backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, gap: 10 },
  modalTitle:    { fontSize: 16, fontWeight: '700', color: colors.primary, textAlign: 'center' },
  modalBody:     { fontSize: 13, color: colors.bodyGreen, textAlign: 'center', lineHeight: 18 },
  modalActions:  { flexDirection: 'row', gap: 10, marginTop: 6 },

  datePickerSheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingBottom: 34, paddingHorizontal: 16, alignItems: 'center',
  },
  datePickerHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.stroke, marginVertical: 12 },
});
