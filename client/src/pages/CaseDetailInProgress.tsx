import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, FileText, Upload, FileCheck } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import type { Case, CourtDate, Complaint, ClosureReport, CaseDocument } from "@shared/schema";
import { ComplaintDialog } from "@/components/ComplaintDialog";
import { DocumentUploadDialog } from "@/components/DocumentUploadDialog";
import { ClosureReportDialog } from "@/components/ClosureReportDialog";

export default function CaseDetailInProgress() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const [complaintDialogOpen, setComplaintDialogOpen] = useState(false);
  const [documentDialogOpen, setDocumentDialogOpen] = useState(false);
  const [closureReportDialogOpen, setClosureReportDialogOpen] = useState(false);

  const { data: caseData, isLoading: isLoadingCase, error: caseError } = useQuery<Case>({
    queryKey: ["/api/cases", params?.id],
    queryFn: async () => {
      const response = await fetch(`/api/cases/${params?.id}`);
      if (!response.ok) throw new Error("Failed to fetch case");
      return response.json();
    },
  });

  const { data: courtDates = [], isLoading: isLoadingCourtDates, error: courtDatesError } = useQuery<CourtDate[]>({
    queryKey: ["/api/cases", params?.id, "court-dates"],
    queryFn: async () => {
      const response = await fetch(`/api/cases/${params?.id}/court-dates`);
      if (!response.ok) throw new Error("Failed to fetch court dates");
      return response.json();
    },
  });

  const { data: existingComplaint } = useQuery<Complaint | null>({
    queryKey: ["/api/cases", params?.id, "complaint"],
    queryFn: async () => {
      const response = await fetch(`/api/cases/${params?.id}/complaint`);
      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error("Failed to fetch complaint");
      }
      return response.json();
    },
    enabled: Boolean(params?.id),
  });

  const { data: existingClosureReport } = useQuery<ClosureReport | null>({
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

  const { data: caseDocuments = [], isLoading: isLoadingDocuments } = useQuery<CaseDocument[]>({
    queryKey: ["/api/cases", params?.id, "documents"],
    queryFn: async () => {
      const response = await fetch(`/api/case-documents?caseId=${params?.id}`);
      if (!response.ok) {
        if (response.status === 404) return [];
        throw new Error("Failed to fetch documents");
      }
      return response.json();
    },
    enabled: Boolean(params?.id),
  });

  if (isLoadingCase) {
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

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/cases/in-progress")}
          data-testid="button-back"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold" data-testid="text-page-title">사건 상세 정보</h1>
          <p className="text-muted-foreground">진행중인 사건</p>
        </div>
        <Badge variant="default" data-testid="badge-status">{caseData.status}</Badge>
      </div>

      <div className="space-y-6">
        {/* 액션 버튼 */}
        <Card>
          <CardHeader>
            <CardTitle>사건 관리</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-4">
            <Button
              variant="default"
              className="flex-1"
              onClick={() => setComplaintDialogOpen(true)}
              data-testid="button-create-complaint"
            >
              <FileText className="mr-2 h-4 w-4" />
              {existingComplaint ? "소장 수정" : "소장 작성"}
            </Button>
            <Button
              variant="default"
              className="flex-1"
              onClick={() => setDocumentDialogOpen(true)}
              data-testid="button-upload-document"
            >
              <Upload className="mr-2 h-4 w-4" />
              소송문서 업로드
            </Button>
            <Button
              variant="default"
              className="flex-1"
              onClick={() => setClosureReportDialogOpen(true)}
              data-testid="button-create-closure-report"
            >
              <FileCheck className="mr-2 h-4 w-4" />
              {existingClosureReport ? "종결보고서 수정" : "종결보고서 작성"}
            </Button>
          </CardContent>
        </Card>

        {/* 1. 기본 정보 */}
        <Card>
          <CardHeader>
            <CardTitle>기본 정보</CardTitle>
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
            </div>
          </CardContent>
        </Card>

        {/* 2. 사건 개요 */}
        <Card>
          <CardHeader>
            <CardTitle>사건 개요</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-semibold text-muted-foreground mb-2">사건의 배경 및 경위</div>
              <div className="whitespace-pre-wrap" data-testid="text-case-background">
                {caseData.caseBackground || "-"}
              </div>
            </div>
            <Separator />
            <div>
              <div className="text-sm font-semibold text-muted-foreground mb-2">주요 쟁점 및 법적 쟁점 요약</div>
              <div className="whitespace-pre-wrap" data-testid="text-legal-issues">
                {caseData.legalIssues || "-"}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 3. 사건 진행결과 (재판진행일정 포함) */}
        <Card>
          <CardHeader>
            <CardTitle>사건 진행결과</CardTitle>
            <CardDescription>재판 일정 및 진행 상황</CardDescription>
          </CardHeader>
          <CardContent>
            {courtDatesError ? (
              <div className="text-center py-8 text-destructive">
                재판 일정을 불러오는데 실패했습니다.
              </div>
            ) : isLoadingCourtDates ? (
              <div className="text-center py-8 text-muted-foreground">
                재판 일정을 불러오는 중...
              </div>
            ) : courtDates.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                예정된 재판 일정이 없습니다.
              </div>
            ) : (
              <div className="space-y-4">
                {courtDates.map((courtDate) => (
                  <div
                    key={courtDate.id}
                    className="flex items-start gap-4 p-4 border rounded-lg"
                    data-testid={`court-date-${courtDate.id}`}
                  >
                    <div className="flex-1">
                      <div className="font-semibold mb-1" data-testid={`court-type-${courtDate.id}`}>
                        {courtDate.type}
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div data-testid={`court-date-time-${courtDate.id}`}>
                          📅 {format(new Date(courtDate.date), "PPP (eee) HH:mm", { locale: ko })}
                        </div>
                        <div data-testid={`court-location-${courtDate.id}`}>
                          📍 {courtDate.location}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 4. 작성된 소장 */}
        {existingComplaint && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>소장</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setComplaintDialogOpen(true)}
                  data-testid="button-edit-complaint"
                >
                  수정
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="text-sm font-semibold text-muted-foreground mb-2">원고 (청구인)</div>
                  <div className="space-y-1">
                    <div><strong>성명:</strong> {existingComplaint.plaintiffName}</div>
                    <div><strong>주민등록번호:</strong> {existingComplaint.plaintiffIdNumber}</div>
                    <div><strong>주소:</strong> {existingComplaint.plaintiffAddress}</div>
                    <div><strong>전화:</strong> {existingComplaint.plaintiffPhone}</div>
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-muted-foreground mb-2">피고 (상대방)</div>
                  <div className="space-y-1">
                    <div><strong>성명:</strong> {existingComplaint.defendantName}</div>
                    <div><strong>주민등록번호:</strong> {existingComplaint.defendantIdNumber}</div>
                    <div><strong>주소:</strong> {existingComplaint.defendantAddress}</div>
                    <div><strong>전화:</strong> {existingComplaint.defendantPhone}</div>
                    {existingComplaint.defendantDeliveryAddress && (
                      <div><strong>송달장소:</strong> {existingComplaint.defendantDeliveryAddress}</div>
                    )}
                  </div>
                </div>
              </div>
              <Separator />
              <div>
                <div className="text-sm font-semibold text-muted-foreground mb-2">청구 취지</div>
                <div className="whitespace-pre-wrap bg-muted/50 p-4 rounded-md">
                  {existingComplaint.claimDetails}
                </div>
              </div>
              <Separator />
              <div>
                <div className="text-sm font-semibold text-muted-foreground mb-2">청구 금액</div>
                <div className="font-medium text-lg">{existingComplaint.claimAmount}</div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 5. 업로드된 소송문서 */}
        {caseDocuments.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>소송문서</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDocumentDialogOpen(true)}
                  data-testid="button-manage-documents"
                >
                  관리
                </Button>
              </div>
              <CardDescription>업로드된 소송 관련 문서 목록</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingDocuments ? (
                <div className="text-center py-8 text-muted-foreground">
                  문서를 불러오는 중...
                </div>
              ) : (
                <div className="space-y-3">
                  {caseDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                      data-testid={`document-${doc.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <div className="font-medium" data-testid={`document-name-${doc.id}`}>
                            {doc.fileName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {doc.documentType} • {doc.fileSize ? `${(doc.fileSize / 1024).toFixed(1)} KB` : '-'}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(doc.fileUrl, '_blank')}
                        data-testid={`button-view-document-${doc.id}`}
                      >
                        보기
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* 소장 작성 다이얼로그 */}
      {params?.id && (
        <ComplaintDialog
          open={complaintDialogOpen}
          onOpenChange={setComplaintDialogOpen}
          caseId={params.id}
          existingComplaint={existingComplaint || undefined}
        />
      )}

      {/* 소송문서 업로드 다이얼로그 */}
      {params?.id && (
        <DocumentUploadDialog
          open={documentDialogOpen}
          onOpenChange={setDocumentDialogOpen}
          caseId={params.id}
        />
      )}

      {/* 종결보고서 작성 다이얼로그 */}
      {params?.id && (
        <ClosureReportDialog
          open={closureReportDialogOpen}
          onOpenChange={setClosureReportDialogOpen}
          caseId={params.id}
          existingReport={existingClosureReport || undefined}
        />
      )}
    </div>
  );
}
