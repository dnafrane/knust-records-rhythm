import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Users,
  UserCheck,
  UserRoundMinus,
  ClipboardCheck,
  Plus,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  HeartHandshake,
  ChartNoAxesCombined,
  Sun,
  MessageCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Button } from "@/components/ui/button";
import { WcfShell } from "./shell";
import { useWcf } from "./provider";
import { RecordForm, type FormKind } from "./forms";
import { daysSince } from "@/lib/wcf/rules";
export function Dashboard() {
  const { data, userId, name } = useWcf();
  const [period, setPeriod] = useState("Weekly"),
    [form, setForm] = useState<FormKind | null>(null);
  const members = data["members"] ?? [],
    inactive = members.filter((r) => r["status"] === "Inactive"),
    services = [...(data["attendance_services"] ?? [])].sort((a, b) =>
      String(a["service_date"]).localeCompare(String(b["service_date"])),
    ),
    records = data["attendance_records"] ?? [];
  const trend = services.map((s) => ({
    date: String(s["service_date"]),
    label: new Date(`${s["service_date"]}T12:00:00`).toLocaleDateString("en", {
      month: "short",
      day: "numeric",
    }),
    count: records.filter((r) => r["service_id"] === s["id"] && r["present"]).length,
  }));
  const chart =
    period === "Weekly"
      ? trend.slice(-8)
      : Object.values(
          trend.reduce<Record<string, { label: string; count: number }>>((acc, r) => {
            const key = r.date.slice(0, 7);
            acc[key] ??= {
              label: new Date(`${key}-01T12:00:00`).toLocaleDateString("en", { month: "short" }),
              count: 0,
            };
            acc[key].count += r.count;
            return acc;
          }, {}),
        ).slice(-6);
  const events = (data["events"] ?? [])
    .filter(
      (r) =>
        String(r["event_date"]) >= new Date().toISOString().slice(0, 10) &&
        r["status"] !== "Cancelled",
    )
    .sort((a, b) => String(a["event_date"]).localeCompare(String(b["event_date"])))
    .slice(0, 3);
  const stats = [
    {
      label: "Total members",
      value: members.length,
      icon: Users,
      note: "Our fellowship family",
      tone: "navy",
    },
    {
      label: "Active members",
      value: members.length - inactive.length,
      icon: UserCheck,
      note: "Connected and growing",
      tone: "green",
    },
    {
      label: "Inactive members",
      value: inactive.length,
      icon: UserRoundMinus,
      note: "Let’s check in on them",
      tone: "gold",
    },
    {
      label: "Latest attendance",
      value: trend.at(-1)?.count ?? 0,
      icon: ClipboardCheck,
      note: trend.at(-1)?.label ?? "No service recorded yet",
      tone: "blue",
    },
  ];
  return (
    <WcfShell title="Overview">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <Sun size={15} /> OUR FELLOWSHIP AT A GLANCE
          </div>
          <h1>{userId ? `Welcome back, ${name.split(" ")[0]}.` : "Welcome to WCF KNUST."}</h1>
          <p>A little care. A stronger connection. A growing fellowship.</p>
        </div>
        <span className="date-label">
          <CalendarDays size={15} />
          {new Date().toLocaleDateString("en-GB", {
            weekday: "short",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </span>
      </div>
      <div className="summary-grid">
        {stats.map((s) => (
          <div className="summary-card" key={s.label}>
            <div className="flex justify-between items-center">
              <span>{s.label}</span>
              <span className={`stat-icon tone-${s.tone}`}>
                <s.icon size={18} />
              </span>
            </div>
            <strong>
              {userId ? s.value : "0"}
              <span className="stat-unit">
                {s.label === "Latest attendance" ? "present" : "members"}
              </span>
            </strong>
            <small>{s.note}</small>
          </div>
        ))}
      </div>
      <section className="quick-actions">
        <span className="section-eyebrow">QUICK ACTIONS</span>
        <div className="flex gap-3 flex-wrap">
          <Button onClick={() => setForm("members")}>
            <Plus />
            Add member
          </Button>
          <Button asChild variant="outline">
            <Link to="/attendance">
              <ClipboardCheck />
              Take attendance
            </Link>
          </Button>
          <Button variant="outline" onClick={() => setForm("events")}>
            <CalendarDays />
            Add event
          </Button>
        </div>
        <span className="quick-note">Small actions, meaningful connections.</span>
      </section>
      <section className="chart-section">
        <div className="section-heading">
          <div>
            <h2>Attendance overview</h2>
            <p>Showing up, growing together.</p>
          </div>
          <div className="segmented">
            {["Weekly", "Monthly"].map((p) => (
              <Button
                key={p}
                variant="ghost"
                className={period === p ? "segment-active" : ""}
                onClick={() => setPeriod(p)}
              >
                {p}
              </Button>
            ))}
          </div>
        </div>
        <div className="chart-topline">
          <div>
            <span className="legend-dot" />
            Fellowship attendance
          </div>
          <span className="chart-date">
            {chart.length ? "Recent services" : "Your first service starts the story"}
          </span>
        </div>
        <div className="attendance-chart">
          {chart.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart} margin={{ top: 15, right: 15, left: -25, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="3 5" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    borderColor: "var(--border)",
                    borderRadius: 6,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Present"
                  stroke="var(--chart-1)"
                  fill="var(--chart-fill)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-chart">
              <div className="chart-grid-lines">
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className="chart-empty-message">
                <span className="empty-icon">
                  <ChartNoAxesCombined size={23} />
                </span>
                <strong>A new chapter starts here</strong>
                <p>Record your first service to see attendance trends.</p>
                <Button asChild variant="link" size="sm">
                  <Link to="/attendance">
                    Take attendance <ArrowRight size={14} />
                  </Link>
                </Button>
              </div>
              <div className="empty-chart-axis">
                <span>Week 1</span>
                <span>Week 2</span>
                <span>Week 3</span>
                <span>Week 4</span>
                <span>Week 5</span>
                <span>Week 6</span>
              </div>
            </div>
          )}
        </div>
        <div className="chart-bottom">
          <span>
            <span className="tiny-dot" /> Based on recorded service attendance
          </span>
          <Button asChild variant="link" size="sm">
            <Link to="/reports">
              View attendance report <ArrowUpRight size={13} />
            </Link>
          </Button>
        </div>
      </section>
      <div className="dashboard-bottom">
        <section className="followup-section">
          <div className="section-heading">
            <div>
              <h2>
                A little care goes a long way <span className="small-count">{inactive.length}</span>
              </h2>
              <p>Members who could use a check-in.</p>
            </div>
            <Button asChild variant="link" size="sm">
              <Link to="/inactive">
                View all <ArrowRight size={14} />
              </Link>
            </Button>
          </div>
          {inactive.length ? (
            <div className="preview-list">
              {inactive.slice(0, 3).map((m) => (
                <div className="preview-row" key={String(m["id"])}>
                  <span className="avatar">{String(m["full_name"]).slice(0, 2)}</span>
                  <div>
                    <strong>{String(m["full_name"])}</strong>
                    <small>
                      {daysSince(String(m["last_attendance"] ?? m["registered_on"]))} days since
                      attendance
                    </small>
                  </div>
                  <Button asChild variant="ghost" size="icon" title="WhatsApp">
                    <a href={`https://wa.me/${m["phone"]}`} target="_blank" rel="noreferrer">
                      <MessageCircle size={17} />
                    </a>
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="quiet-empty">
              <span className="empty-icon tone-green">
                <HeartHandshake size={25} />
              </span>
              <strong>Everyone is accounted for</strong>
              <p>Members needing a check-in will appear here.</p>
            </div>
          )}
        </section>
        <section className="events-section">
          <div className="section-heading">
            <div>
              <h2>Coming up</h2>
              <p>Moments to look forward to.</p>
            </div>
            <Button asChild variant="link" size="sm">
              <Link to="/events">
                All events <ArrowRight size={14} />
              </Link>
            </Button>
          </div>
          {events.length ? (
            <div className="preview-list">
              {events.map((e) => (
                <div className="event-preview" key={String(e["id"])}>
                  <span className="event-date">
                    <small>
                      {new Date(`${e["event_date"]}T12:00:00`).toLocaleDateString("en", {
                        month: "short",
                      })}
                    </small>
                    <strong>{String(e["event_date"]).slice(-2)}</strong>
                  </span>
                  <div>
                    <strong>{String(e["name"])}</strong>
                    <small>
                      {String(e["start_time"]).slice(0, 5)} · {String(e["location"])}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="quiet-empty">
              <span className="empty-icon tone-gold">
                <CalendarDays size={25} />
              </span>
              <strong>Room for something special</strong>
              <p>No upcoming events just yet.</p>
              <Button variant="link" size="sm" onClick={() => setForm("events")}>
                Plan an event <Plus size={13} />
              </Button>
            </div>
          )}
        </section>
      </div>
      <div className="scripture-line">
        <span className="quote-mark">“</span>
        <p>And let us consider how we may spur one another on toward love and good deeds.</p>
        <span>HEBREWS 10:24</span>
      </div>
      {form && <RecordForm kind={form} open onClose={() => setForm(null)} />}
    </WcfShell>
  );
}
