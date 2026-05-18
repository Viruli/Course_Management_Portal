// app.jsx — Assemble all screens into a DesignCanvas + Tweaks panel

const W = 320, H = 692;

function App() {
  return (
    <DesignCanvas>
      <DCSection id="onboarding" title="01 · Onboarding & Auth" subtitle="First launch, sign in, sign up, password reset">
        <DCArtboard id="lang"    label="Language picker" width={W} height={H}><ScreenLanguage /></DCArtboard>
        <DCArtboard id="welcome" label="Welcome"         width={W} height={H}><ScreenWelcome /></DCArtboard>
        <DCArtboard id="signin"  label="Sign in · email + Apple/Google" width={W} height={H}><ScreenSignIn /></DCArtboard>
        <DCArtboard id="signup"  label="Sign up · members auto-approve" width={W} height={H}><ScreenSignUp /></DCArtboard>
        <DCArtboard id="forgot"  label="Forgot password" width={W} height={H}><ScreenForgot /></DCArtboard>
      </DCSection>

      <DCSection id="member" title="02 · Member" subtitle="Default role after sign-up — Cell Groups + request to become a student">
        <DCArtboard id="m-home"    label="Member home"            width={W} height={H}><ScreenMemberHome /></DCArtboard>
        <DCArtboard id="m-cells"   label="Cell Groups · disabled state" width={W} height={H}><ScreenMemberCells /></DCArtboard>
        <DCArtboard id="m-cell"    label="My cell detail"         width={W} height={H}><ScreenMemberCellDetail /></DCArtboard>
        <DCArtboard id="m-empty"   label="Bible School · become a student" width={W} height={H}><ScreenMemberBibleEmpty /></DCArtboard>
        <DCArtboard id="m-pending" label="Student request · pending" width={W} height={H}><ScreenMemberBiblePending /></DCArtboard>
      </DCSection>

      <DCSection id="student" title="03 · Student · Bible School" subtitle="Browse → enroll → my learning → semester → subject → lesson">
        <DCArtboard id="s-home"    label="Bible School home"      width={W} height={H}><ScreenStudentBibleHome /></DCArtboard>
        <DCArtboard id="s-browse"  label="Browse all courses"     width={W} height={H}><ScreenStudentBrowse /></DCArtboard>
        <DCArtboard id="s-course-browse" label="Course detail · browse-only (no lessons)" width={W} height={H}><ScreenStudentCourseBrowse /></DCArtboard>
        <DCArtboard id="s-batch"   label="Request to join a batch" width={W} height={H}><ScreenStudentBatchRequest /></DCArtboard>
        <DCArtboard id="s-mine"    label="My Learning · in progress / enrolled / done" width={W} height={H}><ScreenStudentMyLearning /></DCArtboard>
        <DCArtboard id="s-course"  label="Course view · semester 2 locked by timeline" width={W} height={H}><ScreenStudentCourseView /></DCArtboard>
        <DCArtboard id="s-subject" label="Subject · YouTube intro + lessons" width={W} height={H}><ScreenStudentSubject /></DCArtboard>
        <DCArtboard id="s-lesson"  label="Lesson · YouTube embed + attachments" width={W} height={H}><ScreenStudentLesson /></DCArtboard>
      </DCSection>

      <DCSection id="leader" title="04 · G12 Leader / Leader · Cell Groups" subtitle="Dashboard, create cell, add members, file the report">
        <DCArtboard id="l-home"    label="Cells dashboard + analytics" width={W} height={H}><ScreenLeaderCells /></DCArtboard>
        <DCArtboard id="l-create"  label="Create cell" width={W} height={H}><ScreenLeaderCreateCell /></DCArtboard>
        <DCArtboard id="l-report"  label="Cell report · all 16 fields" width={W} height={H}><ScreenLeaderReportForm /></DCArtboard>
        <DCArtboard id="l-history" label="Report history" width={W} height={H}><ScreenLeaderReportHistory /></DCArtboard>
      </DCSection>

      <DCSection id="admin" title="05 · Admin" subtitle="Approve student requests + enrolments · author courses · manage users">
        <DCArtboard id="a-home"     label="Admin home · platform health" width={W} height={H}><ScreenAdminHome /></DCArtboard>
        <DCArtboard id="a-approv"   label="Approvals queue · student req + enrolments" width={W} height={H}><ScreenAdminApprovals /></DCArtboard>
        <DCArtboard id="a-courses"  label="Courses · published / drafts / archived" width={W} height={H}><ScreenAdminCourses /></DCArtboard>
        <DCArtboard id="a-edit"     label="Edit course · batches + curriculum with timelines" width={W} height={H}><ScreenAdminCourseEdit /></DCArtboard>
        <DCArtboard id="a-lesson"   label="Add lesson · YouTube + attachments" width={W} height={H}><ScreenAdminAddLesson /></DCArtboard>
        <DCArtboard id="a-users"    label="Users · search, filter, manage" width={W} height={H}><ScreenAdminUsers /></DCArtboard>
        <DCArtboard id="a-promote"  label="Promote member → G12 / Leader" width={W} height={H}><ScreenAdminPromote /></DCArtboard>
        <DCArtboard id="a-more"     label="Admin more menu" width={W} height={H}><ScreenAdminMore role="Admin" /></DCArtboard>
      </DCSection>

      <DCSection id="super" title="06 · Super Admin" subtitle="Adds: manage admins · audit log">
        <DCArtboard id="sa-more"    label="Super Admin more menu" width={W} height={H}><ScreenAdminMore role="Super Admin" /></DCArtboard>
        <DCArtboard id="sa-admins"  label="Administrators · active + invited" width={W} height={H}><ScreenSuperAdminAdmins /></DCArtboard>
        <DCArtboard id="sa-audit"   label="Audit log · system events" width={W} height={H}><ScreenSuperAdminAudit /></DCArtboard>
      </DCSection>

      <DCSection id="profile" title="07 · Profile · shared by all roles" subtitle="Profile, edit, change password, language (English + Sinhala proof)">
        <DCArtboard id="p-profile"  label="Profile · student"        width={W} height={H}><ScreenProfileStudent /></DCArtboard>
        <DCArtboard id="p-edit"     label="Edit profile · light/dark/system" width={W} height={H}><ScreenEditProfile /></DCArtboard>
        <DCArtboard id="p-pw"       label="Change password"          width={W} height={H}><ScreenChangePassword /></DCArtboard>
        <DCArtboard id="p-lang"     label="Language switcher"        width={W} height={H}><ScreenLanguageSwitcher /></DCArtboard>
        <DCArtboard id="p-sinhala"  label="Profile · in Sinhala (සිංහල)" width={W} height={H}><ScreenProfileSinhala /></DCArtboard>
      </DCSection>
    </DesignCanvas>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
