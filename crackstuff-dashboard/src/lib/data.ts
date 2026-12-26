import "server-only";
import { neon } from "@neondatabase/serverless";

export const DAYS = 30;

export interface SessionRow {
  session_id: string;
  username: string;
  mode: string;
  company: string;
  role: string;
  created_at: string;
  duration_ms: number;
  answers: number;
  latency_ms: number | null;
  ended: boolean;
}

export interface UserRow {
  username: string;
  sessions: number;
  minutes: number;
  answers: number;
  requests: number;
  last_seen: string | null;
}

/** `owner` limits every number to one user; `null` (admins only) covers everyone. */
export async function loadDashboard(owner: string | null) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const sql = neon(url);

  const [totals, sessions, daily, users, modes] = await Promise.all([
    sql`SELECT count(*)::int AS sessions, coalesce(sum(duration_ms), 0)::float / 60000 AS minutes,
               coalesce(sum(answers), 0)::int AS answers, avg(latency_ms)::float AS latency,
               coalesce(sum(up), 0)::int AS up, coalesce(sum(down), 0)::int AS down
        FROM sessions WHERE ${owner}::text IS NULL OR user_id = ${owner}`,
    sql`SELECT session_id, username, mode, company, role, created_at, duration_ms::float AS duration_ms, answers, latency_ms, ended
        FROM sessions WHERE ${owner}::text IS NULL OR user_id = ${owner}
        ORDER BY created_at DESC LIMIT 50`,
    sql`SELECT to_char(d, 'YYYY-MM-DD') AS day, coalesce(sum(u.count), 0)::int AS requests
        FROM generate_series(current_date - ${DAYS - 1}::int, current_date, '1 day') AS d
        LEFT JOIN usage u ON u.day = d::date AND (${owner}::text IS NULL OR u.user_id = ${owner})
        GROUP BY d ORDER BY d`,
    owner
      ? Promise.resolve([])
      : sql`WITH s AS (
              SELECT user_id, max(username) AS username, count(*)::int AS sessions, sum(duration_ms)::float / 60000 AS minutes,
                     sum(answers)::int AS answers, max(updated_at) AS seen
              FROM sessions GROUP BY user_id),
            u AS (SELECT user_id, max(username) AS username, sum(count)::int AS requests, max(day)::timestamptz AS seen FROM usage GROUP BY user_id)
            SELECT coalesce(s.username, u.username) AS username, coalesce(s.sessions, 0) AS sessions, coalesce(s.minutes, 0) AS minutes,
                   coalesce(s.answers, 0) AS answers, coalesce(u.requests, 0) AS requests, greatest(s.seen, u.seen) AS last_seen
            FROM s FULL JOIN u USING (user_id) ORDER BY last_seen DESC NULLS LAST LIMIT 200`,
    sql`SELECT mode, count(*)::int AS sessions FROM sessions WHERE ${owner}::text IS NULL OR user_id = ${owner} GROUP BY mode`,
  ]);

  return {
    totals: totals[0] as { sessions: number; minutes: number; answers: number; latency: number | null; up: number; down: number },
    sessions: sessions as unknown as SessionRow[],
    daily: daily as unknown as { day: string; requests: number }[],
    users: users as unknown as UserRow[],
    modes: modes as unknown as { mode: string; sessions: number }[],
  };
}
