import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, User, FileText, Clock, CheckCircle2, XCircle } from "lucide-react";
import type { Case } from "@shared/schema";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

export default function CaseDetailRequested() {
  const [, params] = useRoute("/cases/requested/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: caseItem, isLoading } = useQuery<Case>({
    queryKey: ["/api/cases", params?.id],
    enabled: !!params?.id,
  });

  const approveMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/cases/${params?.id}/approve-assignment`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cases", params?.id] });
      toast({
        title: "배정 승인 완료",
        description: "사건이 변호사에게 배정되었습니다.",
      });
      setLocation("/cases/requested");
    },
    onError: (error: Error) => {
      toast({
        title: "배정 승인 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/cases/${params?.id}/reject-assignment`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cases", params?.id] });
      toast({
        title: "배정 거절 완료",
        description: "사건 배정 요청이 거절되었습니다.",
      });
      setLocation("/cases/requested");
    },
    onError: (error: Error) => {
      toast({
        title: "배정 거절 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-5xl mx-auto">
          <div className="text-center py-8 text-muted-foreground">로딩 중...</div>
        </div>
      </div>
    );
  }

  if (!caseItem) {
    return (
      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-5xl mx-auto">
          <div className="text-center py-8 text-muted-foreground">사건을 찾을 수 없습니다.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 overflow-auto">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/cases/requested")}
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold" data-testid="heading-page-title">
                사건 상세 정보
              </h1>
              <p className="text-sm text-muted-foreground">
                배정 요청된 사건을 검토하고 승인 또는 거절합니다
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            요청됨
          </Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              사건 기본 정보
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground mb-1">사건번호</div>
                <div className="font-medium" data-testid="text-case-number">
                  {caseItem.caseNumber}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">사건명</div>
                <div className="font-medium" data-testid="text-case-name">
                  {caseItem.caseName || "-"}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">사건유형</div>
                <div data-testid="text-case-type">{caseItem.caseType}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">요청된 변호사</div>
                <div className="flex items-center gap-2" data-testid="text-requested-attorney">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">{caseItem.requestedAttorney || "-"}</span>
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">의뢰인</div>
                <div data-testid="text-client-name">{caseItem.clientName}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">상대방정보</div>
                <div data-testid="text-opponent-info">{caseItem.opponentInfo || "-"}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">수임일자</div>
                <div className="flex items-center gap-2" data-testid="text-engagement-date">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  {caseItem.engagementDate
                    ? format(new Date(caseItem.engagementDate), "yyyy-MM-dd")
                    : "-"}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">등록일</div>
                <div className="flex items-center gap-2" data-testid="text-created-at">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  {caseItem.createdAt
                    ? format(new Date(caseItem.createdAt), "yyyy-MM-dd")
                    : "-"}
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <div className="text-sm text-muted-foreground mb-2">상담내용</div>
              <div
                className="bg-muted/50 p-4 rounded-md text-sm whitespace-pre-wrap"
                data-testid="text-consultation-content"
              >
                {caseItem.consultationContent || "상담 내용이 기록되지 않았습니다."}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>사건 개요</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-2">
                사건 배경
              </div>
              <div
                className="bg-muted/50 p-4 rounded-md text-sm whitespace-pre-wrap"
                data-testid="text-case-background"
              >
                {caseItem.caseBackground || "사건 배경 정보가 없습니다."}
              </div>
            </div>

            <div>
              <div className="text-sm font-medium text-muted-foreground mb-2">
                주요 쟁점
              </div>
              <div
                className="bg-muted/50 p-4 rounded-md text-sm whitespace-pre-wrap"
                data-testid="text-legal-issues"
              >
                {caseItem.legalIssues || "주요 쟁점이 기록되지 않았습니다."}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              배정 요청 검토
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted/50 p-4 rounded-md">
              <div className="text-sm text-muted-foreground mb-2">
                <strong>{caseItem.requestedAttorney}</strong> 변호사가 이 사건의 담당을 요청했습니다.
              </div>
              <div className="text-sm text-muted-foreground">
                배정을 승인하면 사건 상태가 "진행중"으로 변경되고, 거절하면 "미배정" 상태로 돌아갑니다.
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                variant="default"
                className="flex-1"
                onClick={() => approveMutation.mutate()}
                disabled={approveMutation.isPending || rejectMutation.isPending}
                data-testid="button-approve-assignment"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                {approveMutation.isPending ? "승인 중..." : "배정 승인"}
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => rejectMutation.mutate()}
                disabled={approveMutation.isPending || rejectMutation.isPending}
                data-testid="button-reject-assignment"
              >
                <XCircle className="w-4 h-4 mr-2" />
                {rejectMutation.isPending ? "거절 중..." : "배정 거절"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
