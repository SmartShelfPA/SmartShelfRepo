import { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { Href } from 'expo-router';
import { useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuthStore } from '@/src/store/auth';
import { useBooksStore } from '@/src/store/books';
import { useDesktopChromeStore } from '@/src/store/desktopChrome';
import { useNowReadingStore } from '@/src/store/nowReading';

type Hit = {
  id: string;
  title: string;
  subtitle: string;
  href: Href;
};

const DESTINATIONS: Hit[] = [
  { id: 'd-home', title: 'Home', subtitle: 'Continue reading and practice', href: '/(tabs)' },
  { id: 'd-shelf', title: 'My Shelf', subtitle: 'Saved textbooks and collections', href: '/(tabs)/bookshelf' },
  { id: 'd-downloads', title: 'Downloads', subtitle: 'Offline textbooks', href: '/downloads' },
  { id: 'd-igcse', title: 'IGCSE textbooks', subtitle: 'Protected PDFs', href: '/igcse/books' },
  { id: 'd-waec', title: 'WAEC practice', subtitle: 'Exam practice', href: '/practice/waec' },
  { id: 'd-jamb', title: 'JAMB practice', subtitle: 'Exam practice', href: '/practice/jamb' },
];

export function DesktopSearchOverlay() {
  const router = useRouter();
  const open = useDesktopChromeStore((s) => s.searchOpen);
  const closeSearch = useDesktopChromeStore((s) => s.closeSearch);
  const books = useBooksStore((s) => s.books);
  const recent = useNowReadingStore((s) => s.recent);
  const role = useAuthStore((s) => s.user?.role);
  const [query, setQuery] = useState('');
  const isDark = useColorScheme() !== 'light';
  const panelBg = isDark ? '#1b1b1b' : '#FFFFFF';
  const panelBorder = isDark ? '#333333' : '#E5E5E5';
  const text = isDark ? '#ffffff' : '#11181C';
  const muted = isDark ? '#8d8d8d' : '#687076';

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const hits = useMemo(() => {
    const q = query.trim().toLowerCase();
    const bookHits: Hit[] = books.slice(0, 40).map((book) => ({
      id: `b-${book.id}`,
      title: book.title,
      subtitle: [book.subject, ...(book.examTags ?? [])].filter(Boolean).join(' · '),
      href: (book.igcseAssetId
        ? { pathname: '/igcse/books' }
        : { pathname: '/book/[id]', params: { id: book.id } }) as Href,
    }));
    const recentHits: Hit[] = recent.slice(0, 8).map((item) => ({
      id: `r-${item.bookId}`,
      title: item.title,
      subtitle: item.subtitle || 'Recently opened',
      href: (item.kind === 'epub'
        ? `/igcse/reader/${item.bookId}`
        : '/downloads') as Href,
    }));
    const staffHits: Hit[] =
      role === 'staff'
        ? [
            {
              id: 'd-past',
              title: 'WAEC & JAMB past questions',
              subtitle: 'Browse papers and assign questions',
              href: '/staff/past-questions',
            },
            {
              id: 'd-assignments',
              title: 'Assignments',
              subtitle: 'Work set for your classes',
              href: '/staff/assignments',
            },
          ]
        : [];
    const all = [...staffHits, ...DESTINATIONS, ...recentHits, ...bookHits];
    if (!q) return all.slice(0, 12);
    return all.filter(
      (hit) =>
        hit.title.toLowerCase().includes(q) || hit.subtitle.toLowerCase().includes(q)
    ).slice(0, 16);
  }, [books, query, recent, role]);

  const go = (href: Href) => {
    closeSearch();
    router.push(href);
  };

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={closeSearch}>
      <Pressable style={styles.backdrop} onPress={closeSearch}>
        <Pressable
          style={[styles.panel, { backgroundColor: panelBg, borderColor: panelBorder }]}
          onPress={() => undefined}>
          <View style={[styles.inputRow, { borderBottomColor: panelBorder }]}>
            <MaterialIcons name="search" size={22} color={muted} />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Search books, subjects, WAEC, IGCSE…"
              placeholderTextColor={muted}
              style={[styles.input, { color: text }]}
              autoCorrect={false}
              autoCapitalize="none"
            />
          </View>
          {hits.map((hit) => (
            <TouchableOpacity
              key={hit.id}
              style={styles.hit}
              onPress={() => go(hit.href)}
              activeOpacity={0.85}>
              <MaterialIcons name="north-west" size={16} color={muted} />
              <View style={{ flex: 1 }}>
                <ThemedText style={[styles.hitTitle, { color: text }]} numberOfLines={1}>
                  {hit.title}
                </ThemedText>
                <ThemedText style={[styles.hitSub, { color: muted }]} numberOfLines={1}>
                  {hit.subtitle}
                </ThemedText>
              </View>
            </TouchableOpacity>
          ))}
          {hits.length === 0 ? (
            <ThemedText style={[styles.empty, { color: muted }]}>No matches</ThemedText>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    paddingTop: 96,
  },
  panel: {
    width: '100%',
    maxWidth: 560,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    paddingBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 6,
  },
  hit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  hitTitle: { fontWeight: '700' },
  hitSub: { fontSize: 12, marginTop: 2 },
  empty: { padding: 16 },
});
