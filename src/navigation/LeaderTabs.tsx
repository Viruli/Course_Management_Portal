import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  Home,
  BookOpen,
  User as UserIco,
  Users,
} from 'lucide-react-native';
import { LeaderDashboardScreen } from '../screens/leader/LeaderDashboardScreen';
import { LeaderCellsScreen } from '../screens/leader/LeaderCellsScreen';
import { LeaderCellDetailScreen } from '../screens/leader/LeaderCellDetailScreen';
import { LeaderCellViewOnlyScreen } from '../screens/leader/LeaderCellViewOnlyScreen';
import { LeaderCreateCellScreen } from '../screens/leader/LeaderCreateCellScreen';
import { LeaderEditCellScreen } from '../screens/leader/LeaderEditCellScreen';
import { LeaderAddMembersScreen } from '../screens/leader/LeaderAddMembersScreen';
import { LeaderReportFormScreen } from '../screens/leader/LeaderReportFormScreen';
import { LeaderReportViewScreen } from '../screens/leader/LeaderReportViewScreen';
import { G12AddLeaderScreen } from '../screens/leader/G12AddLeaderScreen';
import { G12ManageLeadersScreen } from '../screens/leader/G12ManageLeadersScreen';
import { MemberBibleScreen } from '../screens/member/MemberBibleScreen';
import { MemberRequestPendingScreen } from '../screens/member/MemberRequestPendingScreen';
import { MemberProfileScreen } from '../screens/member/MemberProfileScreen';
import { NotificationsScreen } from '../screens/student/NotificationsScreen';
import { EditProfileScreen } from '../screens/shared/EditProfileScreen';
import { useAppStore } from '../store/appStore';
import { useNotificationsStore } from '../store/notificationsStore';
import { toast } from '../store/uiStore';
import type { Colors } from '../theme/colors';
import { useColors, useThemedStyles } from '../theme/useThemedStyles';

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
                <t.Icon size={20} color={isActive ? colors.accent : colors.bodyGreen} strokeWidth={isActive ? 2 : 1.75} />
              </View>
              <Text style={[styles.label, isActive && styles.labelActive]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

function LeaderMain({ navigation }: any) {
  const colors = useColors();
  const role   = useAppStore((s) => s.role);
  const isG12  = role === 'g12';
  const [tab, setTab] = React.useState<TabId>('home');

  return (
    <View style={{ flex: 1, backgroundColor: colors.pageBg }}>
      <View style={{ flex: 1 }}>
        {tab === 'home' && (
          <LeaderDashboardScreen
            isG12={isG12}
            onBell={() => navigation.navigate('Notifications')}
            onProfile={() => setTab('profile')}
            onCreateCell={() => navigation.navigate('CreateCell')}
            onAddLeader={() => navigation.navigate('ManageLeaders')}
            onOpenHistory={() => navigation.navigate('CellDetail', { cellId: 'mc1' })}
            onOpenCells={() => setTab('cells')}
          />
        )}
        {tab === 'cells' && (
          <LeaderCellsScreen
            isG12={isG12}
            onOpenDashboard={() => setTab('home')}
            onAddLeader={() => navigation.navigate('ManageLeaders')}
            onCreateCell={() => navigation.navigate('CreateCell')}
            onOpenMyCell={(id) => navigation.navigate('CellDetail', { cellId: id })}
            onOpenViewOnly={(id) => navigation.navigate('CellViewOnly', { cellId: id })}
          />
        )}
        {tab === 'bible' && (
          <MemberBibleScreen
            onRequestStudent={() => navigation.navigate('RequestPending')}
          />
        )}
        {tab === 'profile' && (
          <MemberProfileScreen
            onBell={() => navigation.navigate('Notifications')}
            onEditProfile={() => navigation.navigate('EditProfile')}
          />
        )}
      </View>
      <BottomNav active={tab} onChange={setTab} />
    </View>
  );
}

export function LeaderTabs() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="LeaderMain" component={LeaderMain} />

      <Stack.Screen name="CellDetail">
        {({ navigation, route }) => {
          const params  = (route.params as any) ?? {};
          const cellId  = params.cellId as string | undefined;
          const readOnly = params.readOnly === true;
          return (
            <LeaderCellDetailScreen
              cellId={cellId ?? ''}
              readOnly={readOnly}
              onBack={() => navigation.goBack()}
              onEdit={() => navigation.navigate('EditCell', { cellId })}
              onAddMembers={() => navigation.navigate('AddMembers', { cellId })}
              onFillReport={() => navigation.navigate('ReportForm', { cellId })}
              onOpenReport={(reportId) => navigation.navigate('ReportView', { cellId, reportId })}
            />
          );
        }}
      </Stack.Screen>

      <Stack.Screen name="CellViewOnly">
        {({ navigation, route }) => (
          // G12 oversight: reuse CellDetail in read-only mode
          <LeaderCellDetailScreen
            cellId={(route.params as any)?.cellId ?? ''}
            readOnly
            onBack={() => navigation.goBack()}
            onEdit={() => {}}
            onAddMembers={() => {}}
            onFillReport={() => {}}
            onOpenReport={(reportId) => navigation.navigate('ReportView', { cellId: (route.params as any)?.cellId, reportId })}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="CreateCell">
        {({ navigation }) => (
          <LeaderCreateCellScreen
            onBack={() => navigation.goBack()}
            onCreate={(cellId) => {
              // After cell is created, navigate to AddMembers with the real cellId
              navigation.replace('AddMembers', { cellId });
            }}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="EditCell">
        {({ navigation, route }) => (
          <LeaderEditCellScreen
            cellId={(route.params as any)?.cellId}
            onBack={() => navigation.goBack()}
            onSave={() => {
              toast.success('Cell saved.');
              navigation.goBack();
            }}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="AddMembers">
        {({ navigation, route }) => {
          const cellId = (route.params as any)?.cellId as string ?? '';
          return (
            <LeaderAddMembersScreen
              cellId={cellId}
              onBack={() => navigation.goBack()}
              onDone={() => {
                // After adding members, navigate to the cell detail if we have the ID,
                // otherwise pop back to the cells list
                if (cellId) {
                  navigation.replace('CellDetail', { cellId });
                } else {
                  navigation.goBack();
                }
              }}
            />
          );
        }}
      </Stack.Screen>

      <Stack.Screen name="ReportForm">
        {({ navigation, route }) => (
          <LeaderReportFormScreen
            cellId={(route.params as any)?.cellId}
            onBack={() => navigation.goBack()}
            onSubmit={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="ReportView">
        {({ navigation, route }) => (
          <LeaderReportViewScreen
            cellId={(route.params as any)?.cellId}
            reportId={(route.params as any)?.reportId}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="ManageLeaders">
        {({ navigation }) => (
          <G12ManageLeadersScreen
            onBack={() => navigation.goBack()}
            onAddLeader={() => navigation.navigate('AddLeader')}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="AddLeader">
        {({ navigation }) => (
          <G12AddLeaderScreen
            onBack={() => navigation.goBack()}
            onSubmit={() => {
              toast.success('Leader added.');
              navigation.goBack();
            }}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="RequestPending">
        {({ navigation }) => (
          <MemberRequestPendingScreen onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>

      <Stack.Screen name="Notifications">
        {({ navigation }) => (
          <LeaderNotifications onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>

      <Stack.Screen name="EditProfile">
        {({ navigation }) => (
          <EditProfileScreen role="admin" onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

function LeaderNotifications({ onBack }: { onBack: () => void }) {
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
  nav:         { flexDirection: 'row', paddingHorizontal: 8, paddingVertical: 6 },
  item:        { flex: 1, alignItems: 'center', paddingVertical: 4, gap: 2 },
  pill:        { paddingHorizontal: 16, paddingVertical: 4, borderRadius: 9999 },
  pillActive:  { backgroundColor: colors.brand },
  label:       { fontSize: 10, color: colors.bodyGreen, fontWeight: '600' },
  labelActive: { color: colors.primary },
});
