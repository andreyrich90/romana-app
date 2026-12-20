import { useCallback, useEffect, useState } from 'react';

import { supabase } from '../lib/supabase';
import { useAuth } from './auth';
import { usePremium } from './premium';

/**
 * Whether the learner has the premium course: Premium of any kind (Google Play, the site, a gift —
 * those who bought Premium keep the course with it), or the course itself (`has_life_course()`,
 * supabase/life_course.sql): given by e-mail, or a course purchase from when it was sold on its own. Answers are remembered
 * per account for the session, so moving between lessons does not ask again.
 */
const known = new Map<string, boolean>();
const listeners = new Set<() => void>();

async function ask(userId: string): Promise<boolean | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('has_life_course');
  if (error) return null;
  known.set(userId, data === true);
  listeners.forEach((l) => l());
  return data === true;
}

export function useLifeCourse() {
  const { session, ready: authReady } = useAuth();
  const pay = usePremium();
  const userId = session?.user.id ?? null;
  const [, bump] = useState(0);

  useEffect(() => {
    const l = () => bump((n) => n + 1);
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);

  useEffect(() => {
    if (userId && !known.has(userId)) void ask(userId);
  }, [userId]);

  const refresh = useCallback(async () => (userId ? (await ask(userId)) === true : false), [userId]);

  const access = pay.premium || (userId ? known.get(userId) === true : false);
  // Not ready until Premium's cached answer and, when signed in, the course's answer are in.
  const ready = access || (pay.ready && authReady && (!userId || known.has(userId)));
  return { ready, signedIn: !!userId, access, refresh };
}

/**
 * Whether every lesson of both courses is open regardless of progress: only the accounts in the
 * `open_all` table (the owner), via `has_open_all()` in supabase/open_all.sql. Partners are not in it.
 * False until the answer arrives, and false when the function is missing.
 */
const grants = new Map<string, boolean>();
const grantListeners = new Set<() => void>();

export function useOpenAll(): boolean {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [, bump] = useState(0);

  useEffect(() => {
    const l = () => bump((n) => n + 1);
    grantListeners.add(l);
    return () => void grantListeners.delete(l);
  }, []);

  useEffect(() => {
    if (!userId || grants.has(userId) || !supabase) return;
    void supabase.rpc('has_open_all').then(({ data, error }) => {
      grants.set(userId, !error && data === true);
      grantListeners.forEach((l) => l());
    });
  }, [userId]);

  return userId ? grants.get(userId) === true : false;
}
