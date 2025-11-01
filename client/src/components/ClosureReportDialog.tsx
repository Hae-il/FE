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
import { insertClosureReportSchema, type InsertClosureReport, type ClosureReport } from "@shared/schema";

const closureReportFormSchema = insertClosureReportSchema.omit({ caseId: true });

type ClosureReportFormData = z.infer<typeof closureReportFormSchema>;

interface ClosureReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseId: string;
  existingReport?: ClosureReport;
}

export function ClosureReportDialog({
  open,
  onOpenChange,
  caseId,
  existingReport,
}: ClosureReportDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ClosureReportFormData>({
    resolver: zodResolver(closureReportFormSchema),
    defaultValues: {
      caseSummary: "",
      progressHistory: "",
      outcome: "",
      totalCost: undefined,
      nextActions: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (existingReport) {
        form.reset({
          caseSummary: existingReport.caseSummary,
          progressHistory: existingReport.progressHistory,
          outcome: existingReport.outcome,
          totalCost: existingReport.totalCost ?? undefined,
          nextActions: existingReport.nextActions ?? "",
        });
      } else {
        form.reset({
          caseSummary: "",
          progressHistory: "",
          outcome: "",
          totalCost: undefined,
          nextActions: "",
        });
      }
    }
  }, [open, existingReport, form]);

  const createOrUpdateReport = useMutation({
    mutationFn: async (data: InsertClosureReport) => {
      return await apiRequest(`/api/cases/${caseId}/closure-report`, "POST", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases", caseId, "closure-report"] });
      toast({
        title: existingReport ? "종결보고서 수정 완료" : "종결보고서 작성 완료",
        description: "종결보고서가 성공적으로 저장되었습니다.",
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "오류",
        description: error.message || "종결보고서 저장 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: ClosureReportFormData) => {
    setIsSubmitting(true);
    try {
      await createOrUpdateReport.mutateAsync({
        caseId,
        caseSummary: data.caseSummary,
        progressHistory: data.progressHistory,
        outcome: data.outcome,
        totalCost: data.totalCost ?? null,
        nextActions: data.nextActions ?? null,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {existingReport ? "종결보고서 수정" : "종결보고서 작성"}
          </DialogTitle>
          <DialogDescription>
            사건의 종결보고서를 작성합니다. 모든 항목을 정확히 입력해주세요.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="caseSummary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>사건 요약 *</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="사건의 개요와 핵심 내용을 요약하세요."
                      rows={4}
                      data-testid="input-case-summary"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <FormField
              control={form.control}
              name="progressHistory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>진행 경과 *</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="사건의 진행 과정을 시간순으로 기재하세요."
                      rows={6}
                      data-testid="input-progress-history"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <FormField
              control={form.control}
              name="outcome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>판결/합의 결과 *</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="최종 판결 또는 합의 내용을 상세히 기재하세요."
                      rows={5}
                      data-testid="input-outcome"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <FormField
              control={form.control}
              name="totalCost"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>총 비용 (원)</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      value={field.value || ""}
                      onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                      placeholder="예: 10000000"
                      data-testid="input-total-cost"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <FormField
              control={form.control}
              name="nextActions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>향후 조치사항</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      value={field.value || ""}
                      placeholder="필요한 후속 조치나 주의사항을 기재하세요."
                      rows={4}
                      data-testid="input-next-actions"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                type="submit"
                disabled={isSubmitting}
                data-testid="button-submit-closure-report"
              >
                {isSubmitting ? "저장 중..." : existingReport ? "수정" : "작성 완료"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
