import { cookies } from "next/headers";
import { SESSION_COOKIE, unseal } from "@/lib/auth";
import { DAYS, loadDashboard } from "@/lib/data";
import { redirect } from "next/navigation";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:54173";
// Brutalist tile: flat colour, hard black edge and shadow. The bento grid places them edge to edge.
const tile = "min-w-0 border-[3px] border-black p-4 shadow-[5px_5px_0_#000]";
const button = "border-[3px] border-black px-4 py-2 text-sm font-extrabold uppercase shadow-[3px_3px_0_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none";
const MODES: [string, string, string][] = [
  ["interview", "Interview", "bg-violet"],
  ["both", "Interview + coding", "bg-live"],
  ["coding", "Coding", "bg-[#ff7a59]"],
  ["general", "Other call", "bg-[#ffd84d]"],
];
const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const when = (value: string | null) =>
  value ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date(value)) : "—";
const dayLabel = (day: string) => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(day));

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const me = await unseal((await cookies()).get(SESSION_COOKIE)?.value);
  if (!me) redirect("/api/auth/login");

  const admins = (process.env.DASHBOARD_ADMINS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const isAdmin = admins.includes(String(me.user).toLowerCase());
  const everyone = isAdmin && (await searchParams).view !== "mine";
  const { totals, sessions, daily, users, modes } = await loadDashboard(everyone ? null : String(me.sub));

  const rated = totals.up + totals.down;
  const peak = Math.max(1, ...daily.map((d) => d.requests));
  const requests = daily.reduce((sum, d) => sum + d.requests, 0);
  const tiles = [
    ["Sessions", number.format(totals.sessions), "bg-violet"],
    ["Minutes live", number.format(totals.minutes), "bg-live"],
    ["Answers", number.format(totals.answers), "bg-[#ffd84d]"],
    [`AI requests · ${DAYS} days`, number.format(requests), "bg-[#ff7a59]"],
  ];

  return (
    // The grid stretches to the window, so a wide screen has no empty band under it.
    <main className="flex min-h-screen flex-col gap-4 p-3 sm:p-4">
      <header className={`${tile} flex flex-wrap items-center gap-3 bg-white text-black`}>
        <h1 className="mr-auto text-xl font-extrabold uppercase sm:text-2xl">crackstuff · {everyone ? "all users" : String(me.user)}</h1>
        {isAdmin && (
          <a href={everyone ? "/?view=mine" : "/"} className={`${button} bg-[#ffd84d]`}>
            {everyone ? "Only mine" : "All users"}
          </a>
        )}
        <a href={`${APP_URL}/session/new`} target="_blank" rel="noopener" className={`${button} bg-violet`}>
          New session
        </a>
        {/* A full navigation: the route clears cookies and leaves the app. */}
        <a href="/api/auth/logout" className={`${button} bg-white`}>
          Sign out
        </a>
      </header>

      <div className="grid flex-1 grid-cols-2 gap-4 lg:grid-cols-12">
        {tiles.map(([label, value, color]) => (
          <div key={label} className={`${tile} ${color} text-black lg:col-span-3`}>
            <p className="text-xs font-extrabold uppercase">{label}</p>
            <p className="mt-2 text-4xl leading-none font-extrabold tabular-nums sm:text-6xl">{value}</p>
          </div>
        ))}

        <section className={`${tile} col-span-2 flex flex-col bg-panel lg:col-span-8 lg:row-span-2`}>
          <h2 className="font-extrabold uppercase">AI requests per day</h2>
          <div className="mt-3 flex min-h-40 flex-1 items-stretch gap-0.5 border-b-[3px] border-black" role="img" aria-label={`${requests} AI requests in the last ${DAYS} days`}>
            {daily.map((d) => (
              <div key={d.day} title={`${dayLabel(d.day)}: ${d.requests}`} className="relative flex-1 bg-white/5">
                <div className="absolute inset-x-0 bottom-0 bg-violet" style={{ height: d.requests ? `${Math.max(4, (d.requests / peak) * 100)}%` : 0 }} />
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-xs text-mist">
            <span>{dayLabel(daily[0].day)}</span>
            <span>peak {number.format(requests ? peak : 0)}</span>
            <span>{dayLabel(daily[daily.length - 1].day)}</span>
          </div>
        </section>

        <div className={`${tile} bg-white text-black lg:col-span-4`}>
          <p className="text-xs font-extrabold uppercase">First words in</p>
          <p className="mt-2 text-4xl font-extrabold tabular-nums sm:text-5xl">{totals.latency ? `${(totals.latency / 1000).toFixed(1)}s` : "—"}</p>
        </div>
        <div className={`${tile} bg-[#4dc3ff] text-black lg:col-span-4`}>
          <p className="text-xs font-extrabold uppercase">Rated helpful</p>
          <p className="mt-2 text-4xl font-extrabold tabular-nums sm:text-5xl">{rated ? `${Math.round((totals.up / rated) * 100)}%` : "—"}</p>
          <p className="text-xs font-bold">{rated} rated</p>
        </div>

        <section className={`${tile} col-span-2 bg-panel lg:col-span-12`}>
          <h2 className="font-extrabold uppercase">Session types</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            {MODES.map(([id, label, color]) => {
              const value = modes.find((m) => m.mode === id)?.sessions ?? 0;
              return (
                <div key={id}>
                  <p className="flex justify-between text-sm font-bold">
                    <span>{label}</span>
                    <span className="tabular-nums">{value}</span>
                  </p>
                  <div className="mt-1 h-4 border-2 border-black bg-white/10">
                    <div className={`h-full ${color}`} style={{ width: `${totals.sessions ? (value / totals.sessions) * 100 : 0}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <Table
          title="Recent sessions"
          className="col-span-2 lg:col-span-12"
          empty="No sessions yet. Start one and it shows up here."
          head={[...(everyone ? ["User"] : []), "Session", "Type", "Started", "Min", "Answers", "Status"]}
          rows={sessions.map((s) => ({
            key: `${s.username}-${s.session_id}`,
            cells: [
              ...(everyone ? [s.username] : []),
              [s.company || "Untitled", s.role].filter(Boolean).join(" · "),
              MODES.find(([id]) => id === s.mode)?.[1] ?? s.mode,
              when(s.created_at),
              Math.round(s.duration_ms / 60000),
              s.answers,
              s.ended ? "Ended" : "Open",
            ],
          }))}
        />
        {everyone && (
          <Table
            title="Users"
            className="col-span-2 lg:col-span-12"
            empty="Nobody has used the app yet."
            head={["User", "Sessions", "Min", "Answers", "AI", "Last seen"]}
            rows={users.map((u) => ({ key: u.username, cells: [u.username, u.sessions, number.format(u.minutes), u.answers, u.requests, when(u.last_seen)] }))}
          />
        )}
      </div>
    </main>
  );
}

function Table({ title, head, rows, empty, className }: { title: string; head: string[]; rows: { key: string; cells: React.ReactNode[] }[]; empty: string; className: string }) {
  return (
    <section className={`${tile} ${className} bg-panel`}>
      <h2 className="font-extrabold uppercase">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-mist">{empty}</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-white text-black">
              <tr>
                {head.map((h) => (
                  <th key={h} className="px-3 py-2 text-xs font-extrabold uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="border-b-2 border-black odd:bg-white/5">
                  {row.cells.map((cell, i) => (
                    <td key={i} className="px-3 py-2.5 tabular-nums">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
