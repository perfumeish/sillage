import { createClient } from "@supabase/supabase-js";
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } =
  import.meta.env;
export const db = url && key ? createClient(url, key) : null;
export async function read(id, signal) {
  const query = db.from("notes").select("*");
  const { data, error } = await (id
    ? query.eq("id", id).abortSignal(signal).maybeSingle()
    : query.order("created_at", { ascending: false }).abortSignal(signal));
  if (error) throw error;
  return data;
}
export async function write(id, values) {
  const table = db.from("notes");
  const query = !values
    ? table.delete().eq("id", id)
    : id
      ? table.update(values).eq("id", id)
      : table.insert(values);
  const { data, error } = await query.select("id").single();
  if (error) throw error;
  return data.id;
}
