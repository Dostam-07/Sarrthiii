import { Link, useLocation } from "wouter";
import { Clock, UserCircle, Sparkles } from "lucide-react";
import { ReactNode } from "react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Skip link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Sidebar — clean: only History + Profile */}
      <aside
        className="w-64 min-w-[256px] bg-white border-r border-border flex flex-col hidden md:flex"
        aria-label="Main navigation"
      >
        {/* Brand header */}
        <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-primary" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-base font-semibold text-foreground leading-tight">
                SAARTHI
              </h1>
              <p className="text-[11px] text-muted-foreground leading-tight">
                Education Intelligence Companion
              </p>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1" aria-label="Primary navigation">
          <NavItem
            href="/"
            icon={Clock}
            label="History"
            isActive={location === "/"}
          />
          <NavItem
            href="/students"
            icon={UserCircle}
            label="Profile"
            isActive={location.startsWith("/students") || location === "/insights"}
          />
        </nav>

        {/* Footer */}
        <div className="p-4 border-t">
          <p className="text-[10px] text-muted-foreground text-center">
            SAARTHI v1.0
          </p>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-white flex justify-around p-2 z-50"
        aria-label="Mobile navigation"
      >
        {[
          { href: "/", icon: Clock, label: "History" },
          { href: "/students", icon: UserCircle, label: "Profile" },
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
  isActive,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  isActive: boolean;
}) {
  return (
    <Link href={href}>
      <div
        className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
          isActive
            ? "bg-primary/10 text-foreground font-medium"
            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
        }`}
        aria-current={isActive ? "page" : undefined}
      >
        <Icon
          size={18}
          className={isActive ? "text-primary" : "group-hover:text-foreground"}
          aria-hidden="true"
        />
        <span className="text-sm">{label}</span>
      </div>
    </Link>
  );
}
