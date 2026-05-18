import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowRight, Check } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Button } from '../../components/Button';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onContinue: () => void;
}

const LANGS = [
  { code: 'en', label: 'English', sub: 'English' },
  { code: 'si', label: 'සිංහල',  sub: 'Sinhala'  },
  { code: 'ta', label: 'தமிழ்',  sub: 'Tamil'    },
];

export function LanguagePickerScreen({ onContinue }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const [selected, setSelected] = useState('en');

  return (
    <ScreenContainer edges={['top', 'bottom']} contentStyle={styles.content}>
      <View style={styles.top}>
        <View style={styles.mark} />
        <Text style={styles.brandName}>TCCR</Text>
        <Text style={styles.brandSub}>The Christian Centre Rathmalana</Text>
      </View>

      <View style={styles.middle}>
        <Text style={styles.h1}>
          Choose your{' '}
          <Text style={styles.h1Accent}>language</Text>
        </Text>
        <Text style={styles.sub}>You can change this anytime in Profile.</Text>

        <View style={styles.list}>
          {LANGS.map((lang, i) => {
            const active = selected === lang.code;
            const isLast = i === LANGS.length - 1;
            return (
              <Pressable
                key={lang.code}
                onPress={() => setSelected(lang.code)}
                style={[styles.row, !isLast && styles.rowBorder, active && styles.rowActive]}
              >
                <View style={[styles.badge, active && styles.badgeActive]}>
                  <Text style={styles.badgeText}>{lang.label.slice(0, 2)}</Text>
                </View>
                <View style={styles.grow}>
                  <Text style={styles.langName}>{lang.label}</Text>
                  <Text style={styles.langSub}>{lang.sub}</Text>
                </View>
                {active ? <Check size={20} color={colors.primary} strokeWidth={2.5} /> : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <Button
        full
        size="lg"
        rightIcon={<ArrowRight size={18} color={colors.primary} />}
        onPress={onContinue}
      >
        Continue
      </Button>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  content:      { paddingHorizontal: 24, paddingBottom: 32, justifyContent: 'space-between', flex: 1 },
  top:          { alignItems: 'center', paddingTop: 40, gap: 8 },
  mark:         { width: 72, height: 72, borderRadius: 22, backgroundColor: colors.brand, marginBottom: 4 },
  brandName:    { fontSize: 30, fontWeight: '800', color: colors.primary, letterSpacing: -0.5 },
  brandSub:     { fontSize: 11, color: colors.bodyGreen, letterSpacing: 0.8, textTransform: 'uppercase', textAlign: 'center' },
  middle:       { gap: 14 },
  h1:           { fontSize: 26, fontWeight: '700', color: colors.primary, letterSpacing: -0.5 },
  h1Accent:     { color: colors.accent, fontWeight: '700' },
  sub:          { fontSize: 14, color: colors.bodyGreen },
  list:         { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 18, overflow: 'hidden' },
  row:          { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  rowBorder:    { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  rowActive:    { backgroundColor: 'rgba(188,233,85,0.12)' },
  badge:        { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  badgeActive:  { backgroundColor: colors.accent },
  badgeText:    { fontSize: 15, fontWeight: '700', color: colors.primary },
  grow:         { flex: 1 },
  langName:     { fontSize: 15, fontWeight: '700', color: colors.primary },
  langSub:      { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },
});
