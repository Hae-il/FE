import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText } from "lucide-react";
import { format } from "date-fns";
import type { Settlement } from "@shared/schema";

interface DocumentData {
  settlementAmount: string;
  feeAmount: string;
  expenseAmount: string;
  vatIncluded: boolean;
  vatAmount: string;
  finalAmount: string;
  settlementDate: string;
  paymentDate: string;
  notes: string;
}

export default function SettlementDocumentView() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();

  const { data: settlement, isLoading: settlementLoading } = useQuery<Settlement>({
    queryKey: ["/api/settlements", id],
  });

  const { data: documentResponse, isLoading: documentLoading } = useQuery<{
    documentData: string;
    hasDocument: number;
    paymentDeadline: string | null;
  }>({
    queryKey: ["/api/settlements", id, "document"],
    enabled: !!id,
  });

  const handleGeneratePDF = () => {
    window.print();
  };

  if (settlementLoading || documentLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">로딩 중...</div>
      </div>
    );
  }

  if (!settlement || !documentResponse) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">정산서 정보를 찾을 수 없습니다.</div>
      </div>
    );
  }

  const documentData: DocumentData = JSON.parse(documentResponse.documentData);

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/settlements")}
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">정산서</h1>
              <p className="text-sm text-muted-foreground mt-1">
                사건번호: {settlement.caseNumber}
              </p>
            </div>
          </div>
          <Button onClick={handleGeneratePDF} data-testid="button-generate-pdf">
            <FileText className="w-4 h-4 mr-2" />
            PDF 생성
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-center text-xl">정산서</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="border-b pb-4">
              <h3 className="font-semibold mb-3">당사자 정보</h3>
              <div className="grid gap-2">
                <div className="flex">
                  <span className="w-32 text-muted-foreground">의뢰인:</span>
                  <span className="font-medium" data-testid="text-client-name">{settlement.clientName}</span>
                </div>
                {settlement.clientPhone && (
                  <div className="flex">
                    <span className="w-32 text-muted-foreground">연락처:</span>
                    <span data-testid="text-client-phone">{settlement.clientPhone}</span>
                  </div>
                )}
                {settlement.clientAddress && (
                  <div className="flex">
                    <span className="w-32 text-muted-foreground">주소:</span>
                    <span data-testid="text-client-address">{settlement.clientAddress}</span>
                  </div>
                )}
                <div className="flex">
                  <span className="w-32 text-muted-foreground">담당 변호사:</span>
                  <span className="font-medium" data-testid="text-attorney">{settlement.assignedAttorney}</span>
                </div>
              </div>
            </div>

            <div className="border-b pb-4">
              <h3 className="font-semibold mb-3">사건 정보</h3>
              <div className="grid gap-2">
                <div className="flex">
                  <span className="w-32 text-muted-foreground">사건번호:</span>
                  <span data-testid="text-case-number">{settlement.caseNumber}</span>
                </div>
                {settlement.caseType && (
                  <div className="flex">
                    <span className="w-32 text-muted-foreground">사건 유형:</span>
                    <span data-testid="text-case-type">{settlement.caseType}</span>
                  </div>
                )}
                {documentData.settlementDate && (
                  <div className="flex">
                    <span className="w-32 text-muted-foreground">합의 일자:</span>
                    <span data-testid="text-settlement-date">
                      {format(new Date(documentData.settlementDate), "yyyy년 MM월 dd일")}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="border-b pb-4">
              <h3 className="font-semibold mb-3">정산 내역</h3>
              <div className="grid gap-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">합의금 총액:</span>
                  <span className="font-medium" data-testid="text-settlement-amount">
                    {parseInt(documentData.settlementAmount).toLocaleString()}원
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">변호사 보수:</span>
                  <span className="font-medium" data-testid="text-fee-amount">
                    -{parseInt(documentData.feeAmount).toLocaleString()}원
                  </span>
                </div>
                {documentData.vatIncluded && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">VAT (10%):</span>
                    <span className="font-medium" data-testid="text-vat-amount">
                      -{parseInt(documentData.vatAmount).toLocaleString()}원
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">실비:</span>
                  <span className="font-medium" data-testid="text-expense-amount">
                    -{parseInt(documentData.expenseAmount).toLocaleString()}원
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-border">
                  <span className="font-semibold">의뢰인 수령액:</span>
                  <span className="font-bold text-lg text-primary" data-testid="text-final-amount">
                    {parseInt(documentData.finalAmount).toLocaleString()}원
                  </span>
                </div>
              </div>
            </div>

            {documentData.notes && (
              <div className="border-b pb-4">
                <h3 className="font-semibold mb-3">비고</h3>
                <div className="whitespace-pre-wrap" data-testid="text-notes">
                  {documentData.notes}
                </div>
              </div>
            )}

            <div>
              <h3 className="font-semibold mb-3">지급 정보</h3>
              <div className="grid gap-2">
                {documentResponse.paymentDeadline && (
                  <div className="flex">
                    <span className="w-32 text-muted-foreground">지급 기한:</span>
                    <span className="font-medium" data-testid="text-payment-deadline">
                      {format(new Date(documentResponse.paymentDeadline), "yyyy년 MM월 dd일 HH:mm")}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 pt-6 border-t text-center text-sm text-muted-foreground">
              <p>위 금액으로 정산합니다.</p>
              <p className="mt-4">
                {format(new Date(), "yyyy년 MM월 dd일")}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
