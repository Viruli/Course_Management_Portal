import React, { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Home, Users, BookOpen, User as UserIco } from 'lucide-react-native';
import { StudentHomeScreen } from '../screens/student/StudentHomeScreen';
import { StudentBibleScreen } from '../screens/student/StudentBibleScreen';
import { ProfileScreen } from '../screens/student/ProfileScreen';
import { MemberCellsScreen } from '../screens/member/MemberCellsScreen';
import { MemberCellDetailScreen } from '../screens/member/MemberCellDetailScreen';
import { CourseDetailScreen } from '../screens/student/CourseDetailScreen';
import { StudentSubjectScreen } from '../screens/student/StudentSubjectScreen';
import { BatchSelectScreen } from '../screens/student/BatchSelectScreen';
import { LessonPlayerScreen } from '../screens/student/LessonPlayerScreen';
import { NotificationsScreen } from '../screens/student/NotificationsScreen';
import { EditProfileScreen } from '../screens/shared/EditProfileScreen';
import { RoleRequestScreen } from '../screens/student/RoleRequestScreen';
import { useNotificationsStore } from '../store/notificationsStore';
import type { Colors } from '../theme/colors';
import { useColors, useThemedStyles } from '../theme/useThemedStyles';
import type { Course } from '../data/types';

type TabId = 'home' | 'cells' | 'bible' | 'profile';

const Stack = createNativeStackNavigator();

const tabs: { id: TabId; label: string; Icon: any }[] = [
  { id: 'home',    label: 'Home',         Icon: Home     },
  { id: 'cells',   label: 'Cells',        Icon: Users    },
  { id: 'bible',   label: 'Bible School', Icon: BookOpen },
  { id: 'profile', label: 'Profile',      Icon: UserIco  },
];

