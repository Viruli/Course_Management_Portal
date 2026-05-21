import React, { useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { ArrowLeft, Flag, Star } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { Button } from '../../components/Button';
import { IconBtn } from '../../components/IconBtn';
import { SectionHeader } from '../../components/SectionHeader';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBack: () => void;
}

type CellRole = 'g12' | 'leader';

interface NewMemberDraft {
  firstName: string;
  lastName:  string;
  email:     string;
  phone:     string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateDraft(d: NewMemberDraft): string | null {
  if (!d.firstName.trim()) return 'First name is required.';
  if (!d.lastName.trim())  return 'Last name is required.';
  if (!d.email.trim())     return 'Email is required.';
  if (!EMAIL_RE.test(d.email.trim())) return 'Enter a valid email address.';
  return null;
}

export function AddNewMemberScreen({ onBack }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [draft, setDraft] = useState<NewMemberDraft>({
    firstName: '', lastName: '', email: '', phone: '',
  });
  const [submittingRole, setSubmittingRole] = useState<CellRole | null>(null);
  const [error, setError] = useState('');

  const updateField = <K extends keyof NewMemberDraft>(key: K, value: NewMemberDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const handlePromote = async (role: CellRole) => {
    const validationError = validateDraft(draft);
    if (validationError) { setError(validationError); return; }

    setSubmittingRole(role);
    setError('');
    try {
      // The invite-new-member endpoint is not yet provided by the backend (see
      // .claude/_notes/admin-api-gaps-2026-05-19.md). When that endpoint lands,
      // the call will look like:
      //
      //   await inviteMember({
      //     firstName: draft.firstName.trim(),
      //     lastName:  draft.lastName.trim(),
      //     email:     draft.email.trim(),
      //     phone:     draft.phone.trim() || undefined,
      //     role,
      //   });
      //
      // For now we surface a clear placeholder and keep the form fully
      // validated so the wire-up is a one-line change later.
      await new Promise((resolve) => setTimeout(resolve, 400));
      const roleLabel = role === 'g12' ? 'G12 Leader' : 'Leader';
      toast.info(`Invite for ${draft.firstName.trim()} (${roleLabel}) — backend endpoint not yet available.`);
      onBack();
    } catch {
      setError('Could not send invite. Please try again.');
    } finally {
      setSubmittingRole(null);
    }
  };

  const isSubmitting = submittingRole !== null;

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Add new member"
        subtitle="Invite + promote in one step"
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
        trailing={
          <Pressable onPress={onBack} hitSlop={8}>
            <Text style={styles.cancelBtn}>Cancel</Text>
          </Pressable>
        }
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Member details */}
          <SectionHeader title="Member details" />
          <View style={styles.card}>
            <View style={styles.row2}>
              <Field label="First name *">
                <TextInput
                  value={draft.firstName}
                  onChangeText={(v) => updateField('firstName', v)}
                  placeholder="Maya"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  autoCapitalize="words"
                  autoCorrect={false}
                  editable={!isSubmitting}
                />
              </Field>
              <Field label="Last name *">
                <TextInput
                  value={draft.lastName}
                  onChangeText={(v) => updateField('lastName', v)}
                  placeholder="Rodrigo"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  autoCapitalize="words"
                  autoCorrect={false}
                  editable={!isSubmitting}
                />
              </Field>
            </View>

            <Field label="Email *" hint="An invite will be sent to this address.">
              <TextInput
                value={draft.email}
                onChangeText={(v) => updateField('email', v)}
                placeholder="maya@example.com"
                placeholderTextColor={colors.muted}
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSubmitting}
              />
            </Field>

            <Field label="Phone (optional)">
              <TextInput
                value={draft.phone}
                onChangeText={(v) => updateField('phone', v)}
                placeholder="+94 77 123 4567"
                placeholderTextColor={colors.muted}
                style={styles.input}
                keyboardType="phone-pad"
                editable={!isSubmitting}
              />
            </Field>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Promote buttons — each acts as the submit + chosen-role action */}
          <SectionHeader title="Add as" />
          <Text style={styles.helper}>
            Choose the role to assign. The new member will receive an invite by email and join with this role.
          </Text>

          <View style={styles.buttonStack}>
            <Button
              full size="lg"
              leftIcon={
                submittingRole === 'g12'
                  ? <ActivityIndicator size="small" color={colors.white} />
                  : <Star size={16} color={colors.white} />
              }
              disabled={isSubmitting}
              onPress={() => handlePromote('g12')}
            >
              {submittingRole === 'g12' ? 'Sending invite…' : 'Promote to G12 Leader'}
            </Button>

            <Button
              variant="secondary" full size="lg"
              leftIcon={
                submittingRole === 'leader'
                  ? <ActivityIndicator size="small" color={colors.primary} />
                  : <Flag size={16} color={colors.primary} />
              }
              disabled={isSubmitting}
              onPress={() => handlePromote('leader')}
            >
              {submittingRole === 'leader' ? 'Sending invite…' : 'Promote to Leader'}
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

function Field({
  label, hint, children,
}: {
  label: string; hint?: string; children: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={{ gap: 6, flex: 1 }}>
      <Text style={{ fontSize: 12, fontWeight: '600', color: colors.bodyGreen }}>{label}</Text>
      {children}
      {hint ? <Text style={{ fontSize: 11, color: colors.muted }}>{hint}</Text> : null}
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body: { padding: 16, gap: 12, paddingBottom: 40 },
  cancelBtn: { fontSize: 12, fontWeight: '700', color: colors.bodyGreen, paddingHorizontal: 6 },

  card: {
    padding: 14, gap: 12,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 16,
  },
  row2: { flexDirection: 'row', gap: 10 },

  input: {
    backgroundColor: colors.lightGray,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 12,
    paddingHorizontal: 14, height: 46,
    fontSize: 14, color: colors.primary,
  },

  errorBox: {
    backgroundColor: colors.errorBg,
    borderColor: colors.error, borderWidth: 1, borderRadius: 12,
    padding: 12,
  },
  errorText: { fontSize: 13, color: colors.error, fontWeight: '600' },

  helper: { fontSize: 12, color: colors.bodyGreen, lineHeight: 17 },
  buttonStack: { gap: 10, marginTop: 4 },
});
