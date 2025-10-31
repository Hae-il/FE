import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { ArrowLeft } from "lucide-react";
import type { Settlement } from "@shared/schema";

interface DocumentFormData {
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

export default function SettlementDocumentCreate() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: settlement, isLoading } = useQuery<Settlement>({
    queryKey: ["/api/settlements", id],
  });

  const form = useForm<DocumentFormData>({
    defaultValues: {
      settlementAmount: "",
      feeAmount: "",
      expenseAmount: "",
      vatIncluded: true,
      vatAmount: "",
      finalAmount: "",
      settlementDate: "",
      paymentDate: "",
      notes: "",
    },
  });

  const settlementAmount = parseFloat(form.watch("settlementAmount") || "0");
  const feeAmount = parseFloat(form.watch("feeAmount") || "0");
  const expenseAmount = parseFloat(form.watch("expenseAmount") || "0");
  const vatIncluded = form.watch("vatIncluded");

  const calculatedVAT = vatIncluded ? feeAmount * 0.1 : 0;
  const calculatedFinal = settlementAmount - feeAmount - expenseAmount - calculatedVAT;

  const createDocumentMutation = useMutation({
    mutationFn: async (data: DocumentFormData) => {
      const documentData = JSON.stringify({
        ...data,
        vatAmount: calculatedVAT.toString(),
        finalAmount: calculatedFinal.toString(),
      });
      const response = await fetch(`/api/settlements/${id}/document`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          documentData,
          paymentDeadline: data.paymentDate ? new Date(data.paymentDate).toISOString() : undefined,
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to create document");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settlements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/settlements", id] });
      toast({
        title: "정산서 작성 완료",
        description: "정산서가 성공적으로 작성되었습니다.",
      });
      setLocation("/settlements");
    },
    onError: () => {
      toast({
        title: "오류",
        description: "정산서 작성 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: DocumentFormData) => {
    createDocumentMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">로딩 중...</div>
      </div>
    );
  }

  if (!settlement) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">정산 정보를 찾을 수 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/settlements")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">정산서 작성</h1>
            <p className="text-sm text-muted-foreground mt-1">
              사건번호: {settlement.caseNumber}
            </p>
          </div>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>기본 정보</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">의뢰인</Label>
                  <div className="mt-1 font-medium">{settlement.clientName}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground">담당 변호사</Label>
                  <div className="mt-1 font-medium">{settlement.assignedAttorney}</div>
                </div>
              </div>
              {settlement.caseType && (
                <div>
                  <Label className="text-muted-foreground">사건 유형</Label>
                  <div className="mt-1 font-medium">{settlement.caseType}</div>
                </div>
              )}
            </CardContent>
          </Card>

          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Card>
              <CardHeader>
                <CardTitle>정산 정보</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                <div>
                  <Label htmlFor="settlementAmount">합의금 총액</Label>
                  <Input
                    id="settlementAmount"
                    type="number"
                    placeholder="예: 50000000"
                    {...form.register("settlementAmount")}
                    data-testid="input-settlement-amount"
                  />
                </div>

                <div>
                  <Label htmlFor="feeAmount">변호사 보수</Label>
                  <Input
                    id="feeAmount"
                    type="number"
                    placeholder="예: 10000000"
                    {...form.register("feeAmount")}
                    data-testid="input-fee-amount"
                  />
                </div>

                <div>
                  <Label htmlFor="expenseAmount">실비</Label>
                  <Input
                    id="expenseAmount"
                    type="number"
                    placeholder="예: 500000"
                    {...form.register("expenseAmount")}
                    data-testid="input-expense-amount"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="vatIncluded"
                    {...form.register("vatIncluded")}
                    className="w-4 h-4"
                    data-testid="checkbox-vat"
                  />
                  <Label htmlFor="vatIncluded" className="font-normal cursor-pointer">
                    VAT 10% 포함
                  </Label>
                </div>

                <div className="p-4 bg-muted rounded-md">
                  <div className="grid gap-2 text-sm">
                    <div className="flex justify-between">
                      <span>합의금 총액:</span>
                      <span className="font-medium" data-testid="text-calc-settlement">
                        {settlementAmount.toLocaleString()}원
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>변호사 보수:</span>
                      <span className="font-medium" data-testid="text-calc-fee">
                        {feeAmount.toLocaleString()}원
                      </span>
                    </div>
                    {vatIncluded && (
                      <div className="flex justify-between">
                        <span>VAT (10%):</span>
                        <span className="font-medium" data-testid="text-calc-vat">
                          {calculatedVAT.toLocaleString()}원
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>실비:</span>
                      <span className="font-medium" data-testid="text-calc-expense">
                        {expenseAmount.toLocaleString()}원
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-border text-base">
                      <span className="font-semibold">의뢰인 수령액:</span>
                      <span className="font-bold text-primary" data-testid="text-calc-final">
                        {calculatedFinal.toLocaleString()}원
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="settlementDate">합의 일자</Label>
                  <Input
                    id="settlementDate"
                    type="date"
                    {...form.register("settlementDate")}
                    data-testid="input-settlement-date"
                  />
                </div>

                <div>
                  <Label htmlFor="paymentDate">지급 기한</Label>
                  <Input
                    id="paymentDate"
                    type="datetime-local"
                    {...form.register("paymentDate")}
                    data-testid="input-payment-date"
                  />
                </div>

                <div>
                  <Label htmlFor="notes">비고</Label>
                  <Textarea
                    id="notes"
                    placeholder="추가 사항을 입력하세요"
                    {...form.register("notes")}
                    rows={3}
                    data-testid="textarea-notes"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("/settlements")}
                data-testid="button-cancel"
              >
                취소
              </Button>
              <Button
                type="submit"
                disabled={createDocumentMutation.isPending}
                data-testid="button-submit"
              >
                {createDocumentMutation.isPending ? "저장 중..." : "정산서 작성"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
