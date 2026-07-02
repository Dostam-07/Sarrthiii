import { Link, useLocation } from "wouter";
import { Home, Users, BarChart3, ChevronRight, Sparkles } from "lucide-react";
import { ReactNode } from "react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Skip link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Sidebar - matches prototype exactly */}
      <aside
        className="w-[280px] min-w-[280px] bg-white border-r border-border flex flex-col hidden md:flex"
        aria-label="Main navigation"
      >
        {/* Header */}
        <div className="p-4">
          <div className="flex items-center gap-3 p-3 rounded-xl border border-border/80 hover:border-border transition-colors">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-primary" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-base font-semibold text-foreground leading-tight">
                SAARTHI
              </h1>
              <p className="text-xs text-muted-foreground leading-tight">
                Education Intelligence Companion
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0" aria-label="Online status">
              <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
              <span className="text-xs text-emerald-600 font-medium">Online</span>
            </div>
          </div>
        </div>

        {/* PRIMARY section */}
        <nav className="px-3 flex-1" aria-label="Primary navigation">
          <div className="px-3 mb-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Primary
            </span>
          </div>
          <div className="space-y-1">
            <NavItem
              href="/"
              icon={Home}
              label="Home"
              description="Main chat workspace with automatic context routing"
              isActive={location === "/"}
            />
          </div>

          {/* ADVANCED section */}
          <div className="px-3 mt-6 mb-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Advanced
            </span>
          </div>
          <div className="space-y-1">
            <NavItem
              href="/students"
              icon={Users}
              label="Students"
              description="Manage student roster and growth stories"
              isActive={location === "/students" || location.startsWith("/students/")}
            />
            <NavItem
              href="/insights"
              icon={BarChart3}
              label="Insights"
              description="Classroom analytics and trends"
              isActive={location === "/insights"}
            />
          </div>
        </nav>
      </aside>

      {/* Mobile nav */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-white flex justify-around p-2 z-50"
        aria-label="Mobile navigation"
      >
        {[
          { href: "/", icon: Home, label: "Home" },
          { href: "/students", icon: Users, label: "Students" },
          { href: "/insights", icon: BarChart3, label: "Insights" },
        ].map((item) => {
          const isActive =
            location === item.href ||
            (item.href !== "/" && location.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex flex-col items-center p-2 rounded-lg cursor-pointer transition-colors ${
                  isActive
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={20} aria-hidden="true" />
                <span className="text-[10px] mt-1 font-medium">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Main content */}
      <main
        id="main-content"
        className="flex-1 overflow-hidden relative bg-background"
        tabIndex={-1}
      >
        {children}
      </main>
    </div>
  );
}

function NavItem({
  href,
  icon: Icon,
  label,
  description,
  isActive,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  description: string;
  isActive: boolean;
}) {
  return (
    <Link href={href}>
      <div
        className={`group flex items-start gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all ${
          isActive
            ? "bg-primary/10 border border-primary/20"
            : "border border-transparent hover:bg-muted/60 hover:border-border/60"
        }`}
        aria-current={isActive ? "page" : undefined}
      >
        <div className="mt-0.5 shrink-0">
          <Icon
            size={18}
            className={isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}
            aria-hidden="true"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span
              className={`text-sm font-medium ${
                isActive ? "text-foreground" : "text-foreground/80 group-hover:text-foreground"
              }`}
            >
              {label}
            </span>
            <ChevronRight
              size={14}
              className={`text-muted-foreground shrink-0 transition-transform ${
                isActive ? "rotate-90" : "group-hover:translate-x-0.5"
              }`}
              aria-hidden="true"
            />
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5 leading-tight">
            {description}
          </p>
        </div>
      </div>
    </Link>
  );
}
