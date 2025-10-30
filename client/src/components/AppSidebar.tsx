import { Home, Briefcase, Calendar, FileText, Users, BarChart3, Settings, Scale } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const menuItems = [
  {
    title: "대시보드",
    url: "/",
    icon: Home,
  },
  {
    title: "사건 관리",
    url: "/cases",
    icon: Briefcase,
  },
  {
    title: "일정",
    url: "/calendar",
    icon: Calendar,
  },
  {
    title: "서류",
    url: "/documents",
    icon: FileText,
  },
  {
    title: "의뢰인",
    url: "/clients",
    icon: Users,
  },
  {
    title: "보고서",
    url: "/reports",
    icon: BarChart3,
  },
];

interface AppSidebarProps {
  currentPath?: string;
  userName?: string;
  userRole?: string;
}

export default function AppSidebar({ currentPath = "/", userName = "박지민", userRole = "변호사" }: AppSidebarProps) {
  return (
    <Sidebar data-testid="sidebar-main">
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
            <Scale className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h2 className="font-bold text-base">법무법인 정도</h2>
            <p className="text-xs text-muted-foreground">교통사고 전문</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>메뉴</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={currentPath === item.url} data-testid={`link-${item.url.substring(1) || 'dashboard'}`}>
                    <a href={item.url} onClick={(e) => { e.preventDefault(); console.log('Navigate to:', item.url); }}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        
        <SidebarGroup>
          <SidebarGroupLabel>설정</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild data-testid="link-settings">
                  <a href="/settings" onClick={(e) => { e.preventDefault(); console.log('Navigate to settings'); }}>
                    <Settings />
                    <span>설정</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <Avatar className="w-9 h-9">
            <AvatarFallback>{userName.substring(0, 2)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{userName}</p>
            <p className="text-xs text-muted-foreground">{userRole}</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
