import type { CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Bell, Clock, CheckCircle2, AlertCircle, FileText } from "lucide-react";
import AppSidebar from "@/components/AppSidebar";
import ThemeToggle from "@/components/ThemeToggle";
import type { Case } from "@shared/schema";
import { format } from "date-fns";

export default function CaseList() {
  const [location] = useLocation();
  const { data: cases, isLoading } = useQuery<Case[]>({
    queryKey: ["/api/cases"],
  });

  const getCasesByStatus = (status: string) => {
    return cases?.filter((c) => c.status === status) || [];
  };

  const unassignedCases = getCasesByStatus("미배정");
  const requestedCases = getCasesByStatus("요청됨");
  const inProgressCases = getCasesByStatus("진행중");
  const completedCases = getCasesByStatus("완료");

  const getDefaultTab = () => {
    if (location.includes("/unassigned")) return "unassigned";
    if (location.includes("/requested")) return "requested";
    if (location.includes("/in-progress")) return "in-progress";
    if (location.includes("/completed")) return "completed";
    return "unassigned";
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ReactNode }> = {
      "미배정": { variant: "outline", icon: <AlertCircle className="w-3 h-3" /> },
      "요청됨": { variant: "secondary", icon: <Clock className="w-3 h-3" /> },
      "진행중": { variant: "default", icon: <FileText className="w-3 h-3" /> },
      "완료": { variant: "default", icon: <CheckCircle2 className="w-3 h-3" /> },
    };
    const config = variants[status] || { variant: "outline" as const, icon: null };
    return (
      <Badge variant={config.variant} className="flex items-center gap-1" data-testid={`badge-status-${status}`}>
        {config.icon}
        {status}
      </Badge>
    );
  };

  const CaseTable = ({ cases, status }: { cases: Case[]; status: string }) => {
    const isCompleted = status === "완료";
    
    return (
      <Card>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">로딩 중...</div>
          ) : cases.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {status} 사건이 없습니다.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>사건번호</TableHead>
                    <TableHead>의뢰인</TableHead>
                    <TableHead>사건유형</TableHead>
                    <TableHead>담당변호사</TableHead>
                    <TableHead>상태</TableHead>
                    {!isCompleted && <TableHead>다음 조치</TableHead>}
                    {!isCompleted && <TableHead>조치 예정일</TableHead>}
                    <TableHead>등록일</TableHead>
                    {isCompleted && <TableHead>완료일</TableHead>}
                    <TableHead className="text-center">작업</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cases.map((caseItem) => (
                    <TableRow key={caseItem.id} data-testid={`row-case-${caseItem.id}`}>
                      <TableCell className="font-medium" data-testid={`text-case-number-${caseItem.id}`}>
                        {caseItem.caseNumber}
                      </TableCell>
                      <TableCell data-testid={`text-client-name-${caseItem.id}`}>
                        {caseItem.clientName}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {caseItem.caseType}
                      </TableCell>
                      <TableCell data-testid={`text-attorney-${caseItem.id}`}>
                        {caseItem.assignedAttorney || "-"}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(caseItem.status)}
                      </TableCell>
                      {!isCompleted && (
                        <TableCell className="text-sm text-muted-foreground">
                          {caseItem.nextAction || "-"}
                        </TableCell>
                      )}
                      {!isCompleted && (
                        <TableCell className="text-sm">
                          {caseItem.nextActionDate
                            ? format(new Date(caseItem.nextActionDate), "yyyy-MM-dd HH:mm")
                            : "-"}
                        </TableCell>
                      )}
                      <TableCell className="text-sm text-muted-foreground">
                        {caseItem.createdAt
                          ? format(new Date(caseItem.createdAt), "yyyy-MM-dd")
                          : "-"}
                      </TableCell>
                      {isCompleted && (
                        <TableCell className="text-sm text-muted-foreground">
                          {caseItem.completedDate
                            ? format(new Date(caseItem.completedDate), "yyyy-MM-dd")
                            : "-"}
                        </TableCell>
                      )}
                      <TableCell className="text-center">
                        <Link href={`/cases/${caseItem.status === "미배정" ? "unassigned" : caseItem.status === "요청됨" ? "requested" : caseItem.status === "진행중" ? "in-progress" : "completed"}/${caseItem.id}`}>
                          <Button variant="outline" size="sm" data-testid={`button-view-case-${caseItem.id}`}>
                            상세보기
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
  }

  const getPageTitle = () => {
    if (location.includes("/unassigned")) return "미배정사건";
    if (location.includes("/requested")) return "요청된사건";
    if (location.includes("/in-progress")) return "진행중인사건";
    if (location.includes("/completed")) return "완료된사건";
    return "사건 관리";
  };

  const getCurrentCases = () => {
    if (location.includes("/unassigned")) return unassignedCases;
    if (location.includes("/requested")) return requestedCases;
    if (location.includes("/in-progress")) return inProgressCases;
    if (location.includes("/completed")) return completedCases;
    return [];
  };

  const getCurrentStatus = () => {
    if (location.includes("/unassigned")) return "미배정";
    if (location.includes("/requested")) return "요청됨";
    if (location.includes("/in-progress")) return "진행중";
    if (location.includes("/completed")) return "완료";
    return "";
  };

  const style = {
    "--sidebar-width": "16rem",
  };

  return (
    <SidebarProvider style={style as CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar currentPath={location} userName="박지민" userRole="변호사" />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b border-border bg-background sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <h1 className="text-xl font-semibold" data-testid="heading-page-title">{getPageTitle()}</h1>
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

          <main className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto">
              <CaseTable cases={getCurrentCases()} status={getCurrentStatus()} />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
