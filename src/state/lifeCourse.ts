import { useCallback, useEffect, useState } from 'react';

import { supabase } from '../lib/supabase';
import { useAuth } from './auth';

/**
 * Whether the signed-in account has the premium course (`has_life_course()`, supabase/life_course.sql):
 * bought on the site, or given by e-mail. Signed out there is no access. Answers are remembered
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

  const access = userId ? known.get(userId) === true : false;
  // Signed in but not answered yet: not ready. Signed out: ready, and locked.
  const ready = authReady && (!userId || known.has(userId));
  return { ready, signedIn: !!userId, access, refresh };
}
