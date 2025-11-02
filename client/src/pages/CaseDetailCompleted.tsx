import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import type { Case, ClosureReport } from "@shared/schema";

export default function CaseDetailCompleted() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();

  const { data: caseData, isLoading: isLoadingCase, error: caseError } = useQuery<Case>({
    queryKey: ["/api/cases", params?.id],
    queryFn: async () => {
      const response = await fetch(`/api/cases/${params?.id}`);
      if (!response.ok) throw new Error("Failed to fetch case");
      return response.json();
    },
  });

  const { data: closureReport, isLoading: isLoadingReport, error: reportError } = useQuery<ClosureReport | null>({
    queryKey: ["/api/cases", params?.id, "closure-report"],
    queryFn: async () => {
      const response = await fetch(`/api/cases/${params?.id}/closure-report`);
      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error("Failed to fetch closure report");
      }
      return response.json();
    },
    enabled: Boolean(params?.id),
  });

  if (isLoadingCase || isLoadingReport) {
    return (
      <div className="flex items-center justify-center min-h-screen" data-testid="loading-case-detail">
        <div className="text-lg">로딩 중...</div>
      </div>
    );
  }

  if (caseError) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-destructive">사건 정보를 불러오는데 실패했습니다.</div>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">사건을 찾을 수 없습니다.</div>
      </div>
    );
  }

  if (reportError || !closureReport) {
    return (
      <div className="container mx-auto p-6 max-w-6xl">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/cases/completed")}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold" data-testid="text-page-title">종결보고서를 찾을 수 없습니다</h1>
            <p className="text-muted-foreground">이 사건의 종결보고서가 아직 작성되지 않았습니다.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/cases/completed")}
          data-testid="button-back"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold" data-testid="text-page-title">종결보고서</h1>
          <p className="text-muted-foreground">완료된 사건</p>
        </div>
        <Badge variant="default" data-testid="badge-status">{caseData.status}</Badge>
      </div>

      <div className="space-y-6">
        {/* Section 1: 기본 정보 */}
        <Card>
          <CardHeader>
            <CardTitle>1. 기본 정보</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="text-sm text-muted-foreground mb-1">사건번호</div>
                <div className="font-medium" data-testid="text-case-number">{caseData.caseNumber}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">사건명</div>
                <div className="font-medium" data-testid="text-case-name">{caseData.caseName}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">사건유형</div>
                <div className="font-medium" data-testid="text-case-type">{caseData.caseType}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">담당변호사</div>
                <div className="font-medium" data-testid="text-assigned-attorney">
                  {caseData.assignedAttorney || "-"}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">의뢰인</div>
                <div className="font-medium" data-testid="text-client-name">{caseData.clientName}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">상대방정보</div>
                <div className="font-medium" data-testid="text-opponent-info">
                  {caseData.opponentInfo || "-"}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">수임일자</div>
                <div className="font-medium" data-testid="text-engagement-date">
                  {caseData.engagementDate 
                    ? format(new Date(caseData.engagementDate), "PPP", { locale: ko })
                    : "-"}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">종결일자</div>
                <div className="font-medium" data-testid="text-closure-date">
                  {closureReport.updatedAt 
                    ? format(new Date(closureReport.updatedAt), "PPP", { locale: ko })
                    : "-"}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: 사건 개요 */}
        <Card>
          <CardHeader>
            <CardTitle>2. 사건 개요</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-semibold text-muted-foreground mb-2">사건의 배경 및 경위</div>
              <div className="whitespace-pre-wrap bg-muted/50 p-4 rounded-md" data-testid="text-case-background">
                {closureReport.caseBackground || "-"}
              </div>
            </div>
            <Separator />
            <div>
              <div className="text-sm font-semibold text-muted-foreground mb-2">주요 쟁점 및 법적 쟁점 요약</div>
              <div className="whitespace-pre-wrap bg-muted/50 p-4 rounded-md" data-testid="text-legal-issues-summary">
                {closureReport.legalIssuesSummary || "-"}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 3: 사건 진행결과 */}
        <Card>
          <CardHeader>
            <CardTitle>3. 사건 진행결과</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap bg-muted/50 p-4 rounded-md" data-testid="text-progress-result">
              {closureReport.progressResult || "-"}
            </div>
          </CardContent>
        </Card>

        {/* Section 4: 판결요지/결과요약 */}
        <Card>
          <CardHeader>
            <CardTitle>4. 판결요지 및 결과요약</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-semibold text-muted-foreground mb-2">판결 결과</div>
              <div className="bg-muted/50 p-4 rounded-md" data-testid="text-judgment-summary">
                {closureReport.judgmentSummary || "-"}
              </div>
            </div>
            <Separator />
            <div>
              <div className="text-sm font-semibold text-muted-foreground mb-2">주요 판시사항 요약</div>
              <div className="whitespace-pre-wrap bg-muted/50 p-4 rounded-md" data-testid="text-judgment-key-points">
                {closureReport.judgmentKeyPoints || "-"}
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm font-semibold text-muted-foreground mb-2">인정액</div>
                <div className="bg-muted/50 p-4 rounded-md" data-testid="text-awarded-amount">
                  {closureReport.awardedAmount 
                    ? `${closureReport.awardedAmount.toLocaleString()}원`
                    : "-"}
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-muted-foreground mb-2">판결문 첨부</div>
                <div className="bg-muted/50 p-4 rounded-md" data-testid="text-judgment-attachment">
                  {closureReport.judgmentAttachment || "-"}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 5: 의뢰인 통보 및 사후조치 */}
        <Card>
          <CardHeader>
            <CardTitle>5. 의뢰인 통보 및 사후조치</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-semibold text-muted-foreground mb-2">의뢰인 통보내용</div>
              <div className="whitespace-pre-wrap bg-muted/50 p-4 rounded-md" data-testid="text-client-communication">
                {closureReport.clientCommunication || "-"}
              </div>
            </div>
            <Separator />
            <div>
              <div className="text-sm font-semibold text-muted-foreground mb-2">사후조치사항</div>
              <div className="whitespace-pre-wrap bg-muted/50 p-4 rounded-md" data-testid="text-follow-up-actions">
                {closureReport.followUpActions || "-"}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 6: 비용정산 */}
        <Card>
          <CardHeader>
            <CardTitle>6. 비용정산</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-semibold text-muted-foreground mb-2">비용정산 내역</div>
              <div className="whitespace-pre-wrap bg-muted/50 p-4 rounded-md" data-testid="text-financial-settlement">
                {closureReport.financialSettlement || "-"}
              </div>
            </div>
            <Separator />
            <div>
              <div className="text-sm font-semibold text-muted-foreground mb-2">총 비용</div>
              <div className="bg-muted/50 p-4 rounded-md font-semibold text-lg" data-testid="text-total-cost">
                {closureReport.totalCost 
                  ? `${closureReport.totalCost.toLocaleString()}원`
                  : "-"}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 7: 처리평가 (내부평가) */}
        <Card>
          <CardHeader>
            <CardTitle>7. 처리평가 (내부용)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap bg-muted/50 p-4 rounded-md" data-testid="text-internal-evaluation">
              {closureReport.internalEvaluation || "-"}
            </div>
          </CardContent>
        </Card>

        {/* Section 8: 첨부서류 */}
        <Card>
          <CardHeader>
            <CardTitle>8. 첨부서류</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap bg-muted/50 p-4 rounded-md" data-testid="text-attachments-list">
              {closureReport.attachmentsList || "-"}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
