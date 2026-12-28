/**
 * iOS only: the system review dialog, from the grown-ups' area (rules: ./review-prompt-logic). The counters and the date and
 * version of the last request stay on the device. StoreKit decides whether the dialog appears; the app never learns
 * whether anyone rated. Nothing here runs on Android.
 */
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import Storage from 'expo-sqlite/kv-store';
import * as StoreReview from 'expo-store-review';
import { useCallback, useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';

import {
  PROMPT_DELAY_MS,
  recordAreaEntry,
  recordRequest,
  recordUse,
  REVIEW_PROMPT_DEFAULTS,
  shouldRequestReview,
  type ReviewPromptState,
} from './review-prompt-logic';

export const REVIEW_PROMPT_KEY = 'kolorowanki.storeprompt.v1';

function read(): ReviewPromptState {
  try {
    const raw = Storage.getItemSync(REVIEW_PROMPT_KEY);
    return raw ? { ...REVIEW_PROMPT_DEFAULTS, ...(JSON.parse(raw) as Partial<ReviewPromptState>) } : REVIEW_PROMPT_DEFAULTS;
  } catch {
    return REVIEW_PROMPT_DEFAULTS;
  }
}

function write(s: ReviewPromptState) {
  try {
    Storage.setItemSync(REVIEW_PROMPT_KEY, JSON.stringify(s));
  } catch {
    // Never break the app over storage.
  }
}

/** Root layout: counts the days the app is used (launch and every return to the foreground). */
export function useCountUseDays() {
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    const count = () => write(recordUse(read(), Date.now()));
    count();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') count();
    });
    return () => sub.remove();
  }, []);
}

/**
 * Grown-ups' area: `inArea` turns true once the parental gate is passed. About 2 s later, if the grown-up has not
 * touched anything yet, asks StoreKit (when the rules allow). Call the returned function on any touch of the screen.
 */
export function useReviewPrompt(inArea: boolean): () => void {
  const touched = useRef(false);
  const counted = useRef(false);
  useEffect(() => {
    if (Platform.OS !== 'ios' || !inArea) return;
    if (!counted.current) {
      counted.current = true;
      touched.current = false;
      write(recordAreaEntry(read()));
    }
    let left = false;
    const timer = setTimeout(async () => {
      const now = Date.now();
      const version = Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '';
      if (!shouldRequestReview(read(), now, version)) return;
      try {
        if (!(await StoreReview.isAvailableAsync())) return;
        if (left || touched.current || AppState.currentState !== 'active') return;
        write(recordRequest(read(), now, version));
        await StoreReview.requestReview();
      } catch {
        // the dialog is optional
      }
    }, PROMPT_DELAY_MS);
    return () => {
      left = true;
      clearTimeout(timer);
    };
  }, [inArea]);
  return useCallback(() => {
    touched.current = true;
  }, []);
}
