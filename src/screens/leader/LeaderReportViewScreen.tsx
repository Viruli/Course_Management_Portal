import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, Check, Clock, MoreVertical } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { getCellReport, ApiCellReportDetail } from '../../services/cellReports';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  cellId?:   string;
  reportId?: string;
  onBack:    () => void;
}

export function LeaderReportViewScreen({ cellId, reportId, onBack }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [report,  setReport]  = useState<ApiCellReportDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!cellId || !reportId) { setLoading(false); return; }
    let cancelled = false;
    getCellReport(cellId, reportId).then((r) => {
      if (!cancelled) { setReport(r.data); setLoading(false); }
    }).catch((err) => {
      if (cancelled) return;
      setLoading(false);
      if (err instanceof ApiError) toast.error(err.message);
      else toast.error('Failed to load report.');
      onBack();
    });
    return () => { cancelled = true; };
  }, [cellId, reportId]);

  const present = report?.attendance?.filter((a) => a.status === 'present') ?? [];
  const absent  = report?.attendance?.filter((a) => a.status === 'absent')  ?? [];
  const dateStr = report?.date ? new Date(report.date).toDateString() : '—';
  const filedAt = report?.createdAt ? new Date(report.createdAt).toLocaleString() : '—';

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Cell report"
        subtitle={report ? `${report.cellType ?? 'Care'} · ${dateStr}` : 'Loading…'}
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={<IconBtn><MoreVertical size={18} color={colors.primary} /></IconBtn>}
      />

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          {/* Hero summary */}
          <View style={styles.hero}>
            <View style={styles.heroGlow} pointerEvents="none" />
            <View style={styles.heroRow}>
              <View style={styles.heroBadge}><Text style={styles.heroBadgeText}>Submitted</Text></View>
              <View style={{ flex: 1 }} />
              <Text style={styles.heroId}>{report?.id?.slice(0, 8) ?? '—'}</Text>
            </View>
            <Text style={styles.heroH}>{present.length}/{present.length + absent.length} present</Text>
            <Text style={styles.heroSub}>
              {report?.timeStarted ?? '—'}{report?.timeEnded ? ` – ${report.timeEnded}` : ''}{report?.location ? ` · ${report.location}` : ''}
            </Text>
            <View style={styles.statsRow}>
              <View style={styles.statTile}><Text style={styles.statN}>{present.length}</Text><Text style={styles.statL}>Present</Text></View>
              <View style={styles.statTile}><Text style={styles.statN}>{absent.length}</Text><Text style={styles.statL}>Absent</Text></View>
              <View style={styles.statTile}>
                <Text style={styles.statN}>{report?.satisfactionRate != null ? `${report.satisfactionRate}/5` : '—'}</Text>
                <Text style={styles.statL}>Satisfaction</Text>
              </View>
            </View>
          </View>

          <View style={styles.sectionHead}><SectionHeader title="Subject" /></View>
          <View style={styles.card}>
            <View style={styles.pillRow}>
              {report?.subjectDiscussed ? <View style={styles.pill}><Text style={styles.pillText}>{report.subjectDiscussed}</Text></View> : null}
              {report?.cellType  ? <View style={styles.pill}><Text style={styles.pillText}>{report.cellType}</Text></View>  : null}
              {report?.language  ? <View style={styles.pill}><Text style={styles.pillText}>{report.language}</Text></View>  : null}
            </View>
            {report?.otherSubjectReason ? <Text style={styles.cardTitle}>{report.otherSubjectReason}</Text> : null}
          </View>

          {present.length > 0 && (
            <>
              <View style={styles.sectionHead}><SectionHeader title={`Participants (${present.length})`} /></View>
              <View style={styles.listCard}>
                {present.map((m, i) => (
                  <View key={m.name + i} style={[styles.listRow, i < present.length - 1 && styles.listRowBorder]}>
                    <Avatar size={30} name={m.name} />
                    <View style={styles.grow}><Text style={styles.cardTitle}>{m.name}</Text></View>
                    <Badge tone="success" icon={<Check size={10} color={colors.successDeep} strokeWidth={3} />}>Present</Badge>
                  </View>
                ))}
              </View>
            </>
          )}

          {absent.length > 0 && (
            <>
              <View style={styles.sectionHead}><SectionHeader title={`Absent (${absent.length})`} /></View>
              <View style={styles.listCard}>
                {absent.map((m, i) => (
                  <View key={m.name + i} style={[styles.listRow, i < absent.length - 1 && styles.listRowBorder]}>
                    <Avatar size={30} name={m.name} variant="default" />
                    <View style={styles.grow}><Text style={styles.cardTitle}>{m.name}</Text></View>
                    <Badge tone="warning" icon={<Clock size={10} color={colors.warning} />}>Absent</Badge>
                  </View>
                ))}
              </View>
            </>
          )}

          {report?.additionalInfo ? (
            <>
              <View style={styles.sectionHead}><SectionHeader title="Notes" /></View>
              <View style={styles.card}>
                <Text style={styles.notes}>{report.additionalInfo}</Text>
              </View>
            </>
          ) : null}

          <View style={[styles.card, { flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
            <Clock size={14} color={colors.bodyGreen} />
            <Text style={styles.muted}>Filed on {filedAt}</Text>
          </View>
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:        { padding: 16, gap: 10, paddingBottom: 100 },
  sectionHead: { marginTop: 6, marginBottom: 2 },

  hero: {
    backgroundColor: colors.brand,
    padding: 16, borderRadius: 16,
    overflow: 'hidden',
  },
  heroGlow:    { position: 'absolute', top: -40, right: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(188,233,85,0.10)' },
  heroRow:     { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  heroBadge:   { backgroundColor: colors.accent, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999 },
  heroBadgeText:{ fontSize: 11, fontWeight: '700', color: colors.primary },
  heroId:      { fontSize: 11, color: 'rgba(255,255,255,0.6)', letterSpacing: 0.4 },
  heroH:       { fontSize: 18, fontWeight: '700', color: colors.white, letterSpacing: -0.3 },
  heroSub:     { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  statsRow:    { flexDirection: 'row', gap: 8, marginTop: 12 },
  statTile: {
    flex: 1, padding: 10, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.10)', borderWidth: 1,
  },
  statN:       { fontSize: 16, fontWeight: '700', color: colors.white },
  statL:       { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },

  card: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, padding: 14, gap: 6,
  },
  cardTitle:   { fontSize: 13, fontWeight: '700', color: colors.primary },
  muted:       { fontSize: 11, color: colors.bodyGreen },
  notes:       { fontSize: 13, color: colors.primary, lineHeight: 20 },

  pillRow:     { flexDirection: 'row', gap: 6, marginBottom: 4 },
  pill:        { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 9999, backgroundColor: colors.lightGray },
  pillText:    { fontSize: 11, fontWeight: '600', color: colors.primary },

  listCard:    { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  listRow:     { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  listRowBorder:{ borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  grow:        { flex: 1, minWidth: 0 },
});
