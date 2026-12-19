import React, { createContext, useContext, useEffect, useState } from "react";
import { db, read } from "../lib/api";
const Session = createContext();
export const useSession = () => useContext(Session);
export function Provider({ children }) {
  const [user, set] = useState(db ? undefined : null);
  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((_, session) =>
      set(session?.user ?? null),
    );
    return () => data.subscription.unsubscribe();
  }, []);
  return <Session.Provider value={user}>{children}</Session.Provider>;
}
export function useNotes(id) {
  const user = useSession();
  const [version, reload] = useState(0);
  const [result, set] = useState(null);
  const key = [user.id, id, version].join("/");
  useEffect(() => {
    const controller = new AbortController();
    const finish = (value) => {
      if (!controller.signal.aborted) set({ key, ...value });
    };
    read(id, controller.signal).then(
      (data) => finish({ data }),
      () => finish({ error: true }),
    );
    return () => controller.abort();
  }, [key, id]);
  return result?.key === key
    ? { ...result, retry: () => reload((v) => v + 1) }
    : { loading: true };
}
