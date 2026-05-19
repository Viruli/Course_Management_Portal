import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  LayoutDashboard, ClipboardList, BookOpen, Users as UsersIco, Menu,
} from 'lucide-react-native';
import { AdminDashboardScreen } from '../screens/admin/AdminDashboardScreen';
import { ApprovalsScreen } from '../screens/admin/ApprovalsScreen';
import { CoursesScreen } from '../screens/admin/CoursesScreen';
import { CourseBuilderScreen } from '../screens/admin/CourseBuilderScreen';
import { CourseViewScreen } from '../screens/admin/CourseViewScreen';
import { SubjectDetailScreen } from '../screens/admin/SubjectDetailScreen';
import { LessonDetailScreen } from '../screens/admin/LessonDetailScreen';
import { LessonEditorScreen } from '../screens/admin/LessonEditorScreen';
import { MoreScreen } from '../screens/admin/MoreScreen';
import { AuditScreen } from '../screens/admin/AuditScreen';
import { PromoteMemberScreen } from '../screens/admin/PromoteMemberScreen';
import { AdminAddLeaderScreen } from '../screens/admin/AdminAddLeaderScreen';
import { UsersScreen } from '../screens/superadmin/UsersScreen';
import { UserDetailScreen } from '../screens/superadmin/UserDetailScreen';
import { NotificationsScreen } from '../screens/student/NotificationsScreen';
import { EditProfileScreen } from '../screens/shared/EditProfileScreen';
import { useCourseBuilderStore } from '../store/courseBuilderStore';
import { useApprovalsStore } from '../store/approvalsStore';
import { useNotificationsStore } from '../store/notificationsStore';
import type { Colors } from '../theme/colors';
import { useColors, useThemedStyles } from '../theme/useThemedStyles';

type TabId = 'dashboard' | 'approvals' | 'courses' | 'users' | 'more';

const Stack = createNativeStackNavigator();

const baseTabs: { id: TabId; label: string; Icon: any }[] = [
  { id: 'dashboard', label: 'Home',      Icon: LayoutDashboard },
  { id: 'approvals', label: 'Approvals', Icon: ClipboardList   },
  { id: 'courses',   label: 'Courses',   Icon: BookOpen        },
  { id: 'users',     label: 'Users',     Icon: UsersIco        },
  { id: 'more',      label: 'More',      Icon: Menu            },
];

