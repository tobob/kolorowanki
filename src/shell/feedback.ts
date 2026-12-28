/**
 * Grown-ups' rating and feedback (behind the parental gate only). The app makes no network requests here:
 * - Visit count and the card's state live only on the device (expo-sqlite/kv-store), like the other prefs.
 * - `openFeedbackPage` opens the feedback form on pastelki.club in the external browser (not a WebView).
 * - `openStoreReviewPage` opens the store's write-a-review page. The iOS system rating dialog is separate
 *   (review-prompt.ts); the "Do you like Kolorowanki?" card below is Android only.
 */
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import Storage from 'expo-sqlite/kv-store';
import { Linking, Platform } from 'react-native';

import { FEEDBACK_DEFAULTS, feedbackUrl, onVisit, PASUJKI_APP_STORE_URL, siteUrl, YOUTUBE_URL, type Answer, type FeedbackState } from './feedback-logic';

export const APP_STORE_ID = '6836427478';
const ANDROID_PACKAGE = 'com.tobob.kolorowanki';
const KEY = 'kolorowanki.feedback.v1';

function read(): FeedbackState {
  try {
    const raw = Storage.getItemSync(KEY);
    return raw ? { ...FEEDBACK_DEFAULTS, ...(JSON.parse(raw) as Partial<FeedbackState>) } : FEEDBACK_DEFAULTS;
  } catch {
    return FEEDBACK_DEFAULTS;
  }
}

function write(s: FeedbackState) {
  try {
    Storage.setItemSync(KEY, JSON.stringify(s));
  } catch {
    // Never break the grown-ups area over storage.
  }
}

/** Count one grown-ups visit; true when the "Do you like Kolorowanki?" card should show this time. */
export function countGrownUpsVisit(now = Date.now()): boolean {
  if (Platform.OS === 'ios') return false; // no card of our own on iOS (Apple 5.6.1)
  const { next, ask } = onVisit(read(), now);
  write(next);
  return ask;
}

export function saveAnswer(answer: Answer) {
  write({ ...read(), answer });
}

async function openFirst(urls: string[]) {
  for (const url of urls) {
    try {
      await Linking.openURL(url);
      return;
    } catch {
      // try the next one
    }
  }
}

/** Opens the store page where a grown-up can write a review (App Store write-review / Play reviews). */
export function openStoreReviewPage() {
  return openFirst(
    Platform.OS === 'android'
      ? [`market://details?id=${ANDROID_PACKAGE}&showAllReviews=true`, `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}&showAllReviews=true`]
      : [`itms-apps://itunes.apple.com/app/id${APP_STORE_ID}?action=write-review`, `https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`],
  );
}

/** Opens the pastelki.club feedback form in the browser, in the UI language. `liked` = the card's answer, if any. */
export function feedbackPageUrl(lang: string, liked: boolean | null) {
  return feedbackUrl({
    lang,
    liked,
    version: Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '',
    build: Application.nativeBuildVersion ?? '',
    platform: Platform.OS,
  });
}

export function openFeedbackPage(lang: string, liked: boolean | null) {
  return openFirst([feedbackPageUrl(lang, liked)]);
}

/** Links to the rest of Pastelki, opened outside the app (grown-ups' area only). */
export const openYoutube = () => openFirst([YOUTUBE_URL]);
export const openSite = (lang: string) => openFirst([siteUrl(lang)]);
/** The installed version (shown next to "Check for updates"). */
export const installedVersion = () => Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '';
export const openPasujki = () => openFirst([PASUJKI_APP_STORE_URL]);
