/**
 * Grown-ups area only (behind the parental gate): before a web page opens, a short notice says it opens in the
 * browser (Safari on iOS), outside the app, with Cancel / Open. Used by "On our website" (support, privacy policy,
 * terms on pastelki.club), "Send us feedback" and the pastelki.club link. Store links open the store directly, except
 * "Check for updates" (Bob 2026-12-18): `askToOpenStore` shows the same notice in store wording first.
 *
 * `askToOpen(url, open?)` shows it; `<BrowserNotice />` (once, last in the grown-ups screen) draws it as an in-screen
 * overlay, not an RN Modal (see components/feedback.tsx: no modal next to the system rating sheet). No analytics.
 */
import { useSyncExternalStore } from 'react';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { SoftButton } from '@/components/soft-button';
import { RADIUS, TONE } from '@/constants/ui';
import { useT } from '@/i18n';

type Pending = { url: string; open: () => unknown; store?: boolean } | null;
let pending: Pending = null;
const listeners = new Set<() => void>();
const set = (p: Pending) => {
  pending = p;
  listeners.forEach((l) => l());
};

/** Show the notice for `url`; Open calls `open` (default: the system browser). */
export function askToOpen(url: string, open: () => unknown = () => Linking.openURL(url).catch(() => {})) {
  set({ url, open });
}

/** The same notice for this app's own store page (App Store / Google Play), then the store. */
export function askToOpenStore(url: string) {
  set({ url, open: () => Linking.openURL(url).catch(() => {}), store: true });
}

/** pastelki.club/pl/feedback (no scheme, no query): what the grown-up reads in the notice */
const shown = (url: string) => url.replace(/^https?:\/\//, '').replace(/[?#].*$/, '');

export function BrowserNotice() {
  const t = useT();
  const p = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => pending,
  );
  if (!p) return null;
  return (
    <Animated.View entering={FadeIn.duration(200)} style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => set(null)} accessibilityLabel={t('site.cancel')} />
      <View style={styles.card} accessibilityViewIsModal>
        <AppText style={styles.h2} accessibilityRole="header">{t(p.store ? 'site.storeTitle' : 'site.leaveTitle')}</AppText>
        <AppText style={styles.p}>{t(p.store ? (Platform.OS === 'ios' ? 'site.storeIos' : 'site.storeAndroid') : Platform.OS === 'ios' ? 'site.leaveIos' : 'site.leaveAndroid', { url: shown(p.url) })}</AppText>
        <View style={styles.row}>
          <SoftButton size={52} radius={RADIUS.pill} style={[styles.button, styles.outlined]} onPress={() => set(null)} accessibilityLabel={t('site.cancel')}>
            <AppText style={styles.buttonText}>{t('site.cancel')}</AppText>
          </SoftButton>
          <SoftButton
            size={52}
            radius={RADIUS.pill}
            color={TONE.accent}
            style={styles.button}
            onPress={() => {
              set(null);
              p.open();
            }}
            accessibilityLabel={t('site.open')}
          >
            <AppText style={styles.buttonText}>{t('site.open')}</AppText>
          </SoftButton>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(75, 68, 83, 0.45)', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 460, alignSelf: 'center', backgroundColor: TONE.card, borderRadius: RADIUS.card, padding: 22, gap: 12 },
  h2: { fontSize: 20, fontWeight: '700' },
  p: { fontSize: 16, lineHeight: 23 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 12, marginTop: 4 },
  button: { width: 'auto', paddingHorizontal: 22 },
  outlined: { borderWidth: 1.5, borderColor: TONE.line },
  buttonText: { fontSize: 17, fontWeight: '600' },
});
