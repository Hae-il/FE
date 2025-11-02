import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Calendar, User, FileText, AlertCircle } from "lucide-react";
import type { Case } from "@shared/schema";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useState } from "react";

export default function CaseDetailUnassigned() {
  const [, params] = useRoute("/cases/unassigned/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedAttorney, setSelectedAttorney] = useState<string>("");

  const { data: caseItem, isLoading } = useQuery<Case>({
    queryKey: ["/api/cases", params?.id],
    enabled: !!params?.id,
  });

  const assignMutation = useMutation({
    mutationFn: async (attorney: string) => {
      return await apiRequest("POST", `/api/cases/${params?.id}/assign`, { attorney });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cases", params?.id] });
      toast({
        title: "배정 요청 완료",
        description: "변호사에게 사건 배정을 요청했습니다.",
      });
      setLocation("/cases/requested");
    },
    onError: (error: Error) => {
      toast({
        title: "배정 요청 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAssign = () => {
    if (!selectedAttorney) {
      toast({
        title: "변호사 선택 필요",
        description: "배정할 변호사를 선택해주세요.",
        variant: "destructive",
      });
      return;
    }
    assignMutation.mutate(selectedAttorney);
  };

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
              onClick={() => setLocation("/cases/unassigned")}
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold" data-testid="heading-page-title">
                사건 상세 정보
              </h1>
              <p className="text-sm text-muted-foreground">
                미배정 사건을 검토하고 변호사를 배정합니다
              </p>
            </div>
          </div>
          <Badge variant="outline" className="flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            미배정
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
                <div className="text-sm text-muted-foreground mb-1">담당변호사</div>
                <div data-testid="text-assigned-attorney">
                  {caseItem.assignedAttorney || "미배정"}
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
              변호사 배정 (사무관)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm text-muted-foreground mb-2">
                사무관이 이 사건을 담당할 변호사를 배정합니다
              </div>
              <div className="flex gap-3">
                <Select value={selectedAttorney} onValueChange={setSelectedAttorney}>
                  <SelectTrigger className="flex-1" data-testid="select-attorney">
                    <SelectValue placeholder="변호사 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="김민준">김민준</SelectItem>
                    <SelectItem value="이서연">이서연</SelectItem>
                    <SelectItem value="박지민">박지민</SelectItem>
                    <SelectItem value="최유진">최유진</SelectItem>
                    <SelectItem value="정도윤">정도윤</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleAssign}
                  disabled={!selectedAttorney || assignMutation.isPending}
                  data-testid="button-assign-case"
                >
                  {assignMutation.isPending ? "요청 중..." : "배정 요청"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
