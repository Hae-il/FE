import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Search, Bell } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AppSidebar from "@/components/AppSidebar";
import ThemeToggle from "@/components/ThemeToggle";
import StatCard from "@/components/StatCard";
import CaseListWidget from "@/components/CaseListWidget";
import CalendarWidget from "@/components/CalendarWidget";
import ActivityFeed from "@/components/ActivityFeed";
import QuickActionsPanel from "@/components/QuickActionsPanel";
import AttorneyPerformance from "@/components/AttorneyPerformance";
import WinRateChart from "@/components/WinRateChart";
import MonthlyCasesCard from "@/components/MonthlyCasesCard";
import { Briefcase, Clock, AlertCircle, TrendingUp } from "lucide-react";

export default function Dashboard() {
  // TODO: remove mock functionality - replace with real data from backend
  const mockStats = [
    { title: "활성 사건", value: 127, icon: Briefcase, trend: { value: "12% 증가", isPositive: true } },
    { title: "이번 달 사건", value: 34, icon: TrendingUp, trend: { value: "8건 증가", isPositive: true } },
    { title: "긴급 마감", value: 8, icon: AlertCircle },
    { title: "승소율", value: "87.5%", icon: TrendingUp, trend: { value: "2.3% 증가", isPositive: true } },
  ];

  const mockCases = [
    {
      id: "1",
      caseNumber: "2024-001",
      clientName: "김철수",
      caseType: "차량 대 차량 사고",
      status: "활성",
      assignedAttorney: "박지민",
      nextAction: "증거서류 제출"
    },
    {
      id: "2",
      caseNumber: "2024-002",
      clientName: "이영희",
      caseType: "보행자 사고",
      status: "법정진행",
      assignedAttorney: "최수현",
      nextAction: "법정 출석"
    },
    {
      id: "3",
      caseNumber: "2024-015",
      clientName: "박민수",
      caseType: "오토바이 사고",
      status: "합의",
      assignedAttorney: "정유진",
      nextAction: "합의서 작성"
    },
    {
      id: "4",
      caseNumber: "2024-018",
      clientName: "최정희",
      caseType: "차량 대 차량 사고",
      status: "대기",
      assignedAttorney: "김동욱",
      nextAction: "보험사 연락"
    },
  ];

  const mockCourtDates = [
    {
      id: "1",
      date: "2024-10-30",
      time: "10:00",
      caseNumber: "2024-001 김철수",
      location: "서울중앙지방법원 3호 법정",
      type: "1차 공판"
    },
    {
      id: "2",
      date: "2024-11-02",
      time: "14:00",
      caseNumber: "2024-015 박민수",
      location: "수원지방법원 5호 법정",
      type: "조정기일"
    },
    {
      id: "3",
      date: "2024-11-05",
      time: "11:30",
      caseNumber: "2024-008 정은경",
      location: "서울중앙지방법원 1호 법정",
      type: "2차 공판"
    },
  ];

  const mockActivities = [
    {
      id: "1",
      type: "case_assigned" as const,
      description: "님이 새 사건 2024-045를 배정받았습니다",
      user: "박지민",
      timestamp: "5분 전"
    },
    {
      id: "2",
      type: "document_uploaded" as const,
      description: "님이 진단서를 업로드했습니다",
      user: "최수현",
      timestamp: "1시간 전"
    },
    {
      id: "3",
      type: "status_changed" as const,
      description: "님이 사건 2024-012의 상태를 '합의'로 변경했습니다",
      user: "정유진",
      timestamp: "2시간 전"
    },
    {
      id: "4",
      type: "court_scheduled" as const,
      description: "님이 법정 일정을 추가했습니다",
      user: "김동욱",
      timestamp: "3시간 전"
    },
  ];

  const mockPerformanceMetrics = {
    casesAssigned: 24,
    casesClosed: 8,
    winRate: "87.5%",
    avgDuration: "45일"
  };

  const mockMonthlyData = [
    { month: "7월", cases: 6 },
    { month: "8월", cases: 9 },
    { month: "9월", cases: 7 },
    { month: "10월", cases: 8 },
  ];

  const style = {
    "--sidebar-width": "16rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar currentPath="/" userName="박지민" userRole="변호사" />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b border-border bg-background sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="사건, 의뢰인, 서류 검색..."
                  className="pl-10 w-64"
                  data-testid="input-search"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
                <Bell className="w-5 h-5" />
                <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs bg-destructive text-destructive-foreground">
                  3
                </Badge>
              </Button>
              <ThemeToggle />
            </div>
          </header>
          
          <main className="flex-1 overflow-auto p-8">
            <div className="max-w-7xl mx-auto space-y-6">
              <div>
                <h1 className="text-2xl font-bold mb-1">대시보드</h1>
                <p className="text-sm text-muted-foreground">법무법인 해일 그룹웨어</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {mockStats.map((stat, index) => (
                  <StatCard key={index} {...stat} />
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <MonthlyCasesCard 
                  count={24}
                  trend={{ value: "지난 달 대비 8건 증가", isPositive: true }}
                />
                <WinRateChart winRate={87.5} />
                <CalendarWidget 
                  courtDates={mockCourtDates}
                  onViewCalendar={() => console.log('View calendar')}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <CaseListWidget 
                    cases={mockCases}
                    onViewAll={() => console.log('View all cases')}
                  />
                </div>
                <div>
                  <QuickActionsPanel 
                    onNewCase={() => console.log('New case')}
                    onSearchCases={() => console.log('Search cases')}
                    onUploadDocument={() => console.log('Upload document')}
                    onClientPortal={() => console.log('Client portal')}
                    onGenerateReport={() => console.log('Generate report')}
                    onTeamDirectory={() => console.log('Team directory')}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ActivityFeed activities={mockActivities} />
                <AttorneyPerformance 
                  metrics={mockPerformanceMetrics}
                  monthlyData={mockMonthlyData}
                />
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
