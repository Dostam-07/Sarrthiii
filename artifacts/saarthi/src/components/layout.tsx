import { Link, useLocation } from "wouter";
import { Users, LayoutDashboard, MessageSquare } from "lucide-react";
import { ReactNode } from "react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: MessageSquare, label: "SAARTHI Chat" },
    { href: "/students", icon: Users, label: "Students" },
    { href: "/insights", icon: LayoutDashboard, label: "Insights" },
  ];

  return (
    <div className="flex h-screen bg-background">
      <nav className="w-64 border-r bg-card flex flex-col hidden md:flex">
        <div className="p-6">
          <h1 className="text-2xl font-serif font-bold text-primary">SAARTHI</h1>
          <p className="text-sm text-muted-foreground mt-1">Teaching Companion</p>
        </div>
        <div className="px-4 space-y-2 flex-1">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
        <div className="p-6 border-t text-xs text-muted-foreground text-center">
          Take a breath. You're doing great.
        </div>
      </nav>

      {/* Mobile nav (bottom) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-card flex justify-around p-2 z-50">
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex flex-col items-center p-2 rounded-lg cursor-pointer ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <Icon size={24} />
                <span className="text-[10px] mt-1">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </div>

      <main className="flex-1 overflow-auto pb-16 md:pb-0 relative">
        {children}
      </main>
    </div>
  );
}
