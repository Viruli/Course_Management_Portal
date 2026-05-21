import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import {
  Play, BookOpen, Layers, Search, Check, Flame,
  CheckCircle2, Clock, GraduationCap, ClipboardList,
  ChevronRight, AlertCircle, XCircle,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { SearchField } from '../../components/SearchField';
import { Progress } from '../../components/Progress';
import { EmptyState } from '../../components/EmptyState';
import { Badge } from '../../components/Badge';
import { listCourses, getCourseById, ApiCourse } from '../../services/courses';
import { listMyEnrollments, enrollmentStatus, ApiEnrollment } from '../../services/studentEnrollments';
import { getCourseProgress, ApiCourseProgress } from '../../services/progress';
import { getMyRoleRequests, ApiRoleRequest } from '../../services/roleRequests';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import { shadows } from '../../theme/colors';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';
import type { Course } from '../../data/types';

type SubTab  = 'continue' | 'mine' | 'browse' | 'requests';
type MineTab = 'progress' | 'enrolled' | 'done';


interface Props {
  refreshToken?:    number;
  onCourse:         (c: Course | string) => void;
  onEnrolledCourse: (c: Course | string, batchId?: string) => void;
  onContinue:       () => void;
  onRoleRequest?:   () => void;
}



export function StudentBibleScreen({ refreshToken, onCourse, onEnrolledCourse, onContinue, onRoleRequest }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const [tab,              setTab]              = useState<SubTab>('continue');
  const [mineTab,          setMineTab]          = useState<MineTab>('progress');
  // Optimistic "started" set — courses move to In Progress immediately when Start is tapped
  const [startedCourseIds, setStartedCourseIds] = useState<Set<string>>(new Set());

  // Enrollments + progress (for continue / mine tabs)
  const [enrollments,  setEnrollments]  = useState<ApiEnrollment[]>([]);
  const [progressMap,  setProgressMap]  = useState<Record<string, ApiCourseProgress>>({});
  const [titleMap,     setTitleMap]     = useState<Record<string, string>>({});
  const [roleRequests, setRoleRequests] = useState<ApiRoleRequest[]>([]);
  const [loadingMine,  setLoadingMine]  = useState(false);

  // Browse API state
  const [courses,      setCourses]      = useState<ApiCourse[]>([]);
  const [loadingBrowse,setLoadingBrowse]= useState(false);
  const [q,            setQ]            = useState('');

  // Load enrollments + progress when any learning tab is active OR when focus returns
  useEffect(() => {
    if (tab === 'browse') return;
    let cancelled = false;
    setLoadingMine(true);
    const load = async () => {
      try {
        const [enrollRes, roleRes] = await Promise.allSettled([
          listMyEnrollments(),
          getMyRoleRequests(),
        ]);
        if (cancelled) return;

        let approved: ApiEnrollment[] = [];
        if (enrollRes.status === 'fulfilled') {
          const raw = enrollRes.value.data as any;
          const items: ApiEnrollment[] = Array.isArray(raw) ? raw : (raw?.items ?? []);
          setEnrollments(items);
          approved = items.filter((e) => enrollmentStatus(e) === 'approved');

          // Populate titleMap: use embedded name first, fetch missing titles in parallel
          const tmap: Record<string, string> = {};
          const idsWithTitle = new Set<string>();
          for (const e of items) {
            const known = e.courseName ?? e.courseTitle ?? null;
            if (known) { tmap[e.courseId] = known; idsWithTitle.add(e.courseId); }
          }
          const uniqueIds = [...new Set(items.map((e) => e.courseId))];
          const missingIds = uniqueIds.filter((id) => !idsWithTitle.has(id));
          const fetchResults = await Promise.allSettled(
            missingIds.map((id) => getCourseById(id)),
          );
          fetchResults.forEach((r, i) => {
            if (r.status === 'fulfilled') {
              const c = r.value.data;
              tmap[missingIds[i]] = c.title ?? (c as any).name ?? '';
            }
          });
          setTitleMap(tmap);
        }
        if (roleRes.status === 'fulfilled') {
          const raw = roleRes.value.data as any;
          setRoleRequests(Array.isArray(raw) ? raw : (raw?.items ?? []));
        }

        // Progress for each approved enrollment
        const progResults = await Promise.allSettled(
          approved.map((e) => getCourseProgress(e.courseId)),
        );
        if (cancelled) return;
        const pmap: Record<string, ApiCourseProgress> = {};
        progResults.forEach((r, i) => {
          if (r.status === 'fulfilled') pmap[approved[i].courseId] = r.value.data;
        });
        setProgressMap(pmap);
      } catch { /* silent */ }
      finally { if (!cancelled) setLoadingMine(false); }
    };
    load();
    return () => { cancelled = true; };
  }, [tab, refreshToken]); // refreshToken triggers refetch when returning from lessons

  // Load courses for browse tab
  useEffect(() => {
    if (tab !== 'browse') return;
    let cancelled = false;
    setLoadingBrowse(true);
    listCourses({ limit: 20 })
      .then((r)  => {
        if (!cancelled) {
          const raw = r.data as any;
          setCourses(Array.isArray(raw) ? raw : (raw?.items ?? []));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          if (err instanceof ApiError && err.code === 'NETWORK_ERROR') {
            toast.error("Couldn't reach the server. Check your connection.");
          } else {
            toast.error('Failed to load courses.');
          }
        }
      })
      .finally(() => { if (!cancelled) setLoadingBrowse(false); });
    return () => { cancelled = true; };
  }, [tab]);

  const filteredCourses = courses.filter((c) =>
    !q || (c.title ?? '').toLowerCase().includes(q.toLowerCase()),
  );

  // Derive mine-tab buckets from real enrollments
  const approvedEnrollments = enrollments.filter((e) => enrollmentStatus(e) === 'approved');
  const inProgressEnrollments = approvedEnrollments.filter((e) => {
    const p = progressMap[e.courseId];
    // In progress: optimistically started by user, OR has real progress (any access or > 0%)
    if (startedCourseIds.has(e.courseId)) return true;
    return p && p.completionPercent < 100 && (p.completionPercent > 0 || p.lastAccessedSubjectId != null);
  });
  const notStartedEnrollments = approvedEnrollments.filter((e) => {
    const p = progressMap[e.courseId];
    // Not started: not optimistically started, no progress record, or never accessed
    if (startedCourseIds.has(e.courseId)) return false;
    return !p || (p.completionPercent === 0 && !p.lastAccessedSubjectId);
  });
  const doneEnrollments = approvedEnrollments.filter((e) => {
    const p = progressMap[e.courseId];
    return p && p.completionPercent >= 100;
  });

  const MINE_TABS: { id: MineTab; label: string; count: number; Icon: any }[] = [
    { id: 'progress', label: 'In Progress', count: inProgressEnrollments.length, Icon: Clock         },
    { id: 'enrolled', label: 'Enrolled',    count: notStartedEnrollments.length, Icon: GraduationCap },
    { id: 'done',     label: 'Done',        count: doneEnrollments.length,       Icon: CheckCircle2  },
  ];

  const mineEnrollments =
    mineTab === 'progress' ? inProgressEnrollments :
    mineTab === 'enrolled' ? notStartedEnrollments : doneEnrollments;

  // Continue card — most-recently-accessed approved enrollment
  const continueEnrollment = inProgressEnrollments[0] ?? approvedEnrollments[0] ?? null;
  const continueProgress   = continueEnrollment ? progressMap[continueEnrollment.courseId] : null;
  const continueTitle      = continueEnrollment
    ? (titleMap[continueEnrollment.courseId] ?? continueEnrollment.courseName ?? continueEnrollment.courseId)
    : null;

  const pendingRequestCount = [
    ...roleRequests.filter((r) => r.status === 'pending'),
    ...enrollments.filter((e) => enrollmentStatus(e) === 'pending'),
  ].length;

  const SUB_TABS: { id: SubTab; label: string; badge?: number }[] = [
    { id: 'continue', label: 'Continue'    },
    { id: 'mine',     label: 'My Learning' },
    { id: 'browse',   label: 'Browse'      },
    { id: 'requests', label: 'My Requests', badge: pendingRequestCount },
  ];

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Bible School"
        trailing={
          <IconBtn onPress={() => setTab('browse')}>
            <Search size={18} color={colors.primary} />
          </IconBtn>
        }
      />

      {/* Top segment bar — fixed View so height never shifts between tabs */}
      <View style={styles.segBarWrap}>
        {SUB_TABS.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => setTab(t.id)}
            style={[styles.seg, tab === t.id && styles.segActive]}
          >
            <Text
              numberOfLines={1}
              style={[styles.segLabel, tab === t.id && styles.segLabelActive]}
            >
              {t.label}
            </Text>
            {(t.badge ?? 0) > 0 && (
              <View style={styles.segBadge}>
                <Text style={styles.segBadgeText}>{t.badge}</Text>
              </View>
            )}
          </Pressable>
        ))}
      </View>

      {/* ── Continue tab ─────────────────────────────────────────────────── */}
      {tab === 'continue' && (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          {continueTitle ? (
            <Pressable
              onPress={() => continueEnrollment && onEnrolledCourse(continueEnrollment.courseId, continueEnrollment.batchId ?? undefined)}
              style={styles.resumeCard}
            >
              <View style={styles.resumeGlow} pointerEvents="none" />
              <View style={styles.playWrap}>
                <Play size={22} color={colors.accent} strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.resumeEyebrow}>CONTINUE LEARNING</Text>
                <Text style={styles.resumeTitle} numberOfLines={1}>{continueTitle}</Text>
                <Text style={styles.resumeNum}>
                  {continueProgress ? `${Math.round(continueProgress.completionPercent)}% complete` : 'Tap to continue'}
                </Text>
                {continueProgress && (
                  <View style={styles.resumeBar}>
                    <Progress pct={continueProgress.completionPercent} onDark showLabel={false} />
                  </View>
                )}
              </View>
            </Pressable>
          ) : null}

          <Text style={styles.sectionLabel}>In progress</Text>
          {loadingMine ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: 16 }} />
          ) : inProgressEnrollments.length === 0 ? (
            <EmptyState icon="BookOpen" title="Nothing in progress" body="Start a course to see it here." />
          ) : (
            <View style={styles.courseList}>
              {inProgressEnrollments.map((e) => (
                <CourseProgressCard
                  key={e.id}
                  title={titleMap[e.courseId] ?? e.courseName ?? e.courseId}
                  batchName={e.batchName ?? undefined}
                  progress={progressMap[e.courseId]}
                  onPress={() => onEnrolledCourse(e.courseId, e.batchId ?? undefined)}
                />
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {/* ── My Learning tab ──────────────────────────────────────────────── */}
      {tab === 'mine' && (
        <>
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
                    <View style={[styles.dayBox, {
                      backgroundColor: done ? colors.accent : active ? 'rgba(188,233,85,0.20)' : 'rgba(255,255,255,0.06)',
                      borderColor: active ? colors.accent : 'transparent',
                      borderWidth: active ? 1 : 0,
                    }]}>
                      {done && <Check size={11} color={colors.primary} strokeWidth={3} />}
                    </View>
                    <Text style={styles.dayLabel}>{d}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* In Progress | Enrolled | Done pills — fixed View so height never shifts */}
          <View style={styles.mineTabBar}>
            {MINE_TABS.map((t) => {
              const active = mineTab === t.id;
              return (
                <Pressable key={t.id} onPress={() => setMineTab(t.id)} style={[styles.minePill, active && styles.minePillActive]}>
                  <t.Icon size={13} color={active ? colors.primary : colors.bodyGreen} strokeWidth={2} />
                  <Text numberOfLines={1} style={[styles.minePillLabel, active && styles.minePillLabelActive]}>{t.label}</Text>
                  {t.count > 0 && (
                    <View style={[styles.mineBadge, active && styles.mineBadgeActive]}>
                      <Text style={[styles.mineBadgeText, active && styles.mineBadgeTextActive]}>{t.count}</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {loadingMine ? (
              <ActivityIndicator color={colors.primary} style={{ marginTop: 16 }} />
            ) : mineEnrollments.length === 0 ? (
              <EmptyState
                icon={mineTab === 'done' ? 'Award' : 'BookOpen'}
                title={
                  mineTab === 'progress' ? 'Nothing in progress'     :
                  mineTab === 'enrolled' ? 'No enrolled courses'      : 'No completed courses yet'
                }
                body={
                  mineTab === 'progress' ? 'Open a course to start learning.'          :
                  mineTab === 'enrolled' ? 'Browse Bible School and request enrolment.' : 'Finish a course to see it here.'
                }
              />
            ) : (
              <View style={styles.courseList}>
                {mineEnrollments.map((e) => (
                  <CourseProgressCard
                    key={e.id}
                    title={titleMap[e.courseId] ?? e.courseName ?? e.courseId}
                    batchName={e.batchName ?? undefined}
                    progress={progressMap[e.courseId]}
                    done={mineTab === 'done'}
                    onPress={() => onEnrolledCourse(e.courseId, e.batchId ?? undefined)}
                    onStart={mineTab === 'enrolled' ? () => {
                      // Move card to In Progress tab immediately (optimistic)
                      setStartedCourseIds((prev) => new Set([...prev, e.courseId]));
                      setMineTab('progress');
                    } : undefined}
                  />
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
            {loadingBrowse ? (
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
                  {filteredCourses.map((c) => {
                    const isDemo = (c as any)._demo === true;
                    return (
                      <Pressable
                        key={c.id}
                        style={({ pressed }) => [
                          styles.browseCard,
                          isDemo && styles.browseCardDemo,
                          { opacity: pressed ? 0.88 : 1 },
                        ]}
                        onPress={() => onCourse(c.id)}
                      >
                        {c.coverImageUrl ? (
                          <Image source={{ uri: c.coverImageUrl }} style={styles.browseCover} resizeMode="cover" />
                        ) : (
                          <View style={[styles.browseCover, isDemo ? styles.browseCoverDemo : styles.browseCoverFallback]}>
                            <BookOpen size={28} color={colors.accent} />
                          </View>
                        )}
                        <View style={styles.browseCardBody}>
                          <View style={styles.browseCardTitleRow}>
                            <Text numberOfLines={2} style={[styles.browseTitle, { flex: 1 }]}>{c.title}</Text>
                            {isDemo && (
                              <View style={styles.demoBadge}>
                                <Text style={styles.demoBadgeText}>Demo</Text>
                              </View>
                            )}
                          </View>
                          {c.description ? (
                            <Text numberOfLines={2} style={styles.browseDesc}>{c.description}</Text>
                          ) : null}
                          <View style={styles.browseMeta}>
                            <Layers size={11} color={colors.bodyGreen} />
                            <Text style={styles.browseMetaText}>
                              {c.semesterCount} semester{c.semesterCount === 1 ? '' : 's'}
                            </Text>
                            {isDemo && (
                              <Text style={styles.demoHint}>· Tap to test batch selection</Text>
                            )}
                          </View>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}
          </ScrollView>
        </>
      )}

      {/* ── My Requests tab ──────────────────────────────────────────────── */}
      {tab === 'requests' && (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          {loadingMine ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
          ) : (roleRequests.length === 0 && enrollments.length === 0) ? (
            <EmptyState icon="ClipboardList" title="No requests yet" body="Your student role and enrolment requests will appear here." />
          ) : (
            <View style={styles.courseList}>
              {roleRequests.map((r) => (
                <RoleRequestCard key={r.id} req={r} />
              ))}
              {enrollments
                .filter((e) => ['pending','approved','rejected','withdrawn'].includes(enrollmentStatus(e)))
                .map((e) => (
                  <EnrollmentRequestCard
                    key={e.id}
                    enrollment={e}
                    title={titleMap[e.courseId] ?? e.courseName ?? e.courseId}
                  />
                ))
              }
            </View>
          )}
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

// ── Course progress card ──────────────────────────────────────────────────────
function CourseProgressCard({
  title, batchName, progress, onPress, onStart, done,
}: {
  title:      string;
  batchName?: string;
  progress?:  ApiCourseProgress;
  onPress:    () => void;
  onStart?:   () => void;   // present on Enrolled tab cards
  done?:      boolean;
}) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const pct    = progress?.completionPercent ?? 0;
  return (
    <Pressable style={styles.progressCard} onPress={onPress}>
      <View style={[styles.progressCover, { backgroundColor: colors.brand }]}>
        {done
          ? <CheckCircle2 size={24} color={colors.accent} />
          : <BookOpen     size={24} color={colors.accent} />}
      </View>
      <View style={styles.progressBody}>
        <Text style={styles.progressTitle} numberOfLines={2}>{title}</Text>
        {batchName ? (
          <View style={styles.batchChip}>
            <GraduationCap size={10} color={colors.primary} />
            <Text style={styles.batchChipText}>{batchName}</Text>
          </View>
        ) : null}
        {done ? (
          <View style={styles.doneChip}>
            <CheckCircle2 size={11} color={colors.successDeep} />
            <Text style={styles.doneChipText}>Completed</Text>
          </View>
        ) : onStart ? (
          // Enrolled tab — always show Start button (ignore progress record at 0%)
          <Pressable
            style={styles.startBtn}
            onPress={(e) => { e.stopPropagation?.(); onStart(); }}
            hitSlop={8}
          >
            <Text style={styles.startBtnText}>▶  Start</Text>
          </Pressable>
        ) : progress ? (
          // In Progress tab — show progress bar
          <View style={styles.progressBarRow}>
            <Progress pct={pct} showLabel={false} />
            <Text style={styles.progressPct}>{Math.round(pct)}%</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

// ── Role request card ─────────────────────────────────────────────────────────
function RoleRequestCard({ req }: { req: ApiRoleRequest }) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const tone   = req.status === 'approved' ? 'success' : req.status === 'pending' ? 'warning' : 'error';
  const label  = req.status.charAt(0).toUpperCase() + req.status.slice(1);
  return (
    <View style={styles.reqCard}>
      <View style={styles.reqHead}>
        <View style={[styles.reqIco, req.status === 'approved' ? styles.reqIcoSuccess : req.status === 'pending' ? styles.reqIcoPending : styles.reqIcoError]}>
          <GraduationCap size={18} color={colors.primary} />
        </View>
        <View style={styles.grow}>
          <Text style={styles.reqTitle}>Student role request</Text>
          <Text style={styles.reqSub}>Request to join Bible School</Text>
        </View>
        <Badge tone={tone}>{label}</Badge>
      </View>
      <View style={styles.reqMeta}>
        <View style={styles.reqMetaRow}>
          <Clock size={11} color={colors.muted} />
          <Text style={styles.reqMetaText}>
            {new Date(req.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </Text>
        </View>
        {req.decisionByName && (
          <View style={styles.reqMetaRow}>
            <CheckCircle2 size={11} color={colors.muted} />
            <Text style={styles.reqMetaText}>By {req.decisionByName}</Text>
          </View>
        )}
      </View>
      {req.status === 'pending' && (
        <View style={styles.reqPendingNote}>
          <AlertCircle size={14} color={colors.warning} />
          <Text style={styles.reqPendingText}>Your request is being reviewed by an admin.</Text>
        </View>
      )}
      {req.status === 'rejected' && req.decisionNote && (
        <View style={styles.reqRejectedNote}>
          <XCircle size={14} color={colors.error} />
          <Text style={styles.reqRejectedText}>{req.decisionNote}</Text>
        </View>
      )}
    </View>
  );
}

// ── Enrollment request card ───────────────────────────────────────────────────
function EnrollmentRequestCard({ enrollment: e, title }: { enrollment: ApiEnrollment; title: string }) {
  const colors  = useColors();
  const styles  = useThemedStyles(createStyles);
  const status  = enrollmentStatus(e);
  const tone    = status === 'approved' ? 'success' : status === 'pending' ? 'warning' : 'error';
  const label   = status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <View style={styles.reqCard}>
      <View style={styles.reqHead}>
        <View style={[styles.reqIco, status === 'approved' ? styles.reqIcoSuccess : status === 'pending' ? styles.reqIcoPending : styles.reqIcoError]}>
          {status === 'rejected' ? <XCircle size={18} color={colors.primary} /> : <BookOpen size={18} color={colors.primary} />}
        </View>
        <View style={styles.grow}>
          <Text style={styles.reqTitle}>{title}</Text>
          {e.batchName ? <Text style={styles.reqSub}>{e.batchName}</Text> : null}
        </View>
        <Badge tone={tone}>{label}</Badge>
      </View>
      <View style={styles.reqMeta}>
        <View style={styles.reqMetaRow}>
          <Clock size={11} color={colors.muted} />
          <Text style={styles.reqMetaText}>
            {new Date(e.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </Text>
        </View>
      </View>
      {status === 'pending' && (
        <View style={styles.reqPendingNote}>
          <AlertCircle size={14} color={colors.warning} />
          <Text style={styles.reqPendingText}>Awaiting admin approval.</Text>
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  // Segment bar — fixed-height row, never resizes between tabs
  segBarWrap: {
    flexDirection: 'row', gap: 6,
    paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: colors.surface,
    borderBottomColor: colors.stroke, borderBottomWidth: StyleSheet.hairlineWidth,
  },
  seg: {
    flex: 1,                          // equal share of the row
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 4, paddingVertical: 8, paddingHorizontal: 4,
    borderRadius: 10, backgroundColor: colors.lightGray,
    overflow: 'hidden',
  },
  segActive:        { backgroundColor: colors.brand },
  segLabel:         { fontSize: 11, fontWeight: '700', color: colors.bodyGreen, flexShrink: 1 },
  segLabelActive:   { color: colors.white },
  segBadge:         { paddingHorizontal: 5, paddingVertical: 1, borderRadius: 9999, backgroundColor: colors.error },
  segBadgeText:     { fontSize: 9, fontWeight: '700', color: colors.white },

  // Shared
  body:         { padding: 16, gap: 14, paddingBottom: 100 },
  sectionLabel: { fontSize: 11, fontWeight: '600', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8 },
  courseList:   { gap: 12 },
  grow:         { flex: 1 },

  // Continue tab
  resumeCard:    { backgroundColor: colors.brand, borderRadius: 16, padding: 14, flexDirection: 'row', gap: 12, alignItems: 'center', overflow: 'hidden' },
  resumeGlow:    { position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(188,233,85,0.12)' },
  playWrap:      { width: 52, height: 52, borderRadius: 14, backgroundColor: 'rgba(188,233,85,0.14)', alignItems: 'center', justifyContent: 'center' },
  resumeEyebrow: { fontSize: 10, color: colors.accent, fontWeight: '700', letterSpacing: 0.6 },
  resumeTitle:   { fontSize: 14, fontWeight: '700', color: colors.white, marginTop: 2 },
  resumeNum:     { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  resumeBar:     { marginTop: 8 },

  // Progress card
  progressCard:   { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 16, overflow: 'hidden', flexDirection: 'row', ...shadows.xs },
  progressCover:  { width: 88, alignItems: 'center', justifyContent: 'center' },
  progressBody:   { flex: 1, padding: 12, gap: 4 },
  progressTitle:  { fontSize: 14, fontWeight: '700', color: colors.primary, letterSpacing: -0.2 },
  batchChip:      { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999, backgroundColor: 'rgba(188,233,85,0.20)', alignSelf: 'flex-start' },
  batchChipText:  { fontSize: 10, fontWeight: '700', color: colors.primary },
  progressSub:    { fontSize: 11, color: colors.bodyGreen },
  progressBarRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  progressPct:    { fontSize: 11, fontWeight: '700', color: colors.primary, width: 32, textAlign: 'right' },
  doneChip:       { flexDirection: 'row', alignItems: 'center', gap: 4 },
  doneChipText:   { fontSize: 11, fontWeight: '700', color: colors.successDeep },
  startBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 9999,
    backgroundColor: colors.accent,
    marginTop: 4,
  },
  startBtnText: { fontSize: 12, fontWeight: '800', color: colors.primary },

  // Week card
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

  // My Learning inner pills
  mineTabBar:          { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  minePill:            { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 8, borderRadius: 9999, backgroundColor: colors.lightGray, borderColor: colors.stroke, borderWidth: 1, overflow: 'hidden' },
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
  browseCardDemo:      { borderColor: colors.accent, borderWidth: 1.5 },
  browseCover:         { width: '100%', height: 130, backgroundColor: colors.lightGray },
  browseCoverFallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.brand },
  browseCoverDemo:     { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(21,42,36,0.85)' },
  browseCardBody:      { padding: 12, gap: 6 },
  browseCardTitleRow:  { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  browseTitle:         { fontSize: 15, fontWeight: '700', color: colors.primary, letterSpacing: -0.2 },
  browseDesc:          { fontSize: 12, color: colors.bodyGreen, lineHeight: 17 },
  browseMeta:          { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  browseMetaText:      { fontSize: 11, fontWeight: '500', color: colors.bodyGreen },
  demoBadge:           { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6, backgroundColor: colors.accent },
  demoBadgeText:       { fontSize: 10, fontWeight: '800', color: colors.primary, letterSpacing: 0.3 },
  demoHint:            { fontSize: 11, color: colors.accent, fontWeight: '600' },

  // Request cards
  reqCard:          { backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1, borderRadius: 16, padding: 14, gap: 12 },
  reqHead:          { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  reqIco:           { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  reqIcoSuccess:    { backgroundColor: 'rgba(188,233,85,0.25)' },
  reqIcoPending:    { backgroundColor: colors.warningBg },
  reqIcoError:      { backgroundColor: colors.errorBg },
  reqTitle:         { fontSize: 14, fontWeight: '700', color: colors.primary },
  reqSub:           { fontSize: 12, color: colors.bodyGreen, marginTop: 2 },
  reqMeta:          { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  reqMetaRow:       { flexDirection: 'row', alignItems: 'center', gap: 4 },
  reqMetaText:      { fontSize: 11, color: colors.muted },
  reqPendingNote:   { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, backgroundColor: colors.warningBg, borderRadius: 10 },
  reqPendingText:   { flex: 1, fontSize: 12, color: colors.bodyGreen },
  reqRejectedNote:  { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, backgroundColor: colors.errorBg, borderRadius: 10 },
  reqRejectedText:  { flex: 1, fontSize: 12, color: colors.bodyGreen },
});
