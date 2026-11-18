import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import type { Href } from 'expo-router';
import { usePathname, useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuthStore } from '@/src/store/auth';
import { useDesktopChromeStore } from '@/src/store/desktopChrome';

type NavItem = {
  key: string;
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  href: Href;
  match: (path: string) => boolean;
};

const STUDENT_ITEMS: NavItem[] = [
  {
    key: 'home',
    label: 'Home',
    icon: 'home',
    href: '/(tabs)',
    match: (p) => p === '/' || p === '/(tabs)' || p.endsWith('/(tabs)') || p === '/(tabs)/index',
  },
  {
    key: 'shelf',
    label: 'My Shelf',
    icon: 'menu-book',
    href: '/(tabs)/bookshelf',
    match: (p) => p.includes('bookshelf') || p.startsWith('/shelf/'),
  },
  {
    key: 'downloads',
    label: 'Downloads',
    icon: 'download-done',
    href: '/downloads',
    match: (p) => p.includes('/downloads'),
  },
  {
    key: 'igcse',
    label: 'IGCSE',
    icon: 'auto-stories',
    href: '/igcse',
    match: (p) => p.startsWith('/igcse'),
  },
  {
    key: 'study',
    label: 'This week',
    icon: 'event-note',
    href: '/study' as Href,
    match: (p) => p.startsWith('/study'),
  },
  {
    key: 'practice',
    label: 'Practice',
    icon: 'edit-note',
    href: '/practice/waec',
    match: (p) => p.startsWith('/practice'),
  },
  {
    key: 'profile',
    label: 'Profile',
    icon: 'person',
    href: '/(tabs)/profile',
    match: (p) => p.includes('profile') || p.includes('privacy'),
  },
];

const STAFF_ITEMS: NavItem[] = [
  {
    key: 'home',
    label: 'Home',
    icon: 'home',
    href: '/teacher',
    match: (p) => p === '/teacher' || p.endsWith('/teacher'),
  },
  {
    key: 'past-questions',
    label: 'Past questions',
    icon: 'quiz',
    href: '/staff/past-questions',
    match: (p) => p.includes('/past-questions'),
  },
  {
    key: 'assignments',
    label: 'Assignments',
    icon: 'assignment',
    href: '/staff/assignments',
    match: (p) => p.includes('/assignments'),
  },
  {
    key: 'profile',
    label: 'Password',
    icon: 'person',
    href: '/change-password',
    match: (p) => p.includes('change-password'),
  },
];

function isActive(item: NavItem, pathname: string, items: NavItem[]): boolean {
  if (item.key === 'home') {
    return (
      item.match(pathname) ||
      pathname === '/' ||
      pathname === '/(tabs)' ||
      pathname === '/(tabs)/index' ||
      pathname.endsWith('/(tabs)') ||
      (pathname.length > 0 && !items.some((other) => other.key !== 'home' && other.match(pathname)))
    );
  }
  return item.match(pathname);
}

export function DesktopSidebar() {
  const router = useRouter();
  const pathname = usePathname() ?? '';
  const user = useAuthStore((s) => s.user);
  const collapsed = useDesktopChromeStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useDesktopChromeStore((s) => s.toggleSidebar);
  const openSearch = useDesktopChromeStore((s) => s.openSearch);
  const isDark = useColorScheme() !== 'light';
  const railBg = isDark ? '#181818' : '#F7F7F7';
  const railBorder = isDark ? '#2a2a2a' : '#E5E5E5';
  const brandColor = isDark ? '#ffffff' : '#11181C';
  const searchBg = isDark ? '#2a2a2a' : '#EEEEEE';
  const searchColor = isDark ? '#bdbdbd' : '#444444';
  const itemColor = isDark ? '#d6d6d6' : '#1F1F1F';
  const iconColor = isDark ? '#cfcfcf' : '#333333';
  const activeBg = isDark ? '#242424' : '#E8F9EC';
  const muted = isDark ? '#8d8d8d' : '#687076';

  const role = user?.role;
  const items =
    role === 'staff'
      ? STAFF_ITEMS
      : role === 'parent'
        ? STUDENT_ITEMS.filter((item) => item.key === 'home' || item.key === 'profile').map((item) =>
            item.key === 'home'
              ? {
                  ...item,
                  href: '/parent' as Href,
                  match: (p: string) => p.includes('/parent'),
                }
              : {
                  ...item,
                  label: 'Password',
                  href: '/change-password' as Href,
                  match: (p: string) => p.includes('change-password'),
                }
          )
        : STUDENT_ITEMS;

  return (
    <View
      style={[
        styles.rail,
        collapsed && styles.railCollapsed,
        { backgroundColor: railBg, borderRightColor: railBorder },
      ]}>
      <TouchableOpacity
        style={styles.brand}
        onPress={() => router.push(items[0]?.href ?? '/(tabs)')}
        activeOpacity={0.85}>
        <Image
          source={require('@/assets/images/ss-logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        {collapsed ? null : (
          <ThemedText style={[styles.brandText, { color: brandColor }]} numberOfLines={1}>
            SmartShelf
          </ThemedText>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.searchBtn, { backgroundColor: searchBg }]}
        onPress={openSearch}
        activeOpacity={0.85}>
        <MaterialIcons name="search" size={20} color={searchColor} />
        {collapsed ? null : (
          <ThemedText style={[styles.searchLabel, { color: searchColor }]} numberOfLines={1}>
            Search  ⌘K
          </ThemedText>
        )}
      </TouchableOpacity>

      <View style={styles.nav}>
        {items.map((item) => {
          const active = isActive(item, pathname, items);
          return (
            <TouchableOpacity
              key={item.key}
              style={[styles.item, active && { backgroundColor: activeBg }]}
              onPress={() => router.push(item.href)}
              activeOpacity={0.85}
              accessibilityLabel={item.label}>
              <MaterialIcons name={item.icon} size={22} color={active ? '#00A832' : iconColor} />
              {collapsed ? null : (
                <ThemedText
                  style={[styles.itemLabel, { color: active ? '#00A832' : itemColor }]}
                  numberOfLines={1}>
                  {item.label}
                </ThemedText>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity style={styles.collapse} onPress={toggleSidebar} activeOpacity={0.85}>
        <MaterialIcons
          name={collapsed ? 'chevron-right' : 'chevron-left'}
          size={22}
          color={muted}
        />
        {collapsed ? null : (
          <ThemedText style={[styles.collapseLabel, { color: muted }]}>Collapse  ⌘B</ThemedText>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    width: 232,
    borderRightWidth: StyleSheet.hairlineWidth,
    paddingTop: 16,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  railCollapsed: {
    width: 72,
    paddingHorizontal: 8,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  logo: { width: 28, height: 28 },
  brandText: { fontSize: 16, fontWeight: '800' },
  searchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 10,
    marginBottom: 18,
  },
  searchLabel: { fontSize: 13, fontWeight: '600' },
  nav: { flex: 1, gap: 4 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  itemLabel: { fontSize: 14, fontWeight: '700' },
  collapse: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  collapseLabel: { fontSize: 12, fontWeight: '600' },
});
