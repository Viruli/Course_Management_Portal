import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bell, Play, BookOpen, Users, Award, Send, ChevronRight } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Avatar';
import { IconBtn } from '../../components/IconBtn';
import { Progress } from '../../components/Progress';
import { Stat } from '../../components/Stat';
import { SectionHeader } from '../../components/SectionHeader';
import { listMyEnrollments, enrollmentStatus, ApiEnrollment } from '../../services/studentEnrollments';
import { getCourseProgress, ApiCourseProgress } from '../../services/progress';
import { listCourses, ApiCourse } from '../../services/courses';
import { useProfileStore, fullName } from '../../store/profileStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onContinue: () => void;
  onCourse: (courseId: string) => void;
  onTabChange: (tab: 'home' | 'cells' | 'bible' | 'profile') => void;
  onBell: () => void;
}

const TRACKS = [
  { Icon: BookOpen, label: 'New Believer', color: 'rgba(188,233,85,0.20)' },
  { Icon: Users,    label: 'Discipleship', color: 'rgba(74,222,128,0.15)' },
  { Icon: Award,    label: 'Leadership',   color: 'rgba(253,224,71,0.15)' },
  { Icon: Send,     label: 'Outreach',     color: 'rgba(96,165,250,0.15)' },
];

export function StudentHomeScreen({ onContinue, onCourse, onTabChange, onBell }: Props) {
  const colors     = useColors();
  const styles     = useThemedStyles(createStyles);
  const apiProfile = useProfileStore((s) => s.apiProfile);
  const mockProfile = useProfileStore((s) => s.profiles.student);

  const displayName     = apiProfile
    ? `${apiProfile.firstName} ${apiProfile.lastName}`.trim()
    : fullName(mockProfile);
  const displayPhotoUri = apiProfile?.profilePhotoUrl ?? mockProfile.photoUri;

  const [enrollments,  setEnrollments]  = useState<ApiEnrollment[]>([]);
  const [progressMap,  setProgressMap]  = useState<Record<string, ApiCourseProgress>>({});
  const [titleMap,     setTitleMap]     = useState<Record<string, string>>({});
  const [recommended,  setRecommended]  = useState<ApiCourse[]>([]);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const [enrollRes, courseRes] = await Promise.all([
          listMyEnrollments(),
          listCourses({ limit: 20 }),
        ]);
        if (cancelled) return;

        const raw = enrollRes.data as any;
        const items: ApiEnrollment[] = Array.isArray(raw) ? raw : (raw?.items ?? []);
        const approved = items.filter((e) => enrollmentStatus(e) === 'approved');
        setEnrollments(approved);

        // Course titles for display
        const courseRaw = courseRes.data as any;
        const courseItems: ApiCourse[] = Array.isArray(courseRaw)
          ? courseRaw
          : (courseRaw?.items ?? []);
        const titles: Record<string, string> = {};
        for (const c of courseItems) titles[c.id] = c.title ?? c.id;
        setTitleMap(titles);

        // Courses not enrolled in → recommended
        const enrolledIds = new Set(approved.map((e) => e.courseId));
        setRecommended(courseItems.filter((c) => !enrolledIds.has(c.id)).slice(0, 2));

        // Fetch progress for each approved enrollment
        const progResults = await Promise.allSettled(
          approved.map((e) => getCourseProgress(e.courseId)),
        );
        if (cancelled) return;
        const pmap: Record<string, ApiCourseProgress> = {};
        progResults.forEach((r, i) => {
          if (r.status === 'fulfilled') pmap[approved[i].courseId] = r.value.data;
        });
        setProgressMap(pmap);
      } catch { /* silent — screen stays empty */ }
      finally { if (!cancelled) setLoading(false); }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const inProgress = enrollments.filter((e) => {
    const p = progressMap[e.courseId];
    return p && p.completionPercent > 0 && p.completionPercent < 100;
  });

  // Most-recently-accessed enrollment for the continue card
  const continueEnrollment = inProgress[0] ?? enrollments[0] ?? null;
  const continueProgress   = continueEnrollment ? progressMap[continueEnrollment.courseId] : null;
  const continueTitle      = continueEnrollment
    ? (titleMap[continueEnrollment.courseId] ?? 'Continue learning')
    : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.pageBg }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <SafeAreaView edges={['top']} style={styles.hero}>
          <View style={styles.heroGlow} pointerEvents="none" />
          <View style={styles.titleBar}>
            <Text style={styles.brand}>TCCR</Text>
            <View style={styles.titleBarActions}>
              <IconBtn dark onPress={onBell}>
                <Bell size={18} color={colors.white} />
              </IconBtn>
              <Pressable onPress={() => onTabChange('profile')} style={styles.avatarBtn}>
                <Avatar size={36} name={displayName} variant="lime" photoUri={displayPhotoUri ?? undefined} />
              </Pressable>
            </View>
          </View>

          <Text style={styles.h1}>
            Ready to <Text style={{ color: colors.accent }}>keep going?</Text>
          </Text>
          <Text style={styles.heroSub}>Bible School · TCCR</Text>

          {/* Continue card */}
          {loading ? (
            <View style={styles.resume}>
              <ActivityIndicator color={colors.accent} />
            </View>
          ) : continueTitle ? (
            <Pressable
              onPress={() => continueEnrollment && onCourse(continueEnrollment.courseId)}
              style={styles.resume}
            >
              <View style={styles.playWrap}>
                <Play size={22} color={colors.accent} strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.resumeEyebrow}>CONTINUE LEARNING</Text>
                <Text style={styles.resumeTitle} numberOfLines={1}>{continueTitle}</Text>
                <Text style={styles.resumeNum}>
                  {continueProgress ? `${Math.round(continueProgress.completionPercent)}% complete` : 'In progress'}
                </Text>
                {continueProgress && (
                  <View style={{ marginTop: 6 }}>
                    <Progress pct={continueProgress.completionPercent} onDark showLabel={false} />
                  </View>
                )}
              </View>
            </Pressable>
          ) : (
            <Pressable onPress={() => onTabChange('bible')} style={styles.resume}>
              <View style={styles.playWrap}>
                <BookOpen size={22} color={colors.accent} strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.resumeEyebrow}>GET STARTED</Text>
                <Text style={styles.resumeTitle}>Browse Bible School courses</Text>
              </View>
            </Pressable>
          )}
        </SafeAreaView>

        <View style={styles.body}>
          {/* Stats */}
          <View style={styles.statsRow}>
            <Stat icon="BookOpen" label="Enrolled"  value={enrollments.length} />
            <Stat icon="BookOpen" label="In Progress" value={inProgress.length} />
            <Stat icon="BookOpen" label="Completed"
              value={enrollments.filter((e) => {
                const p = progressMap[e.courseId];
                return p && p.completionPercent >= 100;
              }).length}
            />
          </View>

          {/* Cell group quick link */}
          <Pressable onPress={() => onTabChange('cells')} style={styles.cellCard}>
            <View style={styles.cellIco}>
              <Users size={18} color={colors.primary} />
            </View>
            <View style={styles.cellBody}>
              <Text style={styles.cellTitle}>My Cell Group</Text>
              <Text style={styles.cellSub}>Tap to view your cell</Text>
            </View>
            <ChevronRight size={16} color={colors.bodyGreen} />
          </Pressable>

          {/* In progress courses */}
          {inProgress.length > 0 && (
            <View style={{ gap: 12 }}>
              <SectionHeader title="In progress" actionLabel="View all" onAction={() => onTabChange('bible')} />
              {inProgress.slice(0, 3).map((e) => {
                const p     = progressMap[e.courseId];
                const title = titleMap[e.courseId] ?? 'Course';
                return (
                  <Pressable key={e.id} style={styles.courseRow} onPress={() => onCourse(e.courseId)}>
                    <View style={styles.courseIco}>
                      <BookOpen size={18} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={styles.courseTitle} numberOfLines={1}>{title}</Text>
                      {p && (
                        <Progress pct={p.completionPercent} showLabel={false} />
                      )}
                    </View>
                    <ChevronRight size={14} color={colors.bodyGreen} />
                  </Pressable>
                );
              })}
            </View>
          )}

          {/* Browse by track */}
          <View style={{ gap: 12 }}>
            <SectionHeader title="Browse by track" />
            <View style={styles.trackGrid}>
              {TRACKS.map((t) => (
                <Pressable
                  key={t.label}
                  onPress={() => onTabChange('bible')}
                  style={[styles.trackItem, { backgroundColor: t.color }]}
                >
                  <View style={styles.trackIco}>
                    <t.Icon size={16} color={colors.primary} />
                  </View>
                  <Text style={styles.trackLabel}>{t.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Recommended */}
          {recommended.length > 0 && (
            <View style={{ gap: 12 }}>
              <SectionHeader title="Recommended for you" actionLabel="View all" onAction={() => onTabChange('bible')} />
              {recommended.map((c) => (
                <Pressable key={c.id} style={styles.courseRow} onPress={() => onCourse(c.id)}>
                  <View style={styles.courseIco}>
                    <BookOpen size={18} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.courseTitle} numberOfLines={1}>{c.title}</Text>
                    <Text style={styles.courseSub} numberOfLines={1}>{c.description ?? ''}</Text>
                  </View>
                  <ChevronRight size={14} color={colors.bodyGreen} />
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  hero: {
    backgroundColor: colors.brand,
    paddingHorizontal: 16, paddingBottom: 24,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute', top: -40, right: -60,
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(188,233,85,0.10)',
  },
  titleBar:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4, marginBottom: 18 },
  brand:           { fontSize: 22, fontWeight: '800', color: colors.white, letterSpacing: -0.4 },
  titleBarActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatarBtn:       { borderRadius: 9999, overflow: 'hidden' },
  h1:              { color: colors.white, fontSize: 22, fontWeight: '700', letterSpacing: -0.5 },
  heroSub:         { color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 6 },
  resume: {
    marginTop: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.10)', borderWidth: 1,
    borderRadius: 16, padding: 12, minHeight: 64,
    flexDirection: 'row', gap: 12, alignItems: 'center',
  },
  playWrap: {
    width: 52, height: 52, borderRadius: 14,
    backgroundColor: 'rgba(188,233,85,0.14)',
    alignItems: 'center', justifyContent: 'center',
  },
  resumeEyebrow: { fontSize: 10, color: colors.accent, fontWeight: '700', letterSpacing: 0.6 },
  resumeTitle:   { fontSize: 14, fontWeight: '700', color: colors.white, marginTop: 2 },
  resumeNum:     { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },

  body:     { padding: 16, gap: 20, paddingBottom: 24 },
  statsRow: { flexDirection: 'row', gap: 8 },

  cellCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, padding: 12,
  },
  cellIco: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: 'rgba(188,233,85,0.20)',
    alignItems: 'center', justifyContent: 'center',
  },
  cellBody:  { flex: 1 },
  cellTitle: { fontSize: 14, fontWeight: '700', color: colors.primary },
  cellSub:   { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },

  courseRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, padding: 12,
  },
  courseIco: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center',
  },
  courseTitle: { fontSize: 13, fontWeight: '700', color: colors.primary },
  courseSub:   { fontSize: 11, color: colors.bodyGreen },

  trackGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  trackItem: {
    width: '47%',
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 14, paddingVertical: 14, paddingHorizontal: 12, gap: 8,
  },
  trackIco:   { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.40)', alignItems: 'center', justifyContent: 'center' },
  trackLabel: { fontSize: 13, fontWeight: '700', color: colors.primary },
});
