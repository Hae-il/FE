import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { ArrowLeft, FileText, Upload, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { Case } from "@shared/schema";

export default function CaseDetailInProgress() {
  const params = useParams<{ id: string }>();
  const caseId = params.id;

  const { data: caseData, isLoading } = useQuery<Case>({
    queryKey: ["/api/cases", caseId],
    enabled: !!caseId,
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-muted-foreground">로딩 중...</div>
        </div>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <div className="text-muted-foreground">사건을 찾을 수 없습니다.</div>
          <Link href="/cases">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              목록으로
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/cases">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-case-name">
              {caseData.caseName}
            </h1>
            <p className="text-sm text-muted-foreground">
              사건번호: {caseData.caseNumber}
            </p>
          </div>
        </div>
        <Badge variant="default" data-testid="badge-status">
          {caseData.status}
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Button
          variant="outline"
          className="h-auto flex-col items-start p-6 gap-3"
          data-testid="button-write-complaint"
        >
          <div className="flex items-center gap-2 text-primary">
            <FileText className="h-5 w-5" />
            <span className="font-semibold">소장 작성</span>
          </div>
          <p className="text-sm text-muted-foreground text-left">
            {caseData.complaintData
              ? "소장이 작성되었습니다"
              : "소장을 작성하여 제출하세요"}
          </p>
          {caseData.complaintCreatedAt && (
            <p className="text-xs text-muted-foreground">
              작성일: {format(new Date(caseData.complaintCreatedAt), "PPP", { locale: ko })}
            </p>
          )}
        </Button>

        <Button
          variant="outline"
          className="h-auto flex-col items-start p-6 gap-3"
          data-testid="button-upload-documents"
        >
          <div className="flex items-center gap-2 text-primary">
            <Upload className="h-5 w-5" />
            <span className="font-semibold">소송 문서 업로드</span>
          </div>
          <p className="text-sm text-muted-foreground text-left">
            소송 관련 문서를 업로드하세요
          </p>
        </Button>

        <Button
          variant="outline"
          className="h-auto flex-col items-start p-6 gap-3"
          data-testid="button-closure-report"
        >
          <div className="flex items-center gap-2 text-primary">
            <CheckCircle2 className="h-5 w-5" />
            <span className="font-semibold">종결 보고서</span>
          </div>
          <p className="text-sm text-muted-foreground text-left">
            {caseData.closureReportData
              ? "종결 보고서가 작성되었습니다"
              : "사건 종결 보고서를 작성하세요"}
          </p>
          {caseData.closureReportCreatedAt && (
            <p className="text-xs text-muted-foreground">
              작성일: {format(new Date(caseData.closureReportCreatedAt), "PPP", { locale: ko })}
            </p>
          )}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card data-testid="card-basic-info">
          <CardHeader>
            <CardTitle>기본 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">의뢰인</p>
                <p className="text-base" data-testid="text-client-name">
                  {caseData.clientName}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">사건 유형</p>
                <p className="text-base">{caseData.caseType}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">담당 변호사</p>
                <p className="text-base" data-testid="text-attorney">
                  {caseData.assignedAttorney || "-"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">계약일</p>
                <p className="text-base">
                  {caseData.engagementDate
                    ? format(new Date(caseData.engagementDate), "PPP", { locale: ko })
                    : "-"}
                </p>
              </div>
            </div>

            {caseData.opponentInfo && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">상대방 정보</p>
                  <p className="text-sm">{caseData.opponentInfo}</p>
                </div>
              </>
            )}

            {caseData.nextAction && (
              <>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">다음 조치</p>
                    <p className="text-base">{caseData.nextAction}</p>
                  </div>
                  {caseData.nextActionDate && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">조치 예정일</p>
                      <p className="text-base">
                        {format(new Date(caseData.nextActionDate), "PPP", { locale: ko })}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-case-overview">
          <CardHeader>
            <CardTitle>사건 개요</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {caseData.consultationContent && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">상담 내용</p>
                <p className="text-sm whitespace-pre-wrap">{caseData.consultationContent}</p>
              </div>
            )}

            {caseData.caseBackground && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">사건 배경</p>
                  <p className="text-sm whitespace-pre-wrap">{caseData.caseBackground}</p>
                </div>
              </>
            )}

            {caseData.legalIssues && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">법률 쟁점</p>
                  <p className="text-sm whitespace-pre-wrap">{caseData.legalIssues}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {caseData.progressResults && (
        <Card data-testid="card-progress-results">
          <CardHeader>
            <CardTitle>진행 결과</CardTitle>
            <CardDescription>사건 진행 과정과 주요 결과</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{caseData.progressResults}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
