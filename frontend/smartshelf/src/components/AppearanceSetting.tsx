import { StyleSheet, TouchableOpacity, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useColorSchemeStore, type AppColorScheme } from '@/src/store/colorScheme';

const OPTIONS: { id: AppColorScheme; label: string; icon: 'light-mode' | 'dark-mode' }[] = [
  { id: 'light', label: 'Light', icon: 'light-mode' },
  { id: 'dark', label: 'Dark', icon: 'dark-mode' },
];

/** Light / dark switch used on the student profile and the parent/teacher account menu. */
export function AppearanceSetting() {
  const scheme = useColorScheme() ?? 'light';
  const setScheme = useColorSchemeStore((s) => s.setScheme);
  const isDark = scheme === 'dark';
  const card = isDark ? '#1F1F1F' : '#FFFFFF';
  const border = isDark ? '#2A2A2A' : '#E5E5E5';
  const muted = isDark ? '#9BA1A6' : '#687076';
  const track = isDark ? '#2A2A2A' : '#F2F2F2';

  return (
    <View style={[styles.card, { backgroundColor: card, borderColor: border }]}>
      <View style={styles.heading}>
        <MaterialIcons name="contrast" size={18} color={muted} />
        <View style={styles.headingCopy}>
          <ThemedText style={styles.label}>Appearance</ThemedText>
          <ThemedText style={[styles.hint, { color: muted }]}>Light or dark for this device</ThemedText>
        </View>
      </View>
      <View style={[styles.switcher, { backgroundColor: track }]}>
        {OPTIONS.map((option) => {
          const selected = scheme === option.id;
          return (
            <TouchableOpacity
              key={option.id}
              style={[styles.option, selected && styles.optionSelected]}
              onPress={() => setScheme(option.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${option.label} mode`}>
              <MaterialIcons name={option.icon} size={18} color={selected ? '#111111' : muted} />
              <ThemedText style={[styles.optionLabel, { color: selected ? '#111111' : muted }]}>
                {option.label}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 12,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headingCopy: { flex: 1, gap: 2 },
  label: { fontSize: 15, fontWeight: '700' },
  hint: { fontSize: 12 },
  switcher: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 4,
    gap: 4,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 8,
    paddingVertical: 10,
  },
  optionSelected: {
    backgroundColor: '#00FF41',
  },
  optionLabel: { fontSize: 14, fontWeight: '700' },
});
