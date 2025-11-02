import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertComplaintSchema, type InsertComplaint, type Complaint } from "@shared/schema";

const complaintFormSchema = insertComplaintSchema.omit({ caseId: true });

type ComplaintFormData = z.infer<typeof complaintFormSchema>;

interface ComplaintDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseId: string;
  existingComplaint?: Complaint;
}

export function ComplaintDialog({
  open,
  onOpenChange,
  caseId,
  existingComplaint,
}: ComplaintDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ComplaintFormData>({
    resolver: zodResolver(complaintFormSchema),
    defaultValues: {
      plaintiffName: "",
      plaintiffIdNumber: "",
      plaintiffAddress: "",
      plaintiffPhone: "",
      defendantName: "",
      defendantIdNumber: "",
      defendantAddress: "",
      defendantPhone: "",
      defendantDeliveryAddress: "",
      claimAmount: "",
      claimDetails: "",
      incidentDetails: "",
      damageDetails: "",
      damageCalculation: "",
      liabilityBasis: "",
      evidenceList: "",
      attachmentsList: "",
    },
  });

  // Reset form when dialog opens or existingComplaint changes
  useEffect(() => {
    if (open) {
      if (existingComplaint) {
        form.reset(existingComplaint);
      } else {
        form.reset({
          plaintiffName: "",
          plaintiffIdNumber: "",
          plaintiffAddress: "",
          plaintiffPhone: "",
          defendantName: "",
          defendantIdNumber: "",
          defendantAddress: "",
          defendantPhone: "",
          defendantDeliveryAddress: "",
          claimAmount: "",
          claimDetails: "",
          incidentDetails: "",
          damageDetails: "",
          damageCalculation: "",
          liabilityBasis: "",
          evidenceList: "",
          attachmentsList: "",
        });
      }
    }
  }, [open, existingComplaint, form]);

  // 임시 저장 (다이얼로그 열린 상태 유지)
  const saveComplaint = useMutation({
    mutationFn: async (data: ComplaintFormData) => {
      if (existingComplaint) {
        return await apiRequest("PATCH", `/api/complaints/${existingComplaint.id}`, data);
      } else {
        return await apiRequest("POST", "/api/complaints", { ...data, caseId });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases", caseId, "complaint"] });
      toast({
        title: "임시 저장 완료",
        description: "소장이 임시 저장되었습니다.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "오류",
        description: error.message || "소장 저장 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  // 작성 완료 (다이얼로그 닫음)
  const completeComplaint = useMutation({
    mutationFn: async (data: ComplaintFormData) => {
      if (existingComplaint) {
        return await apiRequest("PATCH", `/api/complaints/${existingComplaint.id}`, data);
      } else {
        return await apiRequest("POST", "/api/complaints", { ...data, caseId });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases", caseId, "complaint"] });
      toast({
        title: existingComplaint ? "소장 수정 완료" : "소장 작성 완료",
        description: existingComplaint ? "소장이 성공적으로 수정되었습니다." : "소장이 성공적으로 작성되었습니다.",
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "오류",
        description: error.message || "소장 저장 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const handleSaveDraft = async () => {
    setIsSubmitting(true);
    try {
      const values = form.getValues();
      await saveComplaint.mutateAsync(values);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmit = async (data: ComplaintFormData) => {
    setIsSubmitting(true);
    try {
      await completeComplaint.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {existingComplaint ? "소장 수정" : "소장 작성"}
          </DialogTitle>
          <DialogDescription>
            사건에 대한 소장을 작성합니다. 모든 항목을 정확히 입력해주세요.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* 1. 원고 정보 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">1. 원고 정보</h3>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="plaintiffName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>성명 *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="원고 성명" data-testid="input-plaintiff-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="plaintiffIdNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>주민등록번호</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} placeholder="000000-0000000" data-testid="input-plaintiff-id" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="plaintiffAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>주소</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} placeholder="원고 주소" data-testid="input-plaintiff-address" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="plaintiffPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>연락처</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} placeholder="010-0000-0000" data-testid="input-plaintiff-phone" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            {/* 2. 피고 정보 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">2. 피고 정보</h3>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="defendantName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>성명 *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="피고 성명" data-testid="input-defendant-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="defendantIdNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>주민등록번호</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} placeholder="000000-0000000" data-testid="input-defendant-id" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="defendantAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>주소</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} placeholder="피고 주소" data-testid="input-defendant-address" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="defendantPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>연락처</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} placeholder="010-0000-0000" data-testid="input-defendant-phone" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="defendantDeliveryAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>송달장소</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} placeholder="송달받을 주소" data-testid="input-defendant-delivery" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            {/* 3. 청구 취지 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">3. 청구 취지</h3>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="claimAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>청구금액 *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="예: 50,000,000원" data-testid="input-claim-amount" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="claimDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>청구 내용 *</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="원고가 이 소송을 통해 얻고자 하는 것을 명확히 기재하세요."
                        rows={4}
                        data-testid="input-claim-details"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            {/* 4. 청구 원인 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">4. 청구 원인</h3>
              
              <FormField
                control={form.control}
                name="incidentDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>가. 사고 경위 *</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="사고 발생 일시, 장소, 경위 등을 상세히 기재하세요."
                        rows={5}
                        data-testid="input-incident-details"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="damageDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>나. 손해 항목 *</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="발생한 손해의 종류와 내역을 기재하세요 (치료비, 위자료, 일실수입 등)."
                        rows={5}
                        data-testid="input-damage-details"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="damageCalculation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>다. 손해액 산정 *</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="각 손해 항목의 구체적인 금액과 산정 근거를 기재하세요."
                        rows={5}
                        data-testid="input-damage-calculation"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="liabilityBasis"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>라. 책임 인정 근거 *</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="피고의 법적 책임 및 과실 비율을 기재하세요."
                        rows={4}
                        data-testid="input-liability-basis"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            {/* 5. 입증 방법 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">5. 입증 방법</h3>
              <FormField
                control={form.control}
                name="evidenceList"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>입증 방법</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        value={field.value || ""}
                        placeholder="증거 목록 및 입증 방법을 기재하세요 (진단서, 사고 사진, 목격자 진술 등)."
                        rows={5}
                        data-testid="input-evidence-list"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            {/* 6. 첨부 서류 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">6. 첨부 서류</h3>
              <FormField
                control={form.control}
                name="attachmentsList"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>첨부 서류 목록</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        value={field.value || ""}
                        placeholder="제출하는 첨부 서류 목록을 기재하세요."
                        rows={4}
                        data-testid="input-attachments-list"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                data-testid="button-cancel"
              >
                취소
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleSaveDraft}
                disabled={isSubmitting}
                data-testid="button-save-draft"
              >
                {isSubmitting ? "저장 중..." : "임시 저장"}
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                data-testid="button-submit-complaint"
              >
                {isSubmitting ? "저장 중..." : existingComplaint ? "수정 완료" : "작성 완료"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