function BottomNav({ active, onChange }: { active: TabId; onChange: (id: TabId) => void }) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);
  return (
    <SafeAreaView edges={['bottom']} style={styles.navWrap}>
      <View style={styles.nav}>
        {tabs.map((t) => {
          const isActive = t.id === active;
          return (
            <Pressable key={t.id} onPress={() => onChange(t.id)} style={styles.item}>
              <View style={[styles.pill, isActive && styles.pillActive]}>
                <t.Icon
                  size={20}
                  color={isActive ? colors.accent : colors.bodyGreen}
                  strokeWidth={isActive ? 2 : 1.75}
                />
              </View>
              <Text style={[styles.label, isActive && styles.labelActive]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

function StudentMain({ navigation }: any) {
  const colors = useColors();
  const [tab,          setTab]          = React.useState<TabId>('home');
  // Increment to trigger data refetch in child screens when StudentMain regains focus
  const [refreshToken, setRefreshToken] = React.useState(0);

  useFocusEffect(
    useCallback(() => {
      setRefreshToken((t) => t + 1);
    }, []),
  );

  const goCourse = (c: Course | string) => {
    const courseId = typeof c === 'string' ? c : c.id;
    const course   = typeof c === 'object' ? c : undefined;
    navigation.navigate('CourseDetail', { courseId, course });
  };

  const goBell        = () => navigation.navigate('Notifications');
  const goEditProfile = () => navigation.navigate('EditProfile');

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <View style={{ flex: 1 }}>
        {tab === 'home' && (
          <StudentHomeScreen
            onContinue={() => navigation.navigate('LessonPlayer')}
            onCourse={(courseId) => navigation.navigate('CourseDetail', { courseId })}
            onTabChange={setTab}
            onBell={goBell}
          />
        )}

        {/* Cells — full member cell experience */}
        {tab === 'cells' && (
          <MemberCellsScreen
            onCellDetail={(id) => navigation.navigate('CellDetail', { cellId: id })}
          />
        )}

        {/* Bible School — combined Continue / My Learning / Browse / My Requests */}
        {tab === 'bible' && (
          <StudentBibleScreen
            refreshToken={refreshToken}
            onCourse={goCourse}
            onEnrolledCourse={(c, batchId) => {
              const courseId = typeof c === 'string' ? c : c.id;
              const course   = typeof c === 'object' ? c : undefined;
              navigation.navigate('CourseDetail', { courseId, course, isEnrolled: true, batchId });
            }}
            onContinue={() => navigation.navigate('LessonPlayer')}
            onRoleRequest={() => navigation.navigate('RoleRequest')}
          />
        )}

        {tab === 'profile' && (
          <ProfileScreen
            onTabChange={setTab}
            onBell={goBell}
            onEditProfile={goEditProfile}
            onRoleRequest={() => navigation.navigate('RoleRequest')}
          />
        )}
      </View>
      <BottomNav active={tab} onChange={setTab} />
    </View>
  );
}

export function StudentTabs() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="StudentMain" component={StudentMain} />

      {/* Cell detail — shared with member */}
      <Stack.Screen name="CellDetail">
        {({ navigation, route }) => (
          <MemberCellDetailScreen
            cellId={(route.params as any)?.cellId}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>

      {/* Course detail */}
      <Stack.Screen name="CourseDetail">
        {({ navigation, route }) => {
          const params  = route.params as any;
          const cId     = params.courseId as string | undefined;
          const bId     = params.batchId  as string | undefined;
          return (
            <CourseDetailScreen
              courseId={cId}
              batchId={bId}
              isEnrolled={params.isEnrolled}
              onBack={() => navigation.goBack()}
              onPlay={(lastSubjectId) => navigation.navigate('LessonPlayer', { courseId: cId, batchId: bId, subjectId: lastSubjectId })}
              onEnrol={(courseTitle) => navigation.navigate('BatchSelect', { courseId: cId ?? '', courseTitle })}
              onSubject={(subject, semesterTitle, subBatchId) =>
                navigation.navigate('SubjectDetail', { subject, semesterTitle, batchId: subBatchId ?? bId, isEnrolled: params.isEnrolled ?? false })
              }
            />
          );
        }}
      </Stack.Screen>

      {/* Batch selection before enrolment */}
      <Stack.Screen name="BatchSelect" component={BatchSelectScreen as any} />

      {/* Subject detail */}
      <Stack.Screen name="SubjectDetail" component={StudentSubjectScreen as any} />

      <Stack.Screen name="LessonPlayer">
        {({ navigation, route }) => (
          <LessonPlayerScreen
            route={route as any}
            onBack={() => navigation.goBack()}
            onComplete={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="Notifications">
        {({ navigation }) => (
          <StudentNotifications onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>

      <Stack.Screen name="EditProfile">
        {({ navigation }) => (
          <EditProfileScreen role="student" onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>

      <Stack.Screen name="RoleRequest">
        {({ navigation }) => (
          <RoleRequestScreen
            onBack={() => navigation.goBack()}
            onApproved={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

function StudentNotifications({ onBack }: { onBack: () => void }) {
  const items    = useNotificationsStore((s) => s.byAudience.student);
  const markRead = useNotificationsStore((s) => s.markRead);
  const markAll  = useNotificationsStore((s) => s.markAllRead);
  return (
    <NotificationsScreen
      items={items}
      onBack={onBack}
      onMarkAll={() => markAll('student')}
      onItemPress={(id) => markRead('student', id)}
    />
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  navWrap:     { backgroundColor: colors.surface, borderTopColor: colors.stroke, borderTopWidth: StyleSheet.hairlineWidth },
  nav:         { flexDirection: 'row', paddingHorizontal: 8, paddingVertical: 6 },
  item:        { flex: 1, alignItems: 'center', paddingVertical: 4, gap: 2 },
  pill:        { paddingHorizontal: 16, paddingVertical: 4, borderRadius: 9999 },
  pillActive:  { backgroundColor: colors.brand },
  label:       { fontSize: 10, color: colors.bodyGreen, fontWeight: '600' },
  labelActive: { color: colors.primary },
});
