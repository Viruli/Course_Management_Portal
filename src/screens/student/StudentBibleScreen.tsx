import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import {
  Play, BookOpen, Layers, Search, Check, Flame, CheckCircle2, Clock, GraduationCap,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { SearchField } from '../../components/SearchField';
import { Progress } from '../../components/Progress';
import { EmptyState } from '../../components/EmptyState';
import { COURSES, LESSON } from '../../data/mock';
import { listCourses, ApiCourse } from '../../services/courses';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import { shadows } from '../../theme/colors';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';
import type { Course } from '../../data/types';

type SubTab   = 'continue' | 'mine' | 'browse';
type MineTab  = 'progress' | 'enrolled' | 'done';

interface Props {
  onCourse: (c: Course | string) => void;
  onContinue: () => void;
}

export function StudentBibleScreen({ onCourse, onContinue }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [tab,     setTab]     = useState<SubTab>('continue');
  const [mineTab, setMineTab] = useState<MineTab>('progress');

  // ── Browse API state ──────────────────────────────────────────────────────
  const [courses, setCourses] = useState<ApiCourse[]>([]);
  const [loading, setLoading] = useState(false);
  const [q,       setQ]       = useState('');

  useEffect(() => {
    if (tab !== 'browse') return;
    let cancelled = false;
    setLoading(true);
    listCourses({ limit: 20 })
      .then((r)  => { if (!cancelled) setCourses(r.data.items); })
      .catch((err) => {
        if (!cancelled) {
          if (err instanceof ApiError && err.code === 'NETWORK_ERROR') {
            toast.error("Couldn't reach the server. Check your connection.");
          } else {
            toast.error('Failed to load courses.');
          }
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [tab]);

  const filteredCourses = courses.filter((c) =>
    !q || c.title.toLowerCase().includes(q.toLowerCase()),
  );

  // Course buckets (mock data)
  const inProgressCourses = COURSES.filter((c) => c.progress > 0 && c.progress < 100);
  const enrolledCourses   = COURSES.filter((c) => c.progress === 0);
  const doneCourses       = COURSES.filter((c) => c.progress === 100);

  const MINE_TABS: { id: MineTab; label: string; count: number; Icon: any }[] = [
    { id: 'progress', label: 'In Progress', count: inProgressCourses.length, Icon: Clock         },
    { id: 'enrolled', label: 'Enrolled',    count: enrolledCourses.length,   Icon: GraduationCap },
    { id: 'done',     label: 'Done',        count: doneCourses.length,        Icon: CheckCircle2  },
  ];

  const mineCourses =
    mineTab === 'progress' ? inProgressCourses :
    mineTab === 'enrolled' ? enrolledCourses   : doneCourses;

  const SUB_TABS: { id: SubTab; label: string }[] = [
    { id: 'continue', label: 'Continue'    },
    { id: 'mine',     label: 'My Learning' },
    { id: 'browse',   label: 'Browse'      },
  ];

  return (
    <ScreenContainer edges={['top']} bg={colors.surface2}>
      <AppBar
        title="Bible School"
        trailing={
          <IconBtn onPress={() => toast.info('Search coming soon.')}>
            <Search size={18} color={colors.primary} />
          </IconBtn>
        }
      />

      {/* Top segment bar: Continue | My Learning | Browse */}
      <View style={styles.segBar}>
        {SUB_TABS.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => setTab(t.id)}
            style={[styles.seg, tab === t.id && styles.segActive]}
          >
            <Text style={[styles.segLabel, tab === t.id && styles.segLabelActive]}>
              {t.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* ── Continue tab ─────────────────────────────────────────────────── */}
      {tab === 'continue' && (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <Pressable onPress={onContinue} style={styles.resumeCard}>
            <View style={styles.resumeGlow} pointerEvents="none" />
            <View style={styles.playWrap}>
              <Play size={22} color={colors.accent} strokeWidth={2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.resumeEyebrow}>CONTINUE LEARNING</Text>
              <Text style={styles.resumeTitle} numberOfLines={1}>{LESSON.title}</Text>
              <Text style={styles.resumeNum}>{LESSON.number}</Text>
              <View style={styles.resumeBar}>
                <Progress pct={62} onDark showLabel={false} />
              </View>
            </View>
          </Pressable>

          <Text style={styles.sectionLabel}>In progress</Text>
          {inProgressCourses.length === 0 ? (
            <EmptyState icon="BookOpen" title="Nothing in progress" body="Start a course to see it here." />
          ) : (
            <View style={styles.courseList}>
              {inProgressCourses.map((c) => (
                <CourseProgressCard key={c.id} course={c} onPress={() => onCourse(c)} />
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {/* ── My Learning tab ──────────────────────────────────────────────── */}
      {tab === 'mine' && (
        <>
          {/* Week stats */}
          <View style={styles.weekCard}>
            <View style={styles.weekCardGlow} pointerEvents="none" />
            <View style={styles.weekRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.weekLabel}>THIS WEEK</Text>
                <Text style={styles.weekValue}>3 lessons · 2h 14m</Text>
                <Text style={styles.weekSub}>1 lesson ahead of last week.</Text>
              </View>
              <View style={styles.flameBox}>
                <Flame size={22} color={colors.accent} />
              </View>
            </View>
            <View style={styles.dayRow}>
              {['M','T','W','T','F','S','S'].map((d, i) => {
                const done   = i < 3;
                const active = i === 3;
                return (
                  <View key={i} style={styles.dayCol}>
                    <View style={[
                      styles.dayBox,
                      {
                        backgroundColor: done   ? colors.accent
                                        : active ? 'rgba(188,233,85,0.20)'
                                        : 'rgba(255,255,255,0.06)',
                        borderColor: active ? colors.accent : 'transparent',
                        borderWidth: active ? 1 : 0,
                      },
                    ]}>
                      {done && <Check size={11} color={colors.primary} strokeWidth={3} />}
                    </View>
                    <Text style={styles.dayLabel}>{d}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* In Progress | Enrolled | Done sub-tab pills */}
          <View style={styles.mineTabBar}>
            {MINE_TABS.map((t) => {
              const active = mineTab === t.id;
              return (
                <Pressable
                  key={t.id}
                  onPress={() => setMineTab(t.id)}
                  style={[styles.minePill, active && styles.minePillActive]}
                >
                  <t.Icon
                    size={13}
                    color={active ? colors.primary : colors.bodyGreen}
                    strokeWidth={2}
                  />
                  <Text style={[styles.minePillLabel, active && styles.minePillLabelActive]}>
                    {t.label}
                  </Text>
                  {t.count > 0 && (
                    <View style={[styles.mineBadge, active && styles.mineBadgeActive]}>
                      <Text style={[styles.mineBadgeText, active && styles.mineBadgeTextActive]}>
                        {t.count}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {mineCourses.length === 0 ? (
              <EmptyState
                icon={mineTab === 'done' ? 'Award' : 'BookOpen'}
                title={
                  mineTab === 'progress' ? 'Nothing in progress'  :
                  mineTab === 'enrolled' ? 'No courses enrolled'  : 'No completed courses yet'
                }
                body={
                  mineTab === 'progress' ? 'Open a course to start learning.'        :
                  mineTab === 'enrolled' ? 'Browse Bible School and request enrolment.' : 'Finish a course to see it here.'
                }
              />
            ) : (
              <View style={styles.courseList}>
                {mineCourses.map((c) => (
                  <CourseProgressCard key={c.id} course={c} onPress={() => onCourse(c)} done={mineTab === 'done'} />
                ))}
              </View>
            )}
          </ScrollView>
        </>
      )}

      {/* ── Browse tab ───────────────────────────────────────────────────── */}
      {tab === 'browse' && (
        <>
          <View style={styles.searchBar}>
            <SearchField value={q} onChange={setQ} placeholder="Search courses…" />
          </View>
          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {loading ? (
              <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
            ) : filteredCourses.length === 0 ? (
              <EmptyState
                icon="SearchX"
                title="No courses found"
                body={q ? 'Try a different search term.' : 'No published courses yet.'}
              />
            ) : (
              <>
                <Text style={styles.countText}>
                  {filteredCourses.length} course{filteredCourses.length === 1 ? '' : 's'}
                </Text>
                <View style={styles.courseList}>
                  {filteredCourses.map((c) => (
                    <Pressable
                      key={c.id}
                      style={({ pressed }) => [styles.browseCard, { opacity: pressed ? 0.88 : 1 }]}
                      onPress={() => onCourse(c.id)}
                    >
                      {c.coverImageUrl ? (
                        <Image source={{ uri: c.coverImageUrl }} style={styles.browseCover} resizeMode="cover" />
                      ) : (
                        <View style={[styles.browseCover, styles.browseCoverFallback]}>
                          <Layers size={28} color={colors.accent} />
                        </View>
                      )}
                      <View style={styles.browseCardBody}>
                        <Text numberOfLines={2} style={styles.browseTitle}>{c.title}</Text>
                        {c.description ? (
                          <Text numberOfLines={2} style={styles.browseDesc}>{c.description}</Text>
                        ) : null}
                        <View style={styles.browseMeta}>
                          <Layers size={11} color={colors.bodyGreen} />
                          <Text style={styles.browseMetaText}>
                            {c.semesterCount} semester{c.semesterCount === 1 ? '' : 's'}
                          </Text>
                        </View>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </>
            )}
          </ScrollView>
        </>
      )}
    </ScreenContainer>
  );
}

// ── Shared course progress card ───────────────────────────────────────────────
function CourseProgressCard({ course: c, onPress, done }: { course: Course; onPress: () => void; done?: boolean }) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable style={styles.progressCard} onPress={onPress}>
      <View style={[styles.progressCover, { backgroundColor: colors.brand }]}>
        {done
          ? <CheckCircle2 size={24} color={colors.accent} />
          : <BookOpen     size={24} color={colors.accent} />}
      </View>
      <View style={styles.progressBody}>
        <Text style={styles.progressTitle} numberOfLines={2}>{c.title}</Text>
        <Text style={styles.progressSub}>{c.lessons} lessons · {c.time}</Text>
        {done ? (
          <View style={styles.doneChip}>
            <CheckCircle2 size={11} color={colors.successDeep} />
            <Text style={styles.doneChipText}>Completed</Text>
          </View>
        ) : (
          <View style={styles.progressBarRow}>
            <Progress pct={c.progress} showLabel={false} />
            <Text style={styles.progressPct}>{c.progress}%</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  // Top segment bar
  segBar:         { flexDirection: 'row', gap: 6, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.surface, borderBottomColor: colors.stroke, borderBottomWidth: StyleSheet.hairlineWidth },
  seg:            { flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: colors.lightGray, alignItems: 'center' },
  segActive:      { backgroundColor: colors.brand },
  segLabel:       { fontSize: 12, fontWeight: '700', color: colors.bodyGreen },
  segLabelActive: { color: colors.white },

  // Shared
  body:         { padding: 16, gap: 14, paddingBottom: 100 },
  sectionLabel: { fontSize: 11, fontWeight: '600', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8 },
  courseList:   { gap: 12 },

  // Continue tab
  resumeCard: { backgroundColor: colors.brand, borderRadius: 16, padding: 14, flexDirection: 'row', gap: 12, alignItems: 'center', overflow: 'hidden' },
  resumeGlow: { position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(188,233,85,0.12)' },
  playWrap:   { width: 52, height: 52, borderRadius: 14, backgroundColor: 'rgba(188,233,85,0.14)', alignItems: 'center', justifyContent: 'center' },
  resumeEyebrow: { fontSize: 10, color: colors.accent, fontWeight: '700', letterSpacing: 0.6 },
  resumeTitle:   { fontSize: 14, fontWeight: '700', color: colors.white, marginTop: 2 },
  resumeNum:     { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  resumeBar:     { marginTop: 8 },

  // Progress card
  progressCard: { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 16, overflow: 'hidden', flexDirection: 'row', ...shadows.xs },
  progressCover:  { width: 88, alignItems: 'center', justifyContent: 'center' },
  progressBody:   { flex: 1, padding: 12, gap: 4 },
  progressTitle:  { fontSize: 14, fontWeight: '700', color: colors.primary, letterSpacing: -0.2 },
  progressSub:    { fontSize: 11, color: colors.bodyGreen },
  progressBarRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  progressPct:    { fontSize: 11, fontWeight: '700', color: colors.primary, width: 32, textAlign: 'right' },
  doneChip:       { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  doneChipText:   { fontSize: 11, fontWeight: '700', color: colors.successDeep },

  // My Learning week card
  weekCard:     { marginHorizontal: 16, marginTop: 12, backgroundColor: colors.brand, borderRadius: 16, padding: 14, gap: 12, overflow: 'hidden' },
  weekCardGlow: { position: 'absolute', top: -40, right: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(188,233,85,0.10)' },
  weekRow:      { flexDirection: 'row', alignItems: 'center', gap: 12 },
  weekLabel:    { fontSize: 10, color: colors.accent, fontWeight: '700', letterSpacing: 0.6 },
  weekValue:    { fontSize: 15, fontWeight: '700', color: colors.white, marginTop: 2 },
  weekSub:      { fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  flameBox:     { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(188,233,85,0.14)', alignItems: 'center', justifyContent: 'center' },
  dayRow:       { flexDirection: 'row', gap: 6 },
  dayCol:       { flex: 1, alignItems: 'center', gap: 4 },
  dayBox:       { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  dayLabel:     { fontSize: 10, color: 'rgba(255,255,255,0.5)', fontWeight: '600' },

  // My Learning inner tab pills
  mineTabBar: {
    flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 12,
  },
  minePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 9999,
    backgroundColor: colors.lightGray,
    borderColor: colors.stroke, borderWidth: 1,
  },
  minePillActive:      { backgroundColor: colors.accent, borderColor: colors.accent },
  minePillLabel:       { fontSize: 12, fontWeight: '700', color: colors.bodyGreen },
  minePillLabelActive: { color: colors.primary },
  mineBadge:           { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 9999, backgroundColor: colors.surface },
  mineBadgeActive:     { backgroundColor: 'rgba(21,42,36,0.15)' },
  mineBadgeText:       { fontSize: 10, fontWeight: '700', color: colors.muted },
  mineBadgeTextActive: { color: colors.primary },

  // Browse tab
  searchBar:           { paddingHorizontal: 16, paddingVertical: 10 },
  countText:           { fontSize: 13, color: colors.bodyGreen, fontWeight: '600', marginBottom: -2 },
  browseCard:          { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 16, overflow: 'hidden', ...shadows.xs },
  browseCover:         { width: '100%', height: 130, backgroundColor: colors.lightGray },
  browseCoverFallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.brand },
  browseCardBody:      { padding: 12, gap: 6 },
  browseTitle:         { fontSize: 15, fontWeight: '700', color: colors.primary, letterSpacing: -0.2 },
  browseDesc:          { fontSize: 12, color: colors.bodyGreen, lineHeight: 17 },
  browseMeta:          { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  browseMetaText:      { fontSize: 11, fontWeight: '500', color: colors.bodyGreen },
});
