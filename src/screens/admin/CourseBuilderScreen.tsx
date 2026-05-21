import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import {
  ArrowLeft, ChevronDown, ChevronUp, Plus, Trash2, BookOpen,
  Layers, FilePlus, GraduationCap, Hash, CalendarDays, Pencil,
  Clock, Package, Play, Lock, Users as UsersIco,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { Button } from '../../components/Button';
import { DatePickerInput } from '../../components/DatePickerInput';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';
import { useCourseBuilderStore } from '../../store/courseBuilderStore';
import {
  createSemester, updateSemester, deleteSemester,
} from '../../services/semesters';
import {
  createSubject, updateSubject, deleteSubject,
  listLessons,
  youtubeIdFromInput, youtubeUrlFromId,
} from '../../services/subjects';
import { listSemesters } from '../../services/semesters';
import {
  updateCourse, publishCourse, unpublishCourse, getCourseById,
  listAdminBatches, createAdminBatch, updateAdminBatch, deleteAdminBatch,
  openBatch, closeBatch,
  ApiAdminBatch,
} from '../../services/courses';
import { ApiError } from '../../services/api';
import { toast } from '../../store/uiStore';
import { DebugPanel } from '../../components/DebugPanel';
import { CoverImagePicker } from '../../components/CoverImagePicker';

interface Props {
  route?: { params?: { mode?: 'create' | 'edit'; courseId?: string } };
  navigation: any;
}

export function CourseBuilderScreen({ route, navigation }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const course     = useCourseBuilderStore((s) => s.course);
  const courseId   = useCourseBuilderStore((s) => s.courseId);
  const isEditing  = useCourseBuilderStore((s) => s.isEditing);
  const loadExisting   = useCourseBuilderStore((s) => s.loadExisting);
  const loadFullCourse = useCourseBuilderStore((s) => s.loadFullCourse);
  const { setTitle, setDescription, setCoverImageUrl,
          addSemester, renameSemester, patchSemester, removeSemester,
          addSubject, renameSubject, patchSubject, removeSubject, removeLesson } = useCourseBuilderStore();

  const [expanded,        setExpanded]        = useState<Record<string, boolean>>({});
  const [expandedSubject, setExpandedSubject] = useState<Record<string, boolean>>({});
  const [actionId,   setActionId]   = useState<string | null>(null);  // in-flight ID
  const [publishing, setPublishing] = useState(false);
  const [hydrating,  setHydrating]  = useState(false);
  // True when the course being edited is currently in the 'published' state.
  // Controls button labels + whether the publish action unpublishes first.
  const [isPublished, setIsPublished] = useState(false);

  // Hydrate from API whenever the screen is opened in edit mode (route params
  // contain courseId). Always re-fetches so the builder shows the latest
  // semesters/subjects/lessons from the backend rather than stale session data.
  useEffect(() => {
    const paramCourseId = route?.params?.courseId;
    if (!paramCourseId) return;
    let cancelled = false;
    setHydrating(true);

    const hydrate = async () => {
      const res = await getCourseById(paramCourseId);
      if (cancelled) return;

      // Always hydrate course metadata first so the user can edit title/desc/cover
      // even if the semester tree can't be fetched.
      loadExisting(
        paramCourseId,
        res.data.title ?? '',
        res.data.description ?? '',
        (res.data.coverImageUrl as string) ?? '',
      );
      setIsPublished(res.data.state === 'published');

      // Try to hydrate the semester/subject/lesson tree. Source order:
      //   (a) embedded array in GET /courses/:id (per API spec)
      //   (b) GET /courses/:id/semesters (defensive fallback)
      // Handle v1.1 (name/sortOrder) and v1.2 (title/order) field names.
      let apiSemesters: any[] = Array.isArray((res.data as any).semesters)
        ? (res.data as any).semesters
        : [];

      if (apiSemesters.length === 0 && (res.data.semesterCount ?? 0) > 0) {
        try {
          const semRes = await listSemesters(paramCourseId);
          apiSemesters = semRes.data ?? [];
        } catch { /* leave empty — backend may not expose this endpoint */ }
      }
      if (cancelled || apiSemesters.length === 0) return;

      const builderSemesters = await Promise.all(apiSemesters.map(async (apiSem: any) => {
        const apiSubjects: any[] = Array.isArray(apiSem.subjects) ? apiSem.subjects : [];
        const builderSubjects = await Promise.all(apiSubjects.map(async (apiSub: any) => {
          let lessons: any[] = [];
          try {
            const lesRes = await listLessons(apiSub.id);
            lessons = lesRes.data ?? [];
          } catch { /* no lessons for this subject */ }
          return {
            id:             apiSub.id,
            title:          apiSub.title ?? apiSub.name ?? '',
            description:    apiSub.description ?? '',
            youtubeVideoId: apiSub.youtubeVideoId ?? null,
            lessons: lessons.map((l) => ({
              id:          l.id,
              title:       l.title ?? '',
              description: l.description ?? '',
              url:         l.youtubeVideoId ?? l.url ?? '',
              attachments: [],
            })),
          };
        }));
        return {
          id:       apiSem.id,
          title:    apiSem.title ?? apiSem.name ?? '',
          openDate: apiSem.openDate ?? null,
          endDate:  apiSem.endDate  ?? null,
          subjects: builderSubjects,
        };
      }));

      if (cancelled) return;
      loadFullCourse(paramCourseId, {
        id:            paramCourseId,
        title:         res.data.title ?? '',
        description:   res.data.description ?? '',
        coverImageUrl: (res.data.coverImageUrl as string) ?? '',
        semesters:     builderSemesters,
      });
    };

    hydrate()
      .catch(() => { if (!cancelled) toast.error('Failed to load course for editing.'); })
      .finally(() => { if (!cancelled) setHydrating(false); });

    // Load batches in parallel
    listAdminBatches(paramCourseId)
      .then((r) => { if (!cancelled) setBatches(r.data ?? []); })
      .catch(() => {});

    return () => { cancelled = true; };
  }, [route?.params?.courseId, courseId, loadExisting, loadFullCourse]);

  // ── Batches state ─────────────────────────────────────────────────────────
  const [batches,            setBatches]            = useState<ApiAdminBatch[]>([]);
  const [batchModal,         setBatchModal]         = useState<'add' | { batch: ApiAdminBatch } | null>(null);
  const [batchName,          setBatchName]          = useState('');
  const [batchIntakeS,       setBatchIntakeS]       = useState('');
  const [batchIntakeE,       setBatchIntakeE]       = useState('');
  const [batchScheduledOpen, setBatchScheduledOpen] = useState('');
  const [batchCapacity,      setBatchCapacity]      = useState('');
  const [batchError,         setBatchError]         = useState('');
  const [batchSaving,        setBatchSaving]        = useState(false);
  // Per-row in-flight ID for Open/Close (so spinners stay scoped to the row).
  const [batchActionId,      setBatchActionId]      = useState<string | null>(null);

  // ── Add semester modal state ──────────────────────────────────────────────
  const [semModal,    setSemModal]    = useState(false);
  const [semTitle,    setSemTitle]    = useState('');
  const [semOpenDate, setSemOpenDate] = useState('');
  const [semEndDate,  setSemEndDate]  = useState('');
  const [semError,    setSemError]    = useState('');
  const [semSaving,   setSemSaving]   = useState(false);

  // ── Add subject modal state ───────────────────────────────────────────────
  const [subModal,  setSubModal]  = useState<{ semesterId: string } | null>(null);
  const [subTitle,  setSubTitle]  = useState('');
  const [subDesc,   setSubDesc]   = useState('');
  const [subUrl,    setSubUrl]    = useState('');
  const [subError,  setSubError]  = useState('');
  const [subSaving, setSubSaving] = useState(false);

  // Keep newly-added semesters expanded by default.
  useEffect(() => {
    setExpanded((prev) => {
      const next = { ...prev };
      for (const sem of course.semesters) if (!(sem.id in next)) next[sem.id] = true;
      return next;
    });
  }, [course.semesters.length]);

  const lessonCount = useMemo(
    () => course.semesters.reduce(
      (n, sem) => n + sem.subjects.reduce((m, sub) => m + sub.lessons.length, 0),
      0,
    ),
    [course],
  );

  // ── API-backed mutations ──────────────────────────────────────────────────

  // ── Batch operations ──────────────────────────────────────────────────────
  // Refresh the entire list from the server — used after Open/Close so we
  // never optimistically flip state (per spec: 409 INVALID_STATE is real).
  const refreshBatches = async () => {
    if (!courseId) return;
    try {
      const r = await listAdminBatches(courseId);
      setBatches(r.data ?? []);
    } catch { /* leave the stale list in place on transient error */ }
  };

  const openAddBatch = () => {
    if (!courseId) { toast.error('Save the course first.'); return; }
    setBatchName(''); setBatchIntakeS(''); setBatchIntakeE('');
    setBatchScheduledOpen(''); setBatchCapacity('');
    setBatchError('');
    setBatchModal('add');
  };

  const openEditBatch = (batch: ApiAdminBatch) => {
    // Spec §7.4 + FR-7: editing is only permitted while the batch is in draft.
    if (batch.state !== 'draft') {
      toast.info('Only draft batches can be edited.');
      return;
    }
    setBatchName(batch.name);
    setBatchIntakeS(batch.intakeStart?.slice(0, 10) ?? '');
    setBatchIntakeE(batch.intakeEnd?.slice(0, 10) ?? '');
    setBatchScheduledOpen(batch.scheduledOpenAt ?? '');
    setBatchCapacity(batch.capacity != null ? String(batch.capacity) : '');
    setBatchError('');
    setBatchModal({ batch });
  };

  const onSubmitBatch = async () => {
    if (!batchName.trim())    { setBatchError('Batch name is required.'); return; }
    if (!batchIntakeS.trim()) { setBatchError('Enrollment start date is required.'); return; }
    if (!batchIntakeE.trim()) { setBatchError('Enrollment end date is required.'); return; }
    const capacityNum = batchCapacity.trim() ? Number(batchCapacity.trim()) : null;
    if (capacityNum != null && (!Number.isFinite(capacityNum) || capacityNum < 0)) {
      setBatchError('Capacity must be a positive number.');
      return;
    }
    setBatchSaving(true); setBatchError('');
    const payload = {
      name:            batchName.trim(),
      intakeStart:     batchIntakeS.trim(),
      intakeEnd:       batchIntakeE.trim(),
      scheduledOpenAt: batchScheduledOpen.trim() || null,
      capacity:        capacityNum,
    };
    try {
      if (batchModal === 'add') {
        const r = await createAdminBatch(courseId!, payload);
        setBatches((prev) => [...prev, r.data]);
        toast.success('Batch added.');
      } else if (batchModal && typeof batchModal === 'object') {
        const r = await updateAdminBatch(batchModal.batch.id, payload);
        setBatches((prev) => prev.map((b) => b.id === r.data.id ? r.data : b));
        toast.success('Batch updated.');
      }
      setBatchModal(null);
    } catch (err) {
      if (err instanceof ApiError) setBatchError(err.message);
      else setBatchError('Failed to save batch. Try again.');
    } finally { setBatchSaving(false); }
  };

  const onDeleteBatch = async (batch: ApiAdminBatch) => {
    if (batch.state !== 'draft') {
      toast.info('Only draft batches can be removed.');
      return;
    }
    try {
      await deleteAdminBatch(courseId!, batch.id);
      setBatches((prev) => prev.filter((b) => b.id !== batch.id));
      toast.success('Batch removed.');
    } catch { toast.error('Failed to delete batch.'); }
  };

  // Spec §7.5 — manual open (DRAFT → OPEN); pessimistic refresh on success/409.
  const onOpenBatch = async (batch: ApiAdminBatch) => {
    setBatchActionId(batch.id);
    try {
      await openBatch(batch.id);
      await refreshBatches();
      toast.success('Batch opened.');
    } catch (err) {
      if (err instanceof ApiError) toast.error(err.message);
      else toast.error('Failed to open batch.');
      await refreshBatches();
    } finally { setBatchActionId(null); }
  };

  // Spec §7.6 — manual close (OPEN → CLOSED); pessimistic refresh on success/409.
  const onCloseBatch = async (batch: ApiAdminBatch) => {
    setBatchActionId(batch.id);
    try {
      await closeBatch(batch.id);
      await refreshBatches();
      toast.success('Batch closed.');
    } catch (err) {
      if (err instanceof ApiError) toast.error(err.message);
      else toast.error('Failed to close batch.');
      await refreshBatches();
    } finally { setBatchActionId(null); }
  };

  // ── Semester operations ───────────────────────────────────────────────────
  const onAddSemester = () => {
    if (!courseId) { toast.error('Save the course first.'); return; }
    setSemTitle(''); setSemOpenDate(''); setSemEndDate(''); setSemError('');
    setSemModal(true);
  };

  const onSubmitSemester = async () => {
    if (!semTitle.trim()) { setSemError('Semester title is required.'); return; }
    setSemSaving(true); setSemError('');
    try {
      const payload: Parameters<typeof createSemester>[1] = { title: semTitle.trim() };
      if (semOpenDate.trim()) payload.openDate = semOpenDate.trim();
      if (semEndDate.trim())  payload.endDate  = semEndDate.trim();
      const result = await createSemester(courseId!, payload);
      addSemester(result.data.id, result.data.title ?? semTitle.trim());
      setExpanded((p) => ({ ...p, [result.data.id]: true }));
      setSemModal(false);
    } catch (err) {
      if (err instanceof ApiError) setSemError(`${err.code}: ${err.message}`);
      else setSemError('Failed to add semester. Try again.');
    } finally { setSemSaving(false); }
  };

  const onRenameSemester = (semesterId: string, title: string) => {
    renameSemester(semesterId, title);
    updateSemester(semesterId, { title }).catch(() => {});
  };

  const onUpdateSemesterDates = (semesterId: string, field: 'openDate' | 'endDate', value: string) => {
    patchSemester(semesterId, { [field]: value || null });
    updateSemester(semesterId, { [field]: value || undefined }).catch(() => {});
  };

  const onUpdateSubjectDetails = (semId: string, subId: string, field: 'description' | 'youtubeVideoId', value: string) => {
    if (field === 'youtubeVideoId') {
      const id = youtubeIdFromInput(value);
      const url = id ? youtubeUrlFromId(id) : null;
      patchSubject(semId, subId, { youtubeVideoId: url });
      if (url) updateSubject(subId, { youtubeVideoId: url }).catch(() => {});
    } else {
      patchSubject(semId, subId, { description: value });
      updateSubject(subId, { description: value }).catch(() => {});
    }
  };

  const onRemoveSemester = async (semesterId: string) => {
    setActionId(semesterId);
    try { await deleteSemester(semesterId); removeSemester(semesterId); }
    catch { toast.error('Failed to delete semester.'); }
    finally { setActionId(null); }
  };

  const onOpenSubjectModal = (semesterId: string) => {
    setSubModal({ semesterId });
    setSubTitle(''); setSubDesc(''); setSubUrl(''); setSubError('');
  };

  const onSubmitSubject = async () => {
    if (!subModal) return;
    if (!subTitle.trim()) { setSubError('Title is required.'); return; }
    setSubSaving(true); setSubError('');
    try {
      const payload: Parameters<typeof createSubject>[1] = {
        title:       subTitle.trim(),
        description: subDesc.trim(),
      };
      if (subUrl.trim()) {
        const id = youtubeIdFromInput(subUrl.trim());
        if (!id) {
          setSubError("That doesn't look like a valid YouTube URL or ID.");
          setSubSaving(false);
          return;
        }
        payload.youtubeVideoId = youtubeUrlFromId(id);
      }
      const r = await createSubject(subModal.semesterId, payload);
      addSubject(subModal.semesterId, r.data.id, r.data.title);
      setSubModal(null);
    } catch (err) {
      if (err instanceof ApiError) setSubError(`[${err.code}] ${err.message}`);
      else setSubError('Failed to add subject. Try again.');
    } finally { setSubSaving(false); }
  };

  // ── Add lesson — navigate straight into the editor in create mode ────────
  const onAddLesson = (semesterId: string, subjectId: string) => {
    navigation.navigate('LessonEditor', { semesterId, subjectId });
  };

  const onRenameSubject = (semId: string, subId: string, title: string) => {
    renameSubject(semId, subId, title);
    updateSubject(subId, { title }).catch(() => {});
  };

  const onRemoveSubject = async (semesterId: string, subjectId: string) => {
    setActionId(subjectId);
    try { await deleteSubject(subjectId); removeSubject(semesterId, subjectId); }
    catch { toast.error('Failed to delete subject.'); }
    finally { setActionId(null); }
  };

  const onSaveDraft = async () => {
    if (courseId && course.title.trim()) {
      const patch: Parameters<typeof updateCourse>[1] = {
        title:       course.title.trim(),
        description: course.description.trim(),
      };
      if (course.coverImageUrl.trim()) patch.coverImageUrl = course.coverImageUrl.trim();
      updateCourse(courseId, patch).catch(() => {});
    }
    if (isPublished) {
      toast.info(course.title.trim() ? `Changes saved: "${course.title}".` : 'Changes saved.');
    } else {
      toast.info(course.title.trim() ? `Draft saved: "${course.title}".` : 'Draft saved.');
    }
    navigation.goBack();
  };

  // First push the latest metadata, then publish. For an already-published
  // course we unpublish first so the publish call doesn't 409 with INVALID_STATE;
  // edits to semesters/subjects/lessons/batches have already round-tripped via
  // their own API calls during editing.
  const onPublish = async () => {
    if (!courseId) { toast.error('Course not saved yet.'); return; }
    setPublishing(true);
    try {
      // Push current metadata in case the user typed something but hasn't tabbed away.
      if (course.title.trim()) {
        const patch: Parameters<typeof updateCourse>[1] = {
          title:       course.title.trim(),
          description: course.description.trim(),
        };
        if (course.coverImageUrl.trim()) patch.coverImageUrl = course.coverImageUrl.trim();
        await updateCourse(courseId, patch).catch(() => { /* non-fatal */ });
      }

      if (isPublished) {
        // Take the course offline first so /publish doesn't reject with INVALID_STATE.
        // If it's already not-published (raced), proceed to publish anyway.
        try {
          await unpublishCourse(courseId);
        } catch (e) {
          if (!(e instanceof ApiError && e.code === 'INVALID_STATE')) throw e;
        }
      }

      await publishCourse(courseId);
      toast.success(isPublished
        ? `"${course.title}" re-published.`
        : `"${course.title}" published!`,
      );
      navigation.goBack();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === 'EMPTY_SEMESTER') toast.error('Every semester needs at least one subject.');
        else if (err.code === 'NO_SEMESTERS') toast.error('Add at least one semester first.');
        else if (err.code === 'INVALID_STATE' && !isPublished) toast.error('This course is already published.');
        else if (err.code === 'INVALID_STATE' && isPublished) {
          // Unpublish succeeded but publish failed — course is now offline.
          toast.error('Course is now unpublished. Fix the issue and try again.');
          setIsPublished(false);
        }
        else toast.error(err.message);
      } else { toast.error('Publish failed. Try again.'); }
    } finally { setPublishing(false); }
  };

  const openLesson = (semesterId: string, subjectId: string, lessonId: string) => {
    navigation.navigate('LessonEditor', { semesterId, subjectId, lessonId });
  };

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title={isEditing ? 'Edit course' : 'New course'}
        subtitle={`${course.semesters.length} semesters · ${lessonCount} lessons`}
        leading={<IconBtn onPress={() => navigation.goBack()}><ArrowLeft size={20} color={colors.primary} /></IconBtn>}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {isPublished ? (
          <View style={styles.liveBanner}>
            <View style={styles.liveDot} />
            <Text style={styles.liveBannerText}>
              This course is live. Re-publishing briefly takes it offline.
            </Text>
          </View>
        ) : null}

        {/* Course basics */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Course basics</Text>
          <View style={{ gap: 12 }}>
            <Field label="Course title">
              <TextInput
                value={course.title}
                onChangeText={setTitle}
                placeholder="e.g. Mathematics Foundations"
                placeholderTextColor={colors.muted}
                style={styles.input}
                maxLength={200}
              />
            </Field>

            <Field label="Description">
              <TextInput
                value={course.description}
                onChangeText={setDescription}
                placeholder="What will students learn?"
                placeholderTextColor={colors.muted}
                multiline
                style={[styles.input, styles.textarea]}
                textAlignVertical="top"
                maxLength={5000}
              />
            </Field>

            <Field label="Cover image (optional)">
              <CoverImagePicker
                value={course.coverImageUrl}
                onChange={setCoverImageUrl}
              />
            </Field>
          </View>
        </View>

        {/* ── Section 2: Batches & timelines ─────────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionLabel}>Batches & timelines</Text>
            <Text style={styles.muted}>{batches.length} batch{batches.length === 1 ? '' : 'es'}</Text>
          </View>

          {batches.length === 0 ? (
            <View style={styles.emptyCurriculum}>
              <View style={styles.emptyIco}>
                <Package size={20} color={colors.bodyGreen} />
              </View>
              <Text style={styles.emptyTitle}>No batches yet</Text>
              <Text style={styles.emptyBody}>
                Add intake batches to define when students can enroll and when the course runs.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {batches.map((b) => {
                const isDraft   = b.state === 'draft';
                const isOpen    = b.state === 'open';
                const acting    = batchActionId === b.id;
                const mutable   = isDraft;
                return (
                  <View key={b.id} style={styles.batchCard}>
                    <View style={styles.batchCardHead}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.batchName}>{b.name}</Text>
                      </View>
                      {isOpen          && <View style={styles.badgeOpen}><Text style={styles.badgeOpenText}>Open</Text></View>}
                      {b.state === 'closed' && <View style={styles.badgeClosed}><Text style={styles.badgeClosedText}>Closed</Text></View>}
                      {isDraft         && <View style={styles.badgeDraft}><Text style={styles.badgeDraftText}>Draft</Text></View>}
                      <Pressable
                        hitSlop={8}
                        disabled={!mutable}
                        onPress={() => openEditBatch(b)}
                        style={[styles.batchBtn, !mutable && { opacity: 0.35 }]}
                      >
                        <Pencil size={13} color={colors.bodyGreen} />
                      </Pressable>
                      <Pressable
                        hitSlop={8}
                        disabled={!mutable}
                        onPress={() => onDeleteBatch(b)}
                        style={[styles.batchBtn, !mutable && { opacity: 0.35 }]}
                      >
                        <Trash2 size={13} color={colors.muted} />
                      </Pressable>
                    </View>

                    <View style={styles.batchDateRow}>
                      <CalendarDays size={12} color={colors.bodyGreen} />
                      <Text style={styles.batchDateLabel}>Enrolment</Text>
                      <Text style={styles.batchDateValue}>
                        {b.intakeStart?.slice(0,10) ?? '—'} – {b.intakeEnd?.slice(0,10) ?? '—'}
                      </Text>
                    </View>

                    {b.scheduledOpenAt ? (
                      <View style={styles.batchDateRow}>
                        <Clock size={12} color={colors.bodyGreen} />
                        <Text style={styles.batchDateLabel}>Auto-opens</Text>
                        <Text style={styles.batchDateValue}>{b.scheduledOpenAt.slice(0, 16).replace('T', ' ')}</Text>
                      </View>
                    ) : null}

                    <View style={styles.batchDateRow}>
                      <UsersIco size={12} color={colors.bodyGreen} />
                      <Text style={styles.batchDateLabel}>Capacity</Text>
                      <Text style={styles.batchDateValue}>{b.capacity != null ? String(b.capacity) : 'No cap'}</Text>
                    </View>

                    {/* Open / Close lifecycle actions — spec §7.5 / §7.6 */}
                    {(isDraft || isOpen) && (
                      <View style={styles.batchActionRow}>
                        {isDraft && (
                          <Pressable
                            disabled={acting}
                            onPress={() => onOpenBatch(b)}
                            style={[styles.batchActionBtn, acting && { opacity: 0.5 }]}
                          >
                            <Play size={12} color={colors.primary} />
                            <Text style={styles.batchActionText}>{acting ? 'Opening…' : 'Open'}</Text>
                          </Pressable>
                        )}
                        {isOpen && (
                          <Pressable
                            disabled={acting}
                            onPress={() => onCloseBatch(b)}
                            style={[styles.batchActionBtn, acting && { opacity: 0.5 }]}
                          >
                            <Lock size={12} color={colors.primary} />
                            <Text style={styles.batchActionText}>{acting ? 'Closing…' : 'Close'}</Text>
                          </Pressable>
                        )}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}

          <Pressable
            style={[styles.addSemester, !courseId && { opacity: 0.4 }]}
            onPress={openAddBatch}
            disabled={!courseId}
          >
            <Plus size={16} color={colors.primary} />
            <Text style={styles.addSemesterText}>Add a batch</Text>
          </Pressable>
        </View>

        {/* ── Section 3: Curriculum ────────────────────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionLabel}>Curriculum</Text>
            <Text style={styles.muted}>{course.semesters.length} semesters</Text>
          </View>

          {course.semesters.length === 0 ? (
            <View style={styles.emptyCurriculum}>
              <View style={styles.emptyIco}>
                <Layers size={22} color={colors.bodyGreen} />
              </View>
              <Text style={styles.emptyTitle}>No semesters yet</Text>
              <Text style={styles.emptyBody}>Add the first semester, then break it down into subjects and lessons.</Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {course.semesters.map((sem) => {
                const isOpen = !!expanded[sem.id];
                return (
                  <View key={sem.id} style={styles.semester}>
                    <Pressable
                      style={styles.semesterHead}
                      onPress={() => setExpanded((p) => ({ ...p, [sem.id]: !isOpen }))}
                    >
                      <View style={styles.semesterIco}>
                        <GraduationCap size={16} color={colors.accent} />
                      </View>
                      <TextInput
                        value={sem.title}
                        onChangeText={(v) => onRenameSemester(sem.id, v)}
                        placeholder="Semester title"
                        placeholderTextColor="rgba(255,255,255,0.4)"
                        style={styles.semesterTitle}
                      />
                      <View style={{ alignItems: 'flex-end', gap: 1 }}>
                        <Text style={styles.semesterCount}>
                          {sem.subjects.length} subj · {sem.subjects.reduce((n, s) => n + s.lessons.length, 0)} lsn
                        </Text>
                        {((sem as any).openDate || (sem as any).endDate) ? (
                          <Text style={styles.semesterDates}>
                            {(sem as any).openDate?.slice(0,10) ?? '—'} – {(sem as any).endDate?.slice(0,10) ?? '—'}
                          </Text>
                        ) : null}
                      </View>
                      <Pressable
                        hitSlop={8}
                        onPress={() => onRemoveSemester(sem.id)}
                        style={styles.headBtn}
                      >
                        <Trash2 size={14} color="rgba(255,255,255,0.55)" />
                      </Pressable>
                      <View style={styles.headBtn}>
                        {isOpen
                          ? <ChevronUp size={16} color={colors.white} />
                          : <ChevronDown size={16} color={colors.white} />}
                      </View>
                    </Pressable>

                    {isOpen && (
                      <View style={styles.semesterBody}>

                        {/* ── Semester date fields ─────────────────────── */}
                        <View style={styles.semDateRow}>
                          <View style={styles.semDateField}>
                            <Text style={styles.semDateLabel}>Open date</Text>
                            <DatePickerInput
                              value={(sem as any).openDate ?? ''}
                              onChange={(v) => onUpdateSemesterDates(sem.id, 'openDate', v)}
                              placeholder="YYYY-MM-DD"
                            />
                          </View>
                          <View style={styles.semDateField}>
                            <Text style={styles.semDateLabel}>End date</Text>
                            <DatePickerInput
                              value={(sem as any).endDate ?? ''}
                              onChange={(v) => onUpdateSemesterDates(sem.id, 'endDate', v)}
                              placeholder="YYYY-MM-DD"
                            />
                          </View>
                        </View>

                        {sem.subjects.length === 0 ? (
                          <View style={styles.subjectEmpty}>
                            <Hash size={12} color={colors.muted} />
                            <Text style={styles.subjectEmptyText}>No subjects yet</Text>
                          </View>
                        ) : (
                          sem.subjects.map((sub) => {
                            const subExpanded = !!expandedSubject[sub.id];
                            return (
                            <View key={sub.id} style={styles.subject}>
                              <View style={styles.subjectHead}>
                                <View style={styles.subjectIco}>
                                  <BookOpen size={14} color={colors.primary} />
                                </View>
                                <TextInput
                                  value={sub.title}
                                  onChangeText={(v) => onRenameSubject(sem.id, sub.id, v)}
                                  placeholder="Subject title"
                                  placeholderTextColor={colors.muted}
                                  style={styles.subjectTitle}
                                />
                                <Pressable
                                  hitSlop={8}
                                  onPress={() => setExpandedSubject((p) => ({ ...p, [sub.id]: !subExpanded }))}
                                  style={styles.subjectEditBtn}
                                >
                                  <Pencil size={13} color={subExpanded ? colors.primary : colors.muted} />
                                </Pressable>
                                <Pressable
                                  hitSlop={8}
                                  onPress={() => onRemoveSubject(sem.id, sub.id)}
                                >
                                  <Trash2 size={14} color={colors.muted} />
                                </Pressable>
                              </View>

                              {/* ── Subject detail fields (expand on pencil tap) ── */}
                              {subExpanded && (
                                <View style={styles.subjectDetails}>
                                  <Text style={styles.subDetailLabel}>Description</Text>
                                  <TextInput
                                    value={(sub as any).description ?? ''}
                                    onChangeText={(v) => onUpdateSubjectDetails(sem.id, sub.id, 'description', v)}
                                    placeholder="Subject description…"
                                    placeholderTextColor={colors.muted}
                                    style={styles.subDetailInput}
                                    multiline
                                    numberOfLines={3}
                                  />
                                  <Text style={styles.subDetailLabel}>YouTube URL</Text>
                                  <TextInput
                                    value={(sub as any).youtubeVideoId ?? ''}
                                    onChangeText={(v) => onUpdateSubjectDetails(sem.id, sub.id, 'youtubeVideoId', v)}
                                    placeholder="https://www.youtube.com/watch?v=…"
                                    placeholderTextColor={colors.muted}
                                    style={styles.subDetailInput}
                                    autoCapitalize="none"
                                    keyboardType="url"
                                  />
                                </View>
                              )}

                              {sub.lessons.map((lesson, i) => (
                                <Pressable
                                  key={lesson.id}
                                  onPress={() => openLesson(sem.id, sub.id, lesson.id)}
                                  style={styles.lessonRow}
                                >
                                  <View style={styles.lessonNum}>
                                    <Text style={styles.lessonNumText}>{i + 1}</Text>
                                  </View>
                                  <View style={{ flex: 1 }}>
                                    <Text style={styles.lessonTitle} numberOfLines={1}>
                                      {lesson.title || 'Untitled lesson'}
                                    </Text>
                                    <Text style={styles.lessonMeta}>
                                      {lesson.url ? '· Video' : '· No video'}
                                      {lesson.attachments.length ? `  ·  ${lesson.attachments.length} attachment${lesson.attachments.length === 1 ? '' : 's'}` : ''}
                                    </Text>
                                  </View>
                                  <Pressable
                                    hitSlop={6}
                                    onPress={() => removeLesson(sem.id, sub.id, lesson.id)}
                                  >
                                    <Trash2 size={13} color={colors.muted} />
                                  </Pressable>
                                </Pressable>
                              ))}

                              <Pressable
                                style={styles.addLine}
                                onPress={() => onAddLesson(sem.id, sub.id)}
                              >
                                <FilePlus size={14} color={colors.primary} />
                                <Text style={styles.addLineText}>Add lesson</Text>
                              </Pressable>
                            </View>
                            );
                          })
                        )}

                        <Pressable
                          style={styles.addSubject}
                          onPress={() => onOpenSubjectModal(sem.id)}
                        >
                          <Plus size={14} color={colors.primary} />
                          <Text style={styles.addSubjectText}>Add subject</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}

          <Pressable
            style={[styles.addSemester, !courseId && { opacity: 0.4 }]}
            onPress={onAddSemester}
            disabled={!courseId}
          >
            <Plus size={16} color={colors.primary} />
            <Text style={styles.addSemesterText}>Add semester</Text>
          </Pressable>
        </View>
        <DebugPanel
          tags={[
            'semesters.create', 'semesters.update',
            'subjects.create', 'subjects.update',
            'lessons.create',
            'courses.publish',
            'batches.list', 'batches.create', 'batches.update', 'batches.delete',
            'batches.getById', 'batches.open', 'batches.close',
          ]}
          title="Builder debug"
        />
      </ScrollView>

      {/* Sticky save bar */}
      <View style={styles.stickyBar}>
        <View style={{ flex: 1 }}>
          <Button variant="secondary" size="lg" full onPress={onSaveDraft}>
            {isPublished ? 'Save changes' : 'Save draft'}
          </Button>
        </View>
        <View style={{ flex: 1 }}>
          <Button
            size="lg" full
            disabled={!course.title.trim() || course.semesters.length === 0 || publishing}
            onPress={onPublish}
          >
            {publishing
              ? (isPublished ? 'Re-publishing…' : 'Publishing…')
              : (isPublished ? 'Re-publish updates' : 'Publish')}
          </Button>
        </View>
      </View>

      {/* ── Add / Edit batch modal ─────────────────────────────────────────── */}
      <Modal transparent animationType="slide" visible={batchModal !== null} onRequestClose={() => setBatchModal(null)}>
        <Pressable style={subStyles.backdrop} onPress={() => setBatchModal(null)}>
          <Pressable style={subStyles.sheet} onPress={() => {}}>
            <Text style={subStyles.title}>
              {batchModal === 'add' ? 'Add batch' : 'Edit batch'}
            </Text>

            <TextInput
              style={subStyles.input}
              value={batchName}
              onChangeText={(t) => { setBatchName(t); setBatchError(''); }}
              placeholder="Batch name *  e.g. June 2026 Batch"
              placeholderTextColor="#999"
              autoFocus
            />

            <Text style={subStyles.groupLabel}>Enrolment window *</Text>
            <View style={subStyles.dateRow}>
              <DatePickerInput
                style={{ flex: 1 }}
                value={batchIntakeS}
                onChange={(v) => { setBatchIntakeS(v); setBatchError(''); }}
                placeholder="Start date"
              />
              <Text style={subStyles.dateSep}>–</Text>
              <DatePickerInput
                style={{ flex: 1 }}
                value={batchIntakeE}
                onChange={(v) => { setBatchIntakeE(v); setBatchError(''); }}
                placeholder="End date"
              />
            </View>

            <Text style={subStyles.groupLabel}>Scheduled auto-open (optional)</Text>
            <DatePickerInput
              value={batchScheduledOpen}
              onChange={(v) => { setBatchScheduledOpen(v); setBatchError(''); }}
              placeholder="YYYY-MM-DD"
            />

            <Text style={subStyles.groupLabel}>Capacity (optional)</Text>
            <TextInput
              style={subStyles.input}
              value={batchCapacity}
              onChangeText={(t) => { setBatchCapacity(t); setBatchError(''); }}
              placeholder="e.g. 50  (leave blank for no cap)"
              placeholderTextColor="#999"
              keyboardType="number-pad"
            />

            <Text style={subStyles.note}>
              Batches start in <Text style={{ fontWeight: '700' }}>Draft</Text>. Open and Close them from the row buttons.
            </Text>

            {batchError ? <Text style={subStyles.error}>{batchError}</Text> : null}

            <Button full disabled={batchSaving} onPress={onSubmitBatch}>
              {batchSaving ? 'Saving…' : batchModal === 'add' ? 'Add batch' : 'Save changes'}
            </Button>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Add semester modal ─────────────────────────────────────────────── */}
      <Modal transparent animationType="slide" visible={semModal} onRequestClose={() => setSemModal(false)}>
        <Pressable style={subStyles.backdrop} onPress={() => setSemModal(false)}>
          <Pressable style={subStyles.sheet} onPress={() => {}}>
            <Text style={subStyles.title}>Add semester</Text>
            <TextInput
              style={subStyles.input}
              value={semTitle}
              onChangeText={(t) => { setSemTitle(t); setSemError(''); }}
              placeholder="Semester title *"
              placeholderTextColor="#999"
              autoFocus
            />
            <Text style={subStyles.groupLabel}>Semester timeline (optional)</Text>
            <View style={subStyles.dateRow}>
              <DatePickerInput
                style={{ flex: 1 }}
                value={semOpenDate}
                onChange={(v) => { setSemOpenDate(v); setSemError(''); }}
                placeholder="Opens"
              />
              <Text style={subStyles.dateSep}>–</Text>
              <DatePickerInput
                style={{ flex: 1 }}
                value={semEndDate}
                onChange={(v) => { setSemEndDate(v); setSemError(''); }}
                placeholder="Ends"
              />
            </View>
            {semError ? <Text style={subStyles.error}>{semError}</Text> : null}
            <Button full disabled={semSaving} onPress={onSubmitSemester}>
              {semSaving ? 'Adding…' : 'Add semester'}
            </Button>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Add subject modal */}
      <Modal transparent animationType="slide" visible={subModal !== null} onRequestClose={() => setSubModal(null)}>
        <Pressable style={subStyles.backdrop} onPress={() => setSubModal(null)}>
          <Pressable style={subStyles.sheet} onPress={() => {}}>
            <Text style={subStyles.title}>Add subject</Text>
            <TextInput
              style={subStyles.input}
              value={subTitle}
              onChangeText={(t) => { setSubTitle(t); setSubError(''); }}
              placeholder="Subject title *"
              placeholderTextColor="#999"
              autoFocus
              maxLength={200}
            />
            <TextInput
              style={[subStyles.input, subStyles.multi]}
              value={subDesc}
              onChangeText={(t) => { setSubDesc(t); setSubError(''); }}
              placeholder="Description (optional)"
              placeholderTextColor="#999"
              multiline
              maxLength={2000}
            />
            <TextInput
              style={subStyles.input}
              value={subUrl}
              onChangeText={(t) => { setSubUrl(t); setSubError(''); }}
              placeholder="YouTube URL or video ID (optional)"
              placeholderTextColor="#999"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
            {subError ? <Text style={subStyles.error}>{subError}</Text> : null}
            <Button full disabled={subSaving} onPress={onSubmitSubject}>
              {subSaving ? 'Adding…' : 'Add subject'}
            </Button>
          </Pressable>
        </Pressable>
      </Modal>

    </ScreenContainer>
  );
}

