import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { resumeNowReading, useNowReadingStore } from '@/src/store/nowReading';

export function NowReadingBar() {
  const router = useRouter();
  const current = useNowReadingStore((s) => s.current);
  const isDark = useColorScheme() !== 'light';
  const barBg = isDark ? '#161616' : '#FFFFFF';
  const border = isDark ? '#2a2a2a' : '#E5E5E5';
  const title = isDark ? '#ffffff' : '#11181C';
  const muted = isDark ? '#9a9a9a' : '#687076';
  const cover = isDark ? '#242424' : '#F2F2F2';
  const track = isDark ? '#2f2f2f' : '#E5E5E5';

  if (!current) {
    return (
      <View style={[styles.bar, { backgroundColor: barBg, borderTopColor: border }]}>
        <MaterialIcons name="menu-book" size={20} color={muted} />
        <ThemedText style={[styles.empty, { color: muted }]}>
          Pick a textbook to start a Now Reading session
        </ThemedText>
      </View>
    );
  }

  const pct = Math.round(current.progressPercent || 0);

  return (
    <View style={[styles.bar, { backgroundColor: barBg, borderTopColor: border }]}>
      <View style={[styles.cover, { backgroundColor: cover }]}>
        <MaterialIcons name="menu-book" size={22} color="#00A832" />
      </View>
      <View style={styles.meta}>
        <ThemedText style={[styles.title, { color: title }]} numberOfLines={1}>
          {current.title}
        </ThemedText>
        <ThemedText style={[styles.sub, { color: muted }]} numberOfLines={1}>
          {current.subtitle || (current.kind === 'pdf' ? 'PDF' : 'EPUB')} · {pct}%
        </ThemedText>
        <View style={[styles.track, { backgroundColor: track }]}>
          <View style={[styles.fill, { width: `${pct}%` }]} />
        </View>
      </View>
      <TouchableOpacity
        style={styles.resume}
        onPress={() => void resumeNowReading(router)}
        activeOpacity={0.85}>
        <MaterialIcons name="play-arrow" size={22} color="#111" />
        <ThemedText style={styles.resumeText}>Resume  ⌘R</ThemedText>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  cover: {
    width: 44,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: { flex: 1, gap: 4 },
  title: { fontSize: 14, fontWeight: '800' },
  sub: { fontSize: 12 },
  track: {
    height: 4,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 2,
  },
  fill: { height: '100%', backgroundColor: '#00FF41' },
  resume: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#00FF41',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  resumeText: { color: '#111', fontWeight: '800', fontSize: 13 },
  empty: { fontSize: 13, flex: 1 },
});
