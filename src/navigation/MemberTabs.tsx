import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Home, Users, BookOpen, User as UserIco } from 'lucide-react-native';
import { MemberHomeScreen } from '../screens/member/MemberHomeScreen';
import { MemberCellsScreen } from '../screens/member/MemberCellsScreen';
import { MemberCellDetailScreen } from '../screens/member/MemberCellDetailScreen';
import { MemberBibleScreen } from '../screens/member/MemberBibleScreen';
import { MemberProfileScreen } from '../screens/member/MemberProfileScreen';
import { RoleRequestScreen } from '../screens/student/RoleRequestScreen';
import { NotificationsScreen } from '../screens/student/NotificationsScreen';
import { EditProfileScreen } from '../screens/shared/EditProfileScreen';
import { useNotificationsStore } from '../store/notificationsStore';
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

function MemberMain({ navigation }: any) {
  const colors = useColors();
  const [tab, setTab] = React.useState<TabId>('home');

  return (
    <View style={{ flex: 1, backgroundColor: colors.pageBg }}>
      <View style={{ flex: 1 }}>
        {tab === 'home' && (
          <MemberHomeScreen
            onBell={() => navigation.navigate('Notifications')}
            onGoToCells={() => setTab('cells')}
            onGoToBible={() => setTab('bible')}
            onTabChange={setTab}
            onCellDetail={(id) => navigation.navigate('CellDetail', { cellId: id })}
          />
        )}
        {tab === 'cells' && (
          <MemberCellsScreen
            onCellDetail={(id) => navigation.navigate('CellDetail', { cellId: id })}
          />
        )}
        {tab === 'bible' && (
          <MemberBibleScreen
            onRequestStudent={() => navigation.navigate('RoleRequest')}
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

export function MemberTabs() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="MemberMain" component={MemberMain} />
      <Stack.Screen name="CellDetail">
        {({ navigation, route }) => (
          <MemberCellDetailScreen
            cellId={(route.params as any)?.cellId}
            onBack={() => navigation.goBack()}
          />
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
      <Stack.Screen name="Notifications">
        {({ navigation }) => (
          <MemberNotifications onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
      <Stack.Screen name="EditProfile">
        {({ navigation }) => (
          <EditProfileScreen role="student" onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

function MemberNotifications({ onBack }: { onBack: () => void }) {
  const items     = useNotificationsStore((s) => s.byAudience.student);
  const markRead  = useNotificationsStore((s) => s.markRead);
  const markAll   = useNotificationsStore((s) => s.markAllRead);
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