const subStyles = StyleSheet.create({
  backdrop:           { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet:              { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, gap: 12 },
  title:              { fontSize: 17, fontWeight: '700', color: '#152A24' },
  input:              { backgroundColor: '#F5F5F5', borderRadius: 12, padding: 14, fontSize: 14, color: '#152A24' },
  multi:              { minHeight: 70, textAlignVertical: 'top' as const },
  error:              { fontSize: 12, color: '#E53E3E', fontWeight: '600' },
  groupLabel:         { fontSize: 11, fontWeight: '700', color: '#6B7280', textTransform: 'uppercase' as const, letterSpacing: 0.5 },
  dateRow:            { flexDirection: 'row' as const, alignItems: 'center', gap: 8 },
  dateSep:            { fontSize: 16, color: '#9CA3AF', fontWeight: '600' },
  stateRow:           { flexDirection: 'row' as const, gap: 8 },
  stateChip:          { flex: 1, paddingVertical: 9, borderRadius: 10, backgroundColor: '#F3F4F6', alignItems: 'center' as const, borderWidth: 1, borderColor: '#E5E7EB' },
  stateChipActive:    { backgroundColor: '#152A24', borderColor: '#152A24' },
  stateChipText:      { fontSize: 13, fontWeight: '700', color: '#6B7280' },
  stateChipTextActive:{ color: '#BCE955' },
  note:               { fontSize: 12, color: '#6B7280', lineHeight: 17 },
});

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body: { padding: 16, gap: 16, paddingBottom: 110 },
  section: {
    padding: 14, gap: 14,
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 16,
  },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: colors.bodyGreen, letterSpacing: 0.6, textTransform: 'uppercase' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  muted: { fontSize: 11, color: colors.muted },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: colors.primary },

  input: {
    backgroundColor: colors.lightGray,
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 12,
    paddingHorizontal: 14, height: 46,
    fontSize: 14, color: colors.primary,
  },
  textarea: { height: 90, paddingTop: 12, paddingBottom: 12 },

  emptyCurriculum: {
    alignItems: 'center', padding: 24, gap: 6,
    backgroundColor: colors.lightGray, borderRadius: 12,
  },
  emptyIco: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { fontSize: 14, fontWeight: '700', color: colors.primary, marginTop: 4 },
  emptyBody: { fontSize: 12, color: colors.bodyGreen, textAlign: 'center', maxWidth: 240, lineHeight: 16 },

  // Semester (dark card)
  semester: {
    backgroundColor: colors.brand,
    borderRadius: 14,
    overflow: 'hidden',
  },
  semesterHead: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    padding: 10, paddingRight: 6,
  },
  semesterIco: {
    width: 30, height: 30, borderRadius: 8,
    backgroundColor: 'rgba(188,233,85,0.16)',
    alignItems: 'center', justifyContent: 'center',
  },
  semesterTitle: {
    flex: 1, color: colors.white,
    fontSize: 14, fontWeight: '700', padding: 0, letterSpacing: -0.2,
  },
  semesterCount: { color: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: '600' },
  semesterDates: { color: 'rgba(188,233,85,0.7)', fontSize: 9, fontWeight: '600' },

  // Batch cards
  batchCard:     { backgroundColor: colors.lightGray, borderRadius: 12, padding: 12, gap: 6, borderColor: colors.stroke, borderWidth: 1 },
  batchCardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  batchName:     { fontSize: 13, fontWeight: '700', color: colors.primary },
  batchBtn:      { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  batchDateRow:  { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 4 },
  batchDateLabel:{ fontSize: 10, fontWeight: '600', color: colors.muted, textTransform: 'uppercase' as const, width: 56 },
  batchDateValue:{ fontSize: 12, fontWeight: '600', color: colors.primary },
  badgeOpen:     { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999, backgroundColor: 'rgba(61,181,95,0.15)' },
  badgeOpenText: { fontSize: 10, fontWeight: '700', color: '#22C55E' },
  badgeClosed:   { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999, backgroundColor: 'rgba(239,68,68,0.12)' },
  badgeClosedText:{ fontSize: 10, fontWeight: '700', color: '#EF4444' },
  badgeDraft:    { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999, backgroundColor: 'rgba(217,119,6,0.12)' },
  badgeDraftText:{ fontSize: 10, fontWeight: '700', color: '#D97706' },
  batchActionRow:{ flexDirection: 'row', gap: 8, paddingTop: 4 },
  batchActionBtn:{
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 6,
    backgroundColor: colors.surface, borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 9999,
  },
  batchActionText:{ fontSize: 12, fontWeight: '700', color: colors.primary },
  headBtn: {
    width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  semesterBody: {
    padding: 8, paddingTop: 0, gap: 10,
  },

  // Subject (light card inside semester)
  subject: {
    backgroundColor: colors.surface,
    borderRadius: 12, padding: 10, gap: 6,
  },
  // Semester date row
  semDateRow:   { flexDirection: 'row', gap: 8, marginBottom: 10 },
  semDateField: { flex: 1, gap: 4 },
  semDateLabel: { fontSize: 10, fontWeight: '600', color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: 0.6 },

  subjectHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  subjectEditBtn: { padding: 2 },
  subjectIco: {
    width: 26, height: 26, borderRadius: 8,
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center',
  },
  subjectTitle: {
    flex: 1, fontSize: 13, fontWeight: '700', color: colors.primary, padding: 0,
  },
  subjectDetails: {
    marginTop: 8, paddingTop: 8, gap: 6,
    borderTopColor: colors.stroke2, borderTopWidth: StyleSheet.hairlineWidth,
  },
  subDetailLabel: { fontSize: 10, fontWeight: '600', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.6 },
  subDetailInput: {
    fontSize: 13, color: colors.primary, padding: 8,
    backgroundColor: colors.pageBg, borderRadius: 8,
    borderColor: colors.stroke, borderWidth: 1,
    textAlignVertical: 'top',
  },
  subjectEmpty: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    padding: 12, justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 10,
  },
  subjectEmptyText: { fontSize: 11, color: 'rgba(255,255,255,0.6)' },

  // Lesson row
  lessonRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 8, paddingHorizontal: 6,
    borderTopColor: colors.stroke2, borderTopWidth: StyleSheet.hairlineWidth,
  },
  lessonNum: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center',
  },
  lessonNumText: { fontSize: 10, fontWeight: '700', color: colors.primary },
  lessonTitle: { fontSize: 13, fontWeight: '600', color: colors.primary },
  lessonMeta: { fontSize: 10, color: colors.muted, marginTop: 1 },

  addLine: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 8,
    justifyContent: 'center',
    borderColor: colors.stroke, borderWidth: 1, borderRadius: 10, borderStyle: 'dashed',
    marginTop: 4,
  },
  addLineText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  addSubject: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 10,
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 10,
  },
  addSubjectText: { fontSize: 12, fontWeight: '700', color: colors.white },
  addSemester: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 12,
    justifyContent: 'center',
    backgroundColor: colors.lightGray, borderRadius: 12,
  },
  addSemesterText: { fontSize: 13, fontWeight: '700', color: colors.primary },

  liveBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: colors.successBg,
    borderColor: colors.successDeep, borderWidth: 1,
    borderRadius: 12,
  },
  liveDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: colors.successDeep,
  },
  liveBannerText: { flex: 1, fontSize: 12, fontWeight: '600', color: colors.successDeep },

  stickyBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24,
    backgroundColor: colors.surface,
    borderTopColor: colors.stroke, borderTopWidth: 1,
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
});
