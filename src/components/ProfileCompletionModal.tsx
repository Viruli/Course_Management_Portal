// Popup form shown when a member taps "Request student status" but their
// profile is missing required fields. UI only — submit just stores the
// values in profileCompletionStore (in-memory) and invokes onSubmit. The
// caller wires the actual student-request flow after onSubmit resolves.

import React, { useState } from 'react';
import {
  Alert, Image, KeyboardAvoidingView, Modal, Platform,
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import {
  AlertTriangle, Camera, Check, FileText, GraduationCap,
  MapPin, Upload, User, X,
} from 'lucide-react-native';
import { Avatar } from './Avatar';
import { Button } from './Button';
import type { Colors } from '../theme/colors';
import { useColors, useThemedStyles } from '../theme/useThemedStyles';
import {
  useProfileCompletionStore,
  type Gender,
  type QualificationFile,
} from '../store/profileCompletionStore';

export type MissingField = 'photo' | 'gender' | 'address' | 'qualifications';

interface Props {
  visible:     boolean;
  missing:     MissingField[];
  existingPhotoUri?: string | null;
  existingName?:    string;
  onClose:     () => void;
  onSubmit:    () => void;
}

const GENDER_OPTIONS: { id: Gender; label: string }[] = [
  { id: 'male',              label: 'Male'  },
  { id: 'female',            label: 'Female' },
  { id: 'other',             label: 'Other' },
  { id: 'prefer_not_to_say', label: 'Prefer not to say' },
];

export function ProfileCompletionModal({
  visible, missing, existingPhotoUri, existingName, onClose, onSubmit,
}: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const setDraft = useProfileCompletionStore((s) => s.setDraft);

  const [photoUri,           setPhotoUri]           = useState<string | null>(null);
  const [gender,             setGender]             = useState<Gender | null>(null);
  const [address,            setAddress]            = useState('');
  const [qualificationsFile, setQualificationsFile] = useState<QualificationFile | null>(null);

  const needs = (f: MissingField) => missing.includes(f);

  const photoOk          = !needs('photo')          || !!photoUri;
  const genderOk         = !needs('gender')         || !!gender;
  const addressOk        = !needs('address')        || address.trim().length > 0;
  const qualificationsOk = !needs('qualifications') || !!qualificationsFile;
  const canSubmit        = photoOk && genderOk && addressOk && qualificationsOk;

  const handlePickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to choose a profile photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes:    ['images'] as any,
      allowsEditing: true,
      aspect:        [1, 1],
      quality:       0.85,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handlePickQualifications = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type:                  ['application/pdf', 'image/*', 'application/msword',
                              'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      copyToCacheDirectory:  true,
      multiple:              false,
    });
    if (result.canceled || !result.assets?.length) return;
    const asset = result.assets[0];
    setQualificationsFile({
      uri:      asset.uri,
      name:     asset.name,
      size:     asset.size,
      mimeType: asset.mimeType,
    });
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    setDraft({
      photoUri:                      photoUri ?? null,
      gender:                        gender ?? null,
      address:                       address.trim() || null,
      educationalQualificationsFile: qualificationsFile,
    });
    onSubmit();
  };

  const previewUri = photoUri ?? existingPhotoUri ?? undefined;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable style={styles.backdropPress} onPress={onClose}>
          <Pressable style={styles.sheet} onPress={() => {}}>

            {/* Header */}
            <View style={styles.header}>
              <View style={styles.warnIco}>
                <AlertTriangle size={20} color={colors.warning} />
              </View>
              <View style={styles.grow}>
                <Text style={styles.title}>Complete your profile</Text>
                <Text style={styles.sub}>
                  You can't request student status until the fields below are filled in.{' '}
                  <Text style={styles.subEmphasis}>All fields are required.</Text>
                </Text>
              </View>
              <Pressable hitSlop={10} onPress={onClose} style={styles.closeBtn}>
                <X size={18} color={colors.bodyGreen} />
              </Pressable>
            </View>

            <ScrollView
              style={{ maxHeight: 480 }}
              contentContainerStyle={styles.form}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >

              {needs('photo') && (
                <Section
                  Icon={Camera}
                  label="Profile picture"
                  hint="Tap to choose a square photo."
                >
                  <View style={styles.photoRow}>
                    <View style={styles.photoPreview}>
                      {previewUri ? (
                        <Image source={{ uri: previewUri }} style={styles.photoImg} />
                      ) : (
                        <Avatar size={72} name={existingName ?? '?'} />
                      )}
                    </View>
                    <View style={styles.grow}>
                      <Pressable style={styles.photoBtn} onPress={handlePickPhoto}>
                        <Camera size={14} color={colors.brand} />
                        <Text style={styles.photoBtnText}>
                          {photoUri ? 'Replace photo' : 'Choose photo'}
                        </Text>
                      </Pressable>
                      {photoUri && (
                        <Text style={styles.helper}>Photo selected. Submit below to save.</Text>
                      )}
                    </View>
                  </View>
                </Section>
              )}

              {needs('gender') && (
                <Section Icon={User} label="Gender">
                  <View style={styles.optionGrid}>
                    {GENDER_OPTIONS.map((opt) => {
                      const active = gender === opt.id;
                      return (
                        <Pressable
                          key={opt.id}
                          onPress={() => setGender(opt.id)}
                          style={[styles.optionChip, active && styles.optionChipActive]}
                        >
                          <View style={[styles.radio, active && styles.radioActive]}>
                            {active && <Check size={10} color={colors.white} strokeWidth={3} />}
                          </View>
                          <Text style={[styles.optionText, active && styles.optionTextActive]}>
                            {opt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </Section>
              )}

              {needs('address') && (
                <Section Icon={MapPin} label="Address">
                  <TextInput
                    value={address}
                    onChangeText={setAddress}
                    placeholder="Street, city, postal code…"
                    placeholderTextColor={colors.muted}
                    style={[styles.input, styles.inputMulti]}
                    multiline
                    numberOfLines={3}
                  />
                </Section>
              )}

              {needs('qualifications') && (
                <Section
                  Icon={GraduationCap}
                  label="Educational qualifications"
                  hint="Upload your O/L, A/L, Diploma, or any other qualifications here. PDF, image, or Word document."
                >
                  {qualificationsFile ? (
                    <View style={styles.fileCard}>
                      <View style={styles.fileIco}>
                        <FileText size={18} color={colors.primary} />
                      </View>
                      <View style={styles.grow}>
                        <Text style={styles.fileName} numberOfLines={1}>
                          {qualificationsFile.name}
                        </Text>
                        {qualificationsFile.size != null && (
                          <Text style={styles.fileSub}>
                            {formatBytes(qualificationsFile.size)}
                          </Text>
                        )}
                      </View>
                      <Pressable
                        hitSlop={8}
                        onPress={() => setQualificationsFile(null)}
                        style={styles.fileRemove}
                      >
                        <X size={14} color={colors.bodyGreen} />
                      </Pressable>
                    </View>
                  ) : (
                    <Pressable style={styles.uploadBtn} onPress={handlePickQualifications}>
                      <Upload size={16} color={colors.brand} />
                      <Text style={styles.uploadBtnText}>Upload qualifications</Text>
                    </Pressable>
                  )}
                  {qualificationsFile && (
                    <Pressable
                      hitSlop={4}
                      onPress={handlePickQualifications}
                      style={styles.replaceBtn}
                    >
                      <Text style={styles.replaceText}>Replace file</Text>
                    </Pressable>
                  )}
                </Section>
              )}
            </ScrollView>

            {/* Footer */}
            <View style={styles.footer}>
              <Button variant="secondary" style={{ flex: 1 }} onPress={onClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                style={{ flex: 1.4 }}
                onPress={handleSubmit}
                disabled={!canSubmit}
              >
                Save & request
              </Button>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Section({
  Icon, label, hint, children,
}: { Icon: any; label: string; hint?: string; children: React.ReactNode }) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <View style={styles.sectionIco}>
          <Icon size={13} color={colors.primary} />
        </View>
        <Text style={styles.sectionLabel}>
          {label}
          <Text style={styles.required}> *</Text>
        </Text>
      </View>
      {children}
      {hint ? <Text style={styles.helper}>{hint}</Text> : null}
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  backdrop:      { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  backdropPress: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 22, borderTopRightRadius: 22,
    paddingBottom: 8,
  },
  header: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    paddingHorizontal: 20, paddingTop: 18, paddingBottom: 12,
    borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth,
  },
  warnIco: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: colors.warningBg,
    alignItems: 'center', justifyContent: 'center',
  },
  grow:     { flex: 1, minWidth: 0 },
  title:    { fontSize: 16, fontWeight: '700', color: colors.primary, letterSpacing: -0.2 },
  sub:      { fontSize: 12, color: colors.bodyGreen, marginTop: 3, lineHeight: 17 },
  subEmphasis: { color: colors.primary, fontWeight: '700' },
  closeBtn: { padding: 4 },

  form: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 8, gap: 18 },

  section: { gap: 8 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionIco: {
    width: 24, height: 24, borderRadius: 8,
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center',
  },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: colors.primary },
  required:     { color: colors.error, fontWeight: '700' },
  helper:       { fontSize: 11, color: colors.muted, lineHeight: 15 },

  photoRow:     { flexDirection: 'row', alignItems: 'center', gap: 14 },
  photoPreview: {
    width: 72, height: 72, borderRadius: 36, overflow: 'hidden',
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center',
  },
  photoImg:     { width: '100%', height: '100%' },
  photoBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 14, paddingVertical: 9,
    backgroundColor: colors.accent, borderRadius: 9999,
  },
  photoBtnText: { fontSize: 13, fontWeight: '700', color: colors.brand },

  optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optionChip: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 12, paddingVertical: 9,
    borderRadius: 9999,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
  },
  optionChipActive: {
    backgroundColor: 'rgba(188,233,85,0.14)',
    borderColor: colors.primary,
  },
  radio: {
    width: 16, height: 16, borderRadius: 8,
    borderColor: colors.stroke, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center',
  },
  radioActive:    { borderColor: colors.primary, backgroundColor: colors.primary },
  optionText:     { fontSize: 13, fontWeight: '600', color: colors.bodyGreen },
  optionTextActive:{ color: colors.primary },

  input: {
    backgroundColor: colors.lightGray,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: colors.primary,
  },
  inputMulti: { minHeight: 80, textAlignVertical: 'top' },

  uploadBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderColor: colors.primary, borderWidth: 1.5, borderStyle: 'dashed',
    backgroundColor: 'rgba(188,233,85,0.10)',
  },
  uploadBtnText: { fontSize: 14, fontWeight: '700', color: colors.brand },

  fileCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 10,
  },
  fileIco: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  fileName:   { fontSize: 13, fontWeight: '700', color: colors.primary },
  fileSub:    { fontSize: 11, color: colors.bodyGreen, marginTop: 2 },
  fileRemove: { padding: 4 },
  replaceBtn: { alignSelf: 'flex-start', paddingVertical: 2 },
  replaceText:{ fontSize: 12, fontWeight: '600', color: colors.brand, textDecorationLine: 'underline' },

  footer: {
    flexDirection: 'row', gap: 10,
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12,
    borderTopColor: colors.stroke2, borderTopWidth: StyleSheet.hairlineWidth,
  },
});
