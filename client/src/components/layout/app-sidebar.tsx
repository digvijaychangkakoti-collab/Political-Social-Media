import { Link, useLocation } from "wouter";
import { BarChart3, Image as ImageIcon, Zap, Settings, Globe, ShieldAlert } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Intelligence Dashboard", url: "/", icon: BarChart3 },
  { title: "Asset Library", url: "/assets", icon: ImageIcon },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar className="border-r border-border bg-sidebar">
      <SidebarContent>
        <div className="p-6 mb-2">
          <div className="flex items-center gap-3 text-primary">
            <Globe className="w-8 h-8" />
            <div>
              <h2 className="text-xl font-display font-bold tracking-tight text-white">Vanguard</h2>
              <p className="text-xs font-mono text-primary/80 uppercase tracking-widest">Pol-Intel OS</p>
            </div>
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Operations</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location === item.url || (item.url !== "/" && location.startsWith(item.url));
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      className={`
                        transition-all duration-200
                        ${isActive ? 'bg-primary/10 text-primary border-r-2 border-primary' : 'text-muted-foreground hover:bg-white/5 hover:text-white'}
                      `}
                    >
                      <Link href={item.url} className="flex items-center gap-3 px-4 py-3">
                        <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                        <span className="font-medium">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-auto p-4">
          <div className="glass-panel p-4 rounded-xl flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-emerald-400 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-white">System Secure</p>
              <p className="text-xs text-muted-foreground mt-1 font-mono">Connection encrypted. Alignment checks active.</p>
            </div>
          </div>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
