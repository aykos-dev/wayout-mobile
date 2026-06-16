import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { colors } from '@/theme';

type ScreenProps = {
  children: ReactNode;
  /**
   * Which safe-area insets to honor. Default keeps the top inset so headers
   * line up; pass `[]` for full-bleed screens (e.g. tour detail with a
   * photo carousel that should reach the status bar).
   */
  edges?: ReadonlyArray<Edge>;
};

export function Screen({ children, edges = ['top', 'left', 'right'] }: ScreenProps) {
  return (
    <SafeAreaView edges={edges} style={styles.safe}>
      <View style={styles.inner}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  inner: { flex: 1 },
});
