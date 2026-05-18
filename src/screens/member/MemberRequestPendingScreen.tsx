import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, Clock, Bell, BookOpen, AlertCircle } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { Badge } from '../../components/Badge';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBack: () => void;
}

const NEXT_STEPS = [
  { Icon: Clock,    title: 'Admin reviews your request', sub: 'Usually within 24 hours',          current: true  },
  { Icon: Bell,     title: "You'll get a notification",  sub: 'Email & in-app',                   current: false },
  { Icon: BookOpen, title: 'Browse and request to enroll', sub: 'Pick a course and a batch',      current: false },
];

export function MemberRequestPendingScreen({ onBack }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  return (
    <ScreenContainer edges={['top']} bg={colors.surface2}>
      <AppBar
        title="Bible School"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Status card */}
        <View style={styles.statusCard}>
          <View style={styles.clockWrap}>
            <Clock size={32} color={colors.warning} />
          </View>
          <Badge tone="warning" icon={<Clock size={11} color={colors.warning} />}>Pending review</Badge>
          <Text style={styles.statusTitle}>Your request is in.</Text>
          <Text style={styles.statusBody}>
            Admin will review your student request shortly. You'll be notified the moment access is granted.
          </Text>
          <View style={styles.submittedRow}>
            <Clock size={12} color={colors.bodyGreen} />
            <Text style={styles.submittedText}>Submitted today, 8:51 AM</Text>
          </View>
        </View>

        {/* Next steps */}
        <Text style={styles.sectionLabel}>What happens next</Text>
        <View style={styles.card}>
          {NEXT_STEPS.map((step, i) => (
            <View
              key={step.title}
              style={[styles.stepRow, i < NEXT_STEPS.length - 1 && styles.stepRowBorder]}
            >
              <View style={[styles.stepIco, step.current && styles.stepIcoActive]}>
                <step.Icon size={18} color={step.current ? colors.primary : colors.bodyGreen} />
              </View>
              <View style={styles.grow}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepSub}>{step.sub}</Text>
              </View>
              {step.current && <Badge tone="success">Now</Badge>}
            </View>
          ))}
        </View>

        {/* Info note */}
        <View style={styles.infoCard}>
          <AlertCircle size={18} color={colors.info} />
          <Text style={styles.infoText}>
            While you wait, you can still{' '}
            <Text style={{ fontWeight: '700', color: colors.primary }}>browse courses</Text>
            {' '}and view what each one covers.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:          { padding: 16, gap: 14, paddingBottom: 100 },
  statusCard: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, padding: 20,
    alignItems: 'center', gap: 10,
  },
  clockWrap: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: colors.warningBg,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 4,
  },
  statusTitle:   { fontSize: 20, fontWeight: '700', color: colors.primary, letterSpacing: -0.4, textAlign: 'center' },
  statusBody:    { fontSize: 13, color: colors.bodyGreen, textAlign: 'center', lineHeight: 19, maxWidth: 280 },
  submittedRow:  { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: colors.lightGray, borderRadius: 9999 },
  submittedText: { fontSize: 11, color: colors.bodyGreen },
  sectionLabel:  { fontSize: 11, fontWeight: '600', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, overflow: 'hidden',
  },
  stepRow:       { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  stepRowBorder: { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  stepIco:       { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  stepIcoActive: { backgroundColor: 'rgba(188,233,85,0.30)' },
  grow:          { flex: 1 },
  stepTitle:     { fontSize: 14, fontWeight: '700', color: colors.primary },
  stepSub:       { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },
  infoCard: {
    flexDirection: 'row', gap: 10, alignItems: 'flex-start',
    backgroundColor: colors.infoBg,
    borderColor: colors.info, borderWidth: 1,
    borderRadius: 14, padding: 14,
  },
  infoText:      { flex: 1, fontSize: 13, color: colors.bodyGreen, lineHeight: 19 },
});
