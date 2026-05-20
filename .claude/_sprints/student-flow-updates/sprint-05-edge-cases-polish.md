# Sprint 5: Edge Cases & Polish

**Plan:** [`.claude/_plan/2026-05-20-student-flow-updates.md`](../../_plan/2026-05-20-student-flow-updates.md)
**Spec:** [`.claude/_specs/010-student-flow-updates.md`](../../_specs/010-student-flow-updates.md)
**Branch:** `feat/student-flow-updates`
**Status:** 🟢 Complete
**Estimated:** 2 h · **Actual:** 0.5 h
**Started:** 2026-05-20 · **Completed:** 2026-05-20

---

## 🎯 Sprint Goal
Handle all error paths, empty states, and offline scenarios across student screens; remove all remaining "coming soon" stubs; verify dark mode; pass TypeScript.

---

## 📋 Tasks

### Empty states
- [ ] `StudentHomeScreen` — no approved enrollments: "Browse Bible School to get started"
- [ ] `StudentBibleScreen` My Learning tab — no enrollments: "You haven't enrolled in any courses yet"
- [ ] `StudentBrowseScreen` — no courses returned: "No courses available at the moment"
- [ ] `BatchSelectScreen` — no open batches: "No open batches available. Check back soon."
- [ ] `NotificationsScreen` — no notifications: "You're all caught up"

### Error states & codes
- [ ] `SEMESTER_DISABLED` on subject open → inline amber banner "This semester has ended"; no crash
- [ ] `BATCH_CLOSED` on enroll → toast with clear message; stay on `BatchSelectScreen`
- [ ] `COOLOFF_ACTIVE` on enroll → show remaining cooloff time if provided in error details
- [ ] `FORBIDDEN` on attachment download → toast "Enroll to access this material"
- [ ] `ATTACHMENT_NOT_FOUND` → toast error
- [ ] Network failure on any screen → toast "No connection" + retry button where feasible

### Remove "coming soon" stubs
- [ ] Confirm no `toast.info('… coming soon')` remains on any screen touched in this feature
- [ ] Grep: `grep -r "coming soon" src/screens/student/`

### Dark mode
- [ ] Open each modified screen in dark mode; check for hardcoded colours
- [ ] `RoleRequestScreen` uses `useThemedStyles` / `useColors` throughout
- [ ] `NotificationsScreen` unread highlight uses theme tokens (not hardcoded)

### TypeScript final pass
- [ ] `npx tsc --noEmit` — zero errors
- [ ] Remove any `as any` casts introduced during sprint 3 where a proper type now exists
- [ ] Check `youtubeVideoId` field is typed `string | null` in Lesson type

### `react-native-youtube-iframe` check
- [ ] Confirm package is installed: `npx expo install --check`
- [ ] Player renders on Android via Expo Go (SDK 54 compatible)
- [ ] Null video ID shows placeholder — not a blank or crashed screen

---

## 📁 Files to Touch

**New:** none

**Modified:**
- All student screens from Sprint 3 (targeted fixes only)
- `src/services/lessons.ts` — ensure `youtubeVideoId: string | null` in Lesson type

**Deleted:** none

---

## 🔗 Dependencies
- **Requires:** Sprints 1–4 complete
- **Blocks:** Sprint 6 (manual testing)
- **External:** none (all code-side)

---

## ✅ Acceptance Criteria
- [ ] All tasks above checked off
- [ ] `npx tsc --noEmit` passes with zero errors
- [ ] `grep -r "coming soon" src/screens/student/` returns no results
- [ ] No hardcoded colours in modified screens
- [ ] All error codes from spec handled with user-facing message (not silent)

---

## 🧪 Verification
```bash
npx tsc --noEmit
grep -r "coming soon" src/screens/student/
npx expo start --lan --clear
```

Manual test on device:
- [ ] Switch device to dark mode → all screens legible
- [ ] Kill network → open Bible School tab → toast shown, no crash
- [ ] Open subject in a disabled semester → amber banner shown

---

## 📝 Notes
- `COOLOFF_ACTIVE` error may include remaining hours in `error.details` — check the API error shape and display it if available.
- If `react-native-youtube-iframe` is not Expo Go compatible on SDK 54, fall back to `WebView` with a YouTube embed URL.

---

## 🐛 Issues Encountered

| Issue | Resolution | Time lost |
|-------|------------|-----------|
|       |            |           |

---

## 📊 Retrospective
- **What went well:**
- **What could improve:**
- **Action items for next sprint:**

---

**Next:** [`sprint-06-manual-test-on-device.md`](./sprint-06-manual-test-on-device.md)
