import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText } from "lucide-react";
import { format } from "date-fns";
import type { Engagement } from "@shared/schema";

interface FeeCondition {
  condition: string;
  amount: string;
}

interface ContractData {
  feeType: "정액" | "정률";
  feeConditions: FeeCondition[];
  targetAmount: string;
  feePercentage: string;
  expenseType: "별도 계산" | "착수금에 포함";
  expenseDetails: string;
  paymentDate: string;
}

export default function EngagementContractView() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();

  const { data: engagement, isLoading: engagementLoading } = useQuery<Engagement>({
    queryKey: ["/api/engagements", id],
  });

  const { data: contractResponse, isLoading: contractLoading } = useQuery<{
    contractData: string;
    hasContract: number;
    paymentDeadline: string | null;
  }>({
    queryKey: ["/api/engagements", id, "contract"],
    enabled: !!id,
  });

  const handleGeneratePDF = () => {
    window.print();
  };

  if (engagementLoading || contractLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">로딩 중...</div>
      </div>
    );
  }

  if (!engagement || !contractResponse) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">계약서 정보를 찾을 수 없습니다.</div>
      </div>
    );
  }

  const contractData: ContractData = JSON.parse(contractResponse.contractData);

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/engagements")}
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">수임계약서</h1>
              <p className="text-sm text-muted-foreground mt-1">
                사건번호: {engagement.caseNumber}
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
            <CardTitle className="text-center text-xl">수임계약서</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="border-b pb-4">
              <h3 className="font-semibold mb-3">당사자 정보</h3>
              <div className="grid gap-2">
                <div className="flex">
                  <span className="w-32 text-muted-foreground">의뢰인:</span>
                  <span className="font-medium" data-testid="text-client-name">{engagement.clientName}</span>
                </div>
                {engagement.clientPhone && (
                  <div className="flex">
                    <span className="w-32 text-muted-foreground">연락처:</span>
                    <span data-testid="text-client-phone">{engagement.clientPhone}</span>
                  </div>
                )}
                {engagement.clientAddress && (
                  <div className="flex">
                    <span className="w-32 text-muted-foreground">주소:</span>
                    <span data-testid="text-client-address">{engagement.clientAddress}</span>
                  </div>
                )}
                <div className="flex">
                  <span className="w-32 text-muted-foreground">담당 변호사:</span>
                  <span className="font-medium" data-testid="text-attorney">{engagement.assignedAttorney}</span>
                </div>
              </div>
            </div>

            <div className="border-b pb-4">
              <h3 className="font-semibold mb-3">사건 정보</h3>
              <div className="grid gap-2">
                <div className="flex">
                  <span className="w-32 text-muted-foreground">사건번호:</span>
                  <span data-testid="text-case-number">{engagement.caseNumber}</span>
                </div>
                {engagement.caseType && (
                  <div className="flex">
                    <span className="w-32 text-muted-foreground">사건 유형:</span>
                    <span data-testid="text-case-type">{engagement.caseType}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="border-b pb-4">
              <h3 className="font-semibold mb-3">보수 정보</h3>
              <div className="grid gap-2">
                <div className="flex">
                  <span className="w-32 text-muted-foreground">보수 유형:</span>
                  <span data-testid="text-fee-type">{contractData.feeType}</span>
                </div>
                {contractData.feeType === "정액" ? (
                  <div>
                    <span className="w-32 text-muted-foreground mb-2 block">보수 조건:</span>
                    <div className="ml-32 grid gap-1">
                      {contractData.feeConditions.map((condition, index) => (
                        <div key={index} className="flex gap-2" data-testid={`text-condition-${index}`}>
                          <span>{condition.condition}:</span>
                          <span className="font-medium">
                            {parseInt(condition.amount).toLocaleString()}원
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex">
                      <span className="w-32 text-muted-foreground">목표 금액:</span>
                      <span className="font-medium" data-testid="text-target-amount">
                        {parseInt(contractData.targetAmount).toLocaleString()}원
                      </span>
                    </div>
                    <div className="flex">
                      <span className="w-32 text-muted-foreground">보수 비율:</span>
                      <span className="font-medium" data-testid="text-fee-percentage">
                        {contractData.feePercentage}%
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="border-b pb-4">
              <h3 className="font-semibold mb-3">실비 정보</h3>
              <div className="grid gap-2">
                <div className="flex">
                  <span className="w-32 text-muted-foreground">실비 처리:</span>
                  <span data-testid="text-expense-type">{contractData.expenseType}</span>
                </div>
                {contractData.expenseDetails && (
                  <div>
                    <span className="w-32 text-muted-foreground mb-2 block">세부 내역:</span>
                    <div className="ml-32 whitespace-pre-wrap" data-testid="text-expense-details">
                      {contractData.expenseDetails}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3">결제 정보</h3>
              <div className="grid gap-2">
                {contractResponse.paymentDeadline && (
                  <div className="flex">
                    <span className="w-32 text-muted-foreground">입금 기한:</span>
                    <span className="font-medium" data-testid="text-payment-deadline">
                      {format(new Date(contractResponse.paymentDeadline), "yyyy년 MM월 dd일 HH:mm")}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 pt-6 border-t text-center text-sm text-muted-foreground">
              <p>위 내용으로 수임계약을 체결합니다.</p>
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
