import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ArrowLeft, Plus, X } from "lucide-react";
import type { Engagement } from "@shared/schema";

interface FeeCondition {
  condition: string;
  amount: string;
}

interface ContractFormData {
  feeType: "정액" | "정률";
  feeConditions: FeeCondition[];
  targetAmount: string;
  feePercentage: string;
  expenseType: "별도 계산" | "착수금에 포함";
  expenseDetails: string;
  paymentDate: string;
}

export default function EngagementContractCreate() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: engagement, isLoading } = useQuery<Engagement>({
    queryKey: ["/api/engagements", id],
  });

  const form = useForm<ContractFormData>({
    defaultValues: {
      feeType: "정액",
      feeConditions: [{ condition: "", amount: "" }],
      targetAmount: "",
      feePercentage: "",
      expenseType: "별도 계산",
      expenseDetails: "",
      paymentDate: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "feeConditions",
  });

  const feeType = form.watch("feeType");

  const createContractMutation = useMutation({
    mutationFn: async (data: ContractFormData) => {
      const contractData = JSON.stringify(data);
      const response = await fetch(`/api/engagements/${id}/contract`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contractData,
          paymentDeadline: data.paymentDate ? new Date(data.paymentDate).toISOString() : undefined,
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to create contract");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/engagements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/engagements", id] });
      toast({
        title: "계약서 작성 완료",
        description: "수임계약서가 성공적으로 작성되었습니다.",
      });
      setLocation("/engagements");
    },
    onError: () => {
      toast({
        title: "오류",
        description: "계약서 작성 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ContractFormData) => {
    createContractMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">로딩 중...</div>
      </div>
    );
  }

  if (!engagement) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">수임 정보를 찾을 수 없습니다.</div>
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
            onClick={() => setLocation("/engagements")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">수임계약서 작성</h1>
            <p className="text-sm text-muted-foreground mt-1">
              사건번호: {engagement.caseNumber}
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
                  <div className="mt-1 font-medium">{engagement.clientName}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground">담당 변호사</Label>
                  <div className="mt-1 font-medium">{engagement.assignedAttorney}</div>
                </div>
              </div>
              {engagement.caseType && (
                <div>
                  <Label className="text-muted-foreground">사건 유형</Label>
                  <div className="mt-1 font-medium">{engagement.caseType}</div>
                </div>
              )}
            </CardContent>
          </Card>

          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Card>
              <CardHeader>
                <CardTitle>보수 정보</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                <div>
                  <Label>보수 유형</Label>
                  <RadioGroup
                    value={form.watch("feeType")}
                    onValueChange={(value) => form.setValue("feeType", value as "정액" | "정률")}
                    className="mt-2"
                    data-testid="radio-fee-type"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="정액" id="fee-fixed" data-testid="radio-fee-fixed" />
                      <Label htmlFor="fee-fixed" className="font-normal cursor-pointer">정액</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="정률" id="fee-percentage" data-testid="radio-fee-percentage" />
                      <Label htmlFor="fee-percentage" className="font-normal cursor-pointer">정률</Label>
                    </div>
                  </RadioGroup>
                </div>

                {feeType === "정액" ? (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label>보수 조건 및 금액</Label>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => append({ condition: "", amount: "" })}
                        data-testid="button-add-condition"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        조건 추가
                      </Button>
                    </div>
                    <div className="grid gap-3">
                      {fields.map((field, index) => (
                        <div key={field.id} className="flex gap-2">
                          <Input
                            placeholder="조건 (예: 착수금)"
                            {...form.register(`feeConditions.${index}.condition`)}
                            data-testid={`input-condition-${index}`}
                          />
                          <Input
                            placeholder="금액 (예: 5000000)"
                            type="number"
                            {...form.register(`feeConditions.${index}.amount`)}
                            data-testid={`input-amount-${index}`}
                          />
                          {fields.length > 1 && (
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={() => remove(index)}
                              data-testid={`button-remove-condition-${index}`}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    <div>
                      <Label htmlFor="targetAmount">목표 금액</Label>
                      <Input
                        id="targetAmount"
                        type="number"
                        placeholder="예: 100000000"
                        {...form.register("targetAmount")}
                        data-testid="input-target-amount"
                      />
                    </div>
                    <div>
                      <Label htmlFor="feePercentage">보수 비율 (%)</Label>
                      <Input
                        id="feePercentage"
                        type="number"
                        step="0.1"
                        placeholder="예: 15"
                        {...form.register("feePercentage")}
                        data-testid="input-fee-percentage"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <Label>실비 처리</Label>
                  <RadioGroup
                    value={form.watch("expenseType")}
                    onValueChange={(value) => form.setValue("expenseType", value as "별도 계산" | "착수금에 포함")}
                    className="mt-2"
                    data-testid="radio-expense-type"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="별도 계산" id="expense-separate" data-testid="radio-expense-separate" />
                      <Label htmlFor="expense-separate" className="font-normal cursor-pointer">별도 계산</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="착수금에 포함" id="expense-included" data-testid="radio-expense-included" />
                      <Label htmlFor="expense-included" className="font-normal cursor-pointer">착수금에 포함</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div>
                  <Label htmlFor="expenseDetails">실비 세부 내역</Label>
                  <Textarea
                    id="expenseDetails"
                    placeholder="실비 처리에 대한 세부 내역을 입력하세요"
                    {...form.register("expenseDetails")}
                    rows={3}
                    data-testid="textarea-expense-details"
                  />
                </div>

                <div>
                  <Label htmlFor="paymentDate">입금 기한</Label>
                  <Input
                    id="paymentDate"
                    type="datetime-local"
                    {...form.register("paymentDate")}
                    data-testid="input-payment-date"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("/engagements")}
                data-testid="button-cancel"
              >
                취소
              </Button>
              <Button
                type="submit"
                disabled={createContractMutation.isPending}
                data-testid="button-submit"
              >
                {createContractMutation.isPending ? "저장 중..." : "계약서 작성"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
