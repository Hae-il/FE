import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, CheckCircle2, AlertCircle, FileText } from "lucide-react";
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

  const CaseTable = ({ cases, status }: { cases: Case[]; status: string }) => (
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
                  <TableHead>다음 조치</TableHead>
                  <TableHead>조치 예정일</TableHead>
                  <TableHead>등록일</TableHead>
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
                    <TableCell className="text-sm text-muted-foreground">
                      {caseItem.nextAction || "-"}
                    </TableCell>
                    <TableCell className="text-sm">
                      {caseItem.nextActionDate
                        ? format(new Date(caseItem.nextActionDate), "yyyy-MM-dd HH:mm")
                        : "-"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {caseItem.createdAt
                        ? format(new Date(caseItem.createdAt), "yyyy-MM-dd")
                        : "-"}
                    </TableCell>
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

  return (
    <div className="flex-1 p-6 overflow-auto">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold" data-testid="heading-page-title">사건 관리</h1>
            <p className="text-sm text-muted-foreground">
              교통사고 사건을 상태별로 관리합니다
            </p>
          </div>
        </div>

        <Tabs value={getDefaultTab()} className="w-full" data-testid="tabs-case-status">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="unassigned" data-testid="tab-unassigned">
              미배정사건 ({unassignedCases.length})
            </TabsTrigger>
            <TabsTrigger value="requested" data-testid="tab-requested">
              요청된사건 ({requestedCases.length})
            </TabsTrigger>
            <TabsTrigger value="in-progress" data-testid="tab-in-progress">
              진행중인사건 ({inProgressCases.length})
            </TabsTrigger>
            <TabsTrigger value="completed" data-testid="tab-completed">
              완료된사건 ({completedCases.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="unassigned" className="mt-6">
            <CaseTable cases={unassignedCases} status="미배정" />
          </TabsContent>

          <TabsContent value="requested" className="mt-6">
            <CaseTable cases={requestedCases} status="요청됨" />
          </TabsContent>

          <TabsContent value="in-progress" className="mt-6">
            <CaseTable cases={inProgressCases} status="진행중" />
          </TabsContent>

          <TabsContent value="completed" className="mt-6">
            <CaseTable cases={completedCases} status="완료" />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