function BottomNav({ active, onChange }: { active: TabId; onChange: (id: TabId) => void }) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  const regCount = useApprovalsStore((s) => s.registrations.filter((r) => r.state === 'pending').length);

  const badgeFor = (id: TabId) => id === 'approvals' ? regCount : 0;

  return (
    <SafeAreaView edges={['bottom']} style={styles.navWrap}>
      <View style={styles.nav}>
        {baseTabs.map((t) => {
          const isActive = t.id === active;
          const badge    = badgeFor(t.id);
          return (
            <Pressable key={t.id} onPress={() => onChange(t.id)} style={styles.item}>
              <View style={[styles.pill, isActive && styles.pillActive]}>
                <t.Icon size={18} color={isActive ? colors.accent : colors.bodyGreen} strokeWidth={isActive ? 2 : 1.75} />
                {badge > 0 ? (
                  <View style={styles.badge}><Text style={styles.badgeText}>{badge}</Text></View>
                ) : null}
              </View>
              <Text style={[styles.label, isActive && styles.labelActive]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

function AdminMain({ navigation }: any) {
  const colors   = useColors();
  const [tab, setTab] = React.useState<TabId>('dashboard');
  const initNew  = useCourseBuilderStore((s) => s.initNew);

  const onCourseCreated = (courseId: string, title: string, description: string, coverImageUrl: string) => {
    initNew(courseId, title, description, coverImageUrl);
    navigation.navigate('CourseBuilder');
  };
  const openView       = (courseId: string) => navigation.navigate('CourseView', { courseId });
  const openEdit       = (courseId: string) => navigation.navigate('CourseBuilder', { courseId });
  const goBell         = () => navigation.navigate('Notifications');
  const goAudit        = () => navigation.navigate('Audit');
  const goEditProfile  = () => navigation.navigate('EditProfile');
  const goPromote      = (uid?: string) => navigation.navigate('PromoteMember', { uid });
  const goLeaders      = () => navigation.navigate('AddLeader');

  return (
    <View style={{ flex: 1, backgroundColor: colors.pageBg }}>
      <View style={{ flex: 1 }}>
        {tab === 'dashboard' && (
          <AdminDashboardScreen
            onTabChange={(t) => {
              if (t === 'registrations' || t === 'enrolments') setTab('approvals');
              else setTab(t as TabId);
            }}
            onBell={goBell}
            onOpenAudit={goAudit}
            onOpenProfile={goEditProfile}
          />
        )}
        {tab === 'approvals' && <ApprovalsScreen />}
        {tab === 'courses'   && <CoursesScreen onCourse={openView} onEditCourse={openEdit} onCourseCreated={onCourseCreated} />}
        {tab === 'users'     && <UsersScreen navigation={navigation} />}
        {tab === 'more'      && (
          <MoreScreen
            role="admin"
            onOpenAudit={goAudit}
            onOpenCourses={() => setTab('courses')}
            onOpenStudents={() => setTab('users')}
            onOpenLeaders={goLeaders}
            onEditProfile={goEditProfile}
          />
        )}
      </View>
      <BottomNav active={tab} onChange={setTab} />
    </View>
  );
}

export function AdminTabs() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="AdminMain" component={AdminMain} />
      <Stack.Screen name="CourseView">
        {({ navigation, route }) => (
          <CourseViewScreen
            courseId={(route.params as any).courseId}
            navigation={navigation}
            onBack={() => navigation.goBack()}
            onEdit={(courseId) => navigation.replace('CourseBuilder', { courseId })}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="SubjectDetail" component={SubjectDetailScreen as any} />
      <Stack.Screen name="LessonDetail"  component={LessonDetailScreen  as any} />
      <Stack.Screen name="CourseBuilder" component={CourseBuilderScreen  as any} />
      <Stack.Screen name="LessonEditor"  component={LessonEditorScreen   as any} />
      <Stack.Screen name="Audit"         component={AuditScreen} />
      <Stack.Screen name="UserDetail"    component={UserDetailScreen     as any} />
      <Stack.Screen name="PromoteMember">
        {({ navigation, route }) => (
          <PromoteMemberScreen
            uid={(route.params as any)?.uid}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="AddLeader">
        {({ navigation }) => (
          <AdminAddLeaderScreen onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
      <Stack.Screen name="Notifications">
        {({ navigation }) => <AdminNotifications onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="EditProfile">
        {({ navigation }) => <EditProfileScreen role="admin" onBack={() => navigation.goBack()} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

function AdminNotifications({ onBack }: { onBack: () => void }) {
  const items    = useNotificationsStore((s) => s.byAudience.admin);
  const markRead = useNotificationsStore((s) => s.markRead);
  const markAll  = useNotificationsStore((s) => s.markAllRead);
  return (
    <NotificationsScreen
      items={items}
      onBack={onBack}
      onMarkAll={() => markAll('admin')}
      onItemPress={(id) => markRead('admin', id)}
    />
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  navWrap:     { backgroundColor: colors.surface, borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth },
  nav:         { flexDirection: 'row', paddingHorizontal: 4, paddingVertical: 6 },
  item:        { flex: 1, alignItems: 'center', paddingVertical: 4, gap: 2 },
  pill:        { paddingHorizontal: 14, paddingVertical: 4, borderRadius: 9999, position: 'relative' },
  pillActive:  { backgroundColor: colors.brand },
  label:       { fontSize: 10, color: colors.bodyGreen, fontWeight: '600' },
  labelActive: { color: colors.primary },
  badge: {
    position: 'absolute', top: 0, right: 0,
    minWidth: 14, height: 14, borderRadius: 7,
    backgroundColor: colors.error, paddingHorizontal: 3,
    alignItems: 'center', justifyContent: 'center',
  },
  badgeText:   { color: colors.white, fontSize: 9, fontWeight: '700' },
});
