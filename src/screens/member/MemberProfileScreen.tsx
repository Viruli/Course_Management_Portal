import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Pencil, Bell, Shield, LifeBuoy, ChevronRight, LogOut, Users, Phone,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AppBar } from '../../components/AppBar';
import { IconBtn } from '../../components/IconBtn';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { Eyebrow } from '../../components/Eyebrow';
import { useAppStore } from '../../store/appStore';
import { useProfileStore, fullName } from '../../store/profileStore';
import { useNotificationsStore } from '../../store/notificationsStore';
import { performLogout } from '../../services/auth';
import { toast } from '../../store/uiStore';
import type { Colors } from '../../theme/colors';
import { useColors, useThemedStyles } from '../../theme/useThemedStyles';

interface Props {
  onBell: () => void;
  onEditProfile: () => void;
}

export function MemberProfileScreen({ onBell, onEditProfile }: Props) {
  const colors = useColors();
  const styles = useThemedStyles(createStyles);

  const mockProfile  = useProfileStore((s) => s.profiles.student);
  const apiProfile   = useProfileStore((s) => s.apiProfile);
  const displayName  = apiProfile
    ? `${apiProfile.firstName} ${apiProfile.lastName}`.trim()
    : fullName(mockProfile);
  const displayEmail    = apiProfile?.email ?? mockProfile.email;
  const displayPhone    = apiProfile?.phoneNumber ?? apiProfile?.phone ?? mockProfile.phone ?? null;
  const displayPhotoUri = apiProfile?.profilePhotoUrl ?? mockProfile.photoUri;

  const unread = useNotificationsStore((s) => s.byAudience.student.filter((n) => !n.read).length);
  const [signingOut, setSigningOut] = useState(false);

  const role = useAppStore((s) => s.role);
  const roleLabel =
    role === 'g12'    ? 'G12 Leader | TCCR' :
    role === 'leader' ? 'Leader | TCCR'     :
                        'Member · TCCR';

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await performLogout();
    } catch {
      toast.error('Sign out failed. Please try again.');
    } finally {
      setSigningOut(false);
    }
  };

  const menuItems = [
    { Icon: Users,   label: 'My cell group',      sub: 'Care Cell — Mt Lavinia',              onPress: () => toast.info('Open from the Cells tab.') },
    { Icon: Bell,    label: 'Notifications',       sub: unread > 0 ? `${unread} unread` : "You're caught up", onPress: onBell },
    { Icon: Shield,  label: 'Privacy & security',  sub: 'Password, sessions, data',            onPress: onEditProfile },
    { Icon: LifeBuoy,label: 'Help & support',      sub: 'Contact us, FAQ',                     onPress: () => toast.info('Support reachable at help@tccr.lk.') },
  ];

  return (
    <ScreenContainer edges={['top']} bg={colors.pageBg}>
      <AppBar
        title="Profile"
        trailing={
          <IconBtn onPress={onEditProfile}>
            <Pencil size={16} color={colors.primary} />
          </IconBtn>
        }
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Avatar + name */}
        <View style={styles.profileHead}>
          <View style={styles.avatarWrap}>
            <Avatar size={84} name={displayName} variant="lime" photoUri={displayPhotoUri ?? undefined} />
            <Pressable onPress={onEditProfile} style={styles.editBadge}>
              <Pencil size={12} color={colors.primary} />
            </Pressable>
          </View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.email}>{displayEmail}</Text>
          {displayPhone ? (
            <View style={styles.phoneRow}>
              <Phone size={12} color={colors.bodyGreen} />
              <Text style={styles.phoneText}>{displayPhone}</Text>
            </View>
          ) : null}
          <Eyebrow lime icon={<Users size={12} color={colors.primary} />}>
            {roleLabel}
          </Eyebrow>
        </View>

        {/* Menu */}
        <View style={styles.menu}>
          {menuItems.map((item, i) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              style={[styles.menuItem, i < menuItems.length - 1 && styles.menuItemBorder]}
            >
              <View style={styles.menuIcon}>
                <item.Icon size={16} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.menuLabel}>{item.label}</Text>
                {item.sub ? <Text style={styles.menuSub}>{item.sub}</Text> : null}
              </View>
              <ChevronRight size={18} color={colors.muted} />
            </Pressable>
          ))}
        </View>

        <Button
          variant="secondary"
          full
          size="lg"
          leftIcon={<LogOut size={16} color={colors.primary} />}
          onPress={handleSignOut}
          disabled={signingOut}
        >
          {signingOut ? 'Signing out…' : 'Sign out'}
        </Button>
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (colors: Colors) => StyleSheet.create({
  body:        { padding: 16, gap: 16, paddingBottom: 100 },
  profileHead: { alignItems: 'center', gap: 6, paddingTop: 8 },
  avatarWrap:  { position: 'relative' },
  phoneRow:    { flexDirection: 'row', alignItems: 'center', gap: 5 },
  phoneText:   { fontSize: 13, color: colors.bodyGreen },
  editBadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center',
    borderColor: colors.surface2, borderWidth: 3,
  },
  name:  { fontSize: 19, fontWeight: '700', color: colors.primary, marginTop: 6, letterSpacing: -0.3 },
  email: { fontSize: 12, color: colors.bodyGreen },
  menu: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke, borderWidth: 1,
    borderRadius: 16, overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 14, paddingVertical: 14,
  },
  menuItemBorder: { borderBottomColor: colors.stroke2, borderBottomWidth: StyleSheet.hairlineWidth },
  menuIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: colors.lightGray,
    alignItems: 'center', justifyContent: 'center',
  },
  menuLabel: { fontSize: 14, fontWeight: '700', color: colors.primary },
  menuSub:   { fontSize: 11, color: colors.bodyGreen, marginTop: 2 },
});
