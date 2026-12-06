import { useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  UserRoundCheck,
  HeartHandshake,
  Cake,
  UserRoundPlus,
  CalendarDays,
  ChartNoAxesCombined,
  Bell,
  Settings,
  ChevronDown,
  Menu,
  PanelLeftClose,
  LogOut,
  ShieldCheck,
  Activity,
  Archive,
  Check,
  RefreshCw,
  Church,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useWcf } from "./provider";
import { isLeader } from "@/lib/wcf/rules";
import { toast } from "sonner";
export const navigation = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/members", label: "Members", icon: Users },
  { to: "/attendance", label: "Attendance", icon: ClipboardCheck },
  { to: "/inactive", label: "Inactive members", icon: UserRoundCheck },
  { to: "/followups", label: "Follow-ups", icon: HeartHandshake },
  { to: "/birthdays", label: "Birthdays", icon: Cake },
  { to: "/visitors", label: "Visitors", icon: UserRoundPlus },
  { to: "/events", label: "Events", icon: CalendarDays },
  { to: "/reports", label: "Reports", icon: ChartNoAxesCombined },
] as const;
export function WcfShell({ children, title }: { children: ReactNode; title: string }) {
  const { userId, name, role, online, pending, sync } = useWcf();
  const [menu, setMenu] = useState(false),
    [login, setLogin] = useState(false),
    [busy, setBusy] = useState(false);
  const location = useLocation();
  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const raw = String(f.get("email"));
    const email = raw.includes("@") ? raw : `${raw.toLowerCase()}@accounts.wcf-knust.invalid`;
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: String(f.get("password")),
    });
    setBusy(false);
    if (error) toast.error("Sign-in failed. Check your executive ID and password.");
    else setLogin(false);
  }
  return (
    <div className="app-frame">
      <aside className={`sidebar ${menu ? "sidebar-open" : ""}`}>
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Church size={23} />
          </span>
          <span>
            WCF KNUST<small>Fellowship, together.</small>
          </span>
        </Link>
        <div className="workspace">
          <span className="workspace-icon">W</span>
          <span>
            WCF KNUST<small>Church workspace</small>
          </span>
          <ChevronDown size={14} />
        </div>
        <p className="nav-label">WORKSPACE</p>
        <nav>
          {navigation.map((n) => (
            <Button
              asChild
              key={n.to}
              variant="ghost"
              className={`nav-item ${location.pathname === n.to ? "nav-active" : ""}`}
            >
              <Link to={n.to} onClick={() => setMenu(false)}>
                <n.icon size={18} />
                {n.label}
                {n.to === "/inactive" && <span className="nav-dot" />}
              </Link>
            </Button>
          ))}
        </nav>
        {isLeader(role) && (
          <>
            <p className="nav-label mt-7">ADMINISTRATION</p>
            <nav>
              <Button asChild variant="ghost" className="nav-item">
                <Link to="/executives">
                  <ShieldCheck />
                  Executives
                </Link>
              </Button>
              <Button asChild variant="ghost" className="nav-item">
                <Link to="/audit">
                  <Activity />
                  Activity log
                </Link>
              </Button>
              {role === "president" && (
                <Button asChild variant="ghost" className="nav-item">
                  <Link to="/recovery">
                    <Archive />
                    Deleted records
                  </Link>
                </Button>
              )}
            </nav>
          </>
        )}
        <div className="sidebar-bottom">
          <div className="fellowship-note">
            <span className="gold-line" />
            <p>
              One fellowship.
              <br />
              Every member matters.
            </p>
            <Church size={26} />
          </div>
          <Button asChild variant="ghost" className="nav-item">
            <Link to="/settings">
              <Settings size={18} />
              Settings
            </Link>
          </Button>
          <div className="account">
            <span className="avatar">
              {userId
                ? name
                    .split(" ")
                    .map((s) => s[0])
                    .slice(0, 2)
                    .join("")
                : "WK"}
            </span>
            <span>
              <strong>{userId ? name : "Executive workspace"}</strong>
              <small>
                {userId
                  ? isLeader(role)
                    ? "Super administrator"
                    : "Standard executive"
                  : "Not signed in"}
              </small>
            </span>
            <Button
              variant="ghost"
              size="icon"
              title={userId ? "Sign out" : "Sign in"}
              onClick={() => {
                if (userId) {
                  if (pending) {
                    toast.error("Sync your pending changes before signing out.");
                    return;
                  }
                  void supabase.auth.signOut();
                } else setLogin(true);
              }}
            >
              {userId ? <LogOut size={15} /> : <ArrowUpRight size={15} />}
            </Button>
          </div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <Button
              className="mobile-menu"
              variant="ghost"
              size="icon"
              onClick={() => setMenu(!menu)}
              aria-label="Toggle navigation"
            >
              {menu ? <PanelLeftClose /> : <Menu />}
            </Button>
            <span className="breadcrumb">
              Workspace <span>/</span> <strong>{title}</strong>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" className="sync-status" onClick={() => void sync()}>
              <span className={`status-dot ${!online ? "status-offline" : ""}`} />
              {online
                ? pending
                  ? `${pending} changes pending`
                  : "All changes synced"
                : "Offline · saved locally"}
              {pending > 0 ? <RefreshCw size={13} /> : <Check size={13} />}
            </Button>
            <span className="top-divider" />
            <Button asChild variant="ghost" size="icon" title="Notifications">
              <Link to="/notifications">
                <Bell size={18} />
              </Link>
            </Button>
            {!userId && (
              <Button variant="outline" size="sm" onClick={() => setLogin(true)}>
                Sign in
              </Button>
            )}
          </div>
        </header>
        <main className="main-content">{children}</main>
        <footer className="page-footer">
          <span>WCF KNUST · Growing together in faith</span>
          <span>
            Made for our fellowship <HeartHandshake size={12} />
          </span>
        </footer>
      </div>
      <Dialog open={login} onOpenChange={setLogin}>
        <DialogContent className="max-w-sm">
          <DialogTitle>Welcome to WCF KNUST</DialogTitle>
          <DialogDescription>Sign in with your executive account.</DialogDescription>
          <form onSubmit={signIn} className="space-y-4 mt-3">
            <label className="form-label">
              Executive ID or email
              <Input name="email" required autoComplete="username" placeholder="executive01" />
            </label>
            <label className="form-label">
              Password
              <Input name="password" type="password" required autoComplete="current-password" />
            </label>
            <Button className="w-full" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
