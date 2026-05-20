import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, CheckCircle } from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { resetPassword, verifyPasswordResetOtp } from '../../services/auth';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBack: () => void;
  initialEmail?: string;
}

const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Step = 'email' | 'otp' | 'done';

export function PasswordResetScreen({ onBack, initialEmail = '' }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [step,      setStep]      = useState<Step>('email');
  const [email,     setEmail]     = useState(initialEmail);
  const [otp,       setOtp]       = useState('');
  const [sending,   setSending]   = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [blurred,   setBlurred]   = useState(false);
  const [otpError,  setOtpError]  = useState<string | null>(null);

  const emailValid     = EMAIL_RULE.test(email.trim());
  const showEmailError = blurred && email.trim().length > 0 && !emailValid;

  // Step 1: send OTP
  const handleSendOtp = async () => {
    if (!emailValid || sending) return;
    setSending(true);
    try {
      await resetPassword(email.trim());
      setStep('otp');
    } catch (err) {
      if (err instanceof ApiError && (err.code === 'NETWORK_ERROR' || err.code === 'TIMEOUT')) {
        toast.error("Couldn't reach the server. Check your connection.");
      } else {
        toast.error('Something went wrong. Please try again.');
      }
    } finally {
      setSending(false);
    }
  };

  // Step 2: verify OTP
  const handleVerifyOtp = async () => {
    if (otp.trim().length !== 6 || verifying) return;
    setVerifying(true);
    setOtpError(null);
    try {
      await verifyPasswordResetOtp(email.trim(), otp.trim());
      setStep('done');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === 'INVALID_OTP')       setOtpError('The code you entered is incorrect.');
        else if (err.code === 'OTP_EXPIRED')  setOtpError('This code has expired. Request a new one.');
        else if (err.code === 'OTP_MAX_ATTEMPTS') setOtpError('Too many attempts. Please request a new code.');
        else if (err.code === 'NETWORK_ERROR' || err.code === 'TIMEOUT')
          toast.error("Couldn't reach the server. Check your connection.");
        else toast.error(err.message);
      } else {
        toast.error('Something went wrong. Please try again.');
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = () => {
    setOtp('');
    setOtpError(null);
    setStep('email');
  };

  return (
    <ScreenContainer edges={['top', 'bottom']} contentStyle={{ flex: 1 }}>
      <AppBar
        transparent
        leading={<IconBtn onPress={onBack}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />
      <View style={styles.body}>
        <Text style={styles.brand}>TCCR</Text>
        <Text style={styles.h1}>
          Reset your <Text style={styles.h1Soft}>password.</Text>
        </Text>

        {/* Step 1 — Enter email */}
        {step === 'email' && (
          <>
            <Text style={styles.sub}>
              Enter the email address you registered with and we'll send you a verification code.
            </Text>
            <View style={styles.fields}>
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                onBlur={() => setBlurred(true)}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
              {showEmailError ? (
                <Text style={styles.errorText}>Enter a valid email address.</Text>
              ) : null}
            </View>
          </>
        )}

        {/* Step 2 — Enter OTP */}
        {step === 'otp' && (
          <>
            <Text style={styles.sub}>
              We sent a 6-digit code to {email.trim()}. Enter it below.
            </Text>
            <View style={styles.fields}>
              <Input
                label="Verification code"
                value={otp}
                onChangeText={(t) => { setOtp(t.replace(/\D/g, '').slice(0, 6)); setOtpError(null); }}
                placeholder="6-digit code"
                keyboardType="number-pad"
                autoCorrect={false}
              />
              {otpError ? <Text style={styles.errorText}>{otpError}</Text> : null}
              {(otpError?.includes('expired') || otpError?.includes('attempts')) ? (
                <Button variant="secondary" size="sm" onPress={handleResend}>
                  Resend code
                </Button>
              ) : null}
            </View>
          </>
        )}

        {/* Step 3 — Done */}
        {step === 'done' && (
          <View style={styles.confirmation}>
            <CheckCircle size={40} color={colors.success} />
            <Text style={styles.confirmTitle}>Check your email</Text>
            <Text style={styles.confirmBody}>
              A password reset link has been sent to {email.trim()}. Check your inbox and spam folder.
            </Text>
          </View>
        )}

        <View style={styles.actions}>
          {step === 'email' && (
            <Button full size="lg" disabled={sending || !emailValid} onPress={handleSendOtp}>
              {sending ? 'Sending…' : 'Send code'}
            </Button>
          )}
          {step === 'otp' && (
            <Button full size="lg" disabled={verifying || otp.trim().length !== 6} onPress={handleVerifyOtp}>
              {verifying ? 'Verifying…' : 'Verify code'}
            </Button>
          )}
          {step === 'done' && (
            <Button full size="lg" variant="secondary" onPress={onBack}>
              Back to sign in
            </Button>
          )}
        </View>
      </View>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:         { flex: 1, paddingHorizontal: 24, paddingBottom: 24, justifyContent: 'space-between' },
  brand:        { fontSize: 22, fontWeight: '800', color: colors.primary, letterSpacing: -0.4 },
  h1:           { fontSize: 26, fontWeight: '700', color: colors.primary, marginTop: 22, letterSpacing: -0.6 },
  h1Soft:       { color: colors.bodyGreen, fontWeight: '600' },
  sub:          { fontSize: 14, color: colors.bodyGreen, marginTop: 6 },
  fields:       { marginTop: 24, gap: 8 },
  errorText:    { fontSize: 12, color: colors.error, fontWeight: '600', marginTop: -4 },
  confirmation: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 8 },
  confirmTitle: { fontSize: 20, fontWeight: '700', color: colors.primary, textAlign: 'center' },
  confirmBody:  { fontSize: 14, color: colors.bodyGreen, textAlign: 'center', lineHeight: 22 },
  actions:      { gap: 12, paddingTop: 14 },
});
