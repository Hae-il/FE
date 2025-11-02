import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertClosureReportSchema, type InsertClosureReport, type ClosureReport, type Case } from "@shared/schema";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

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
  const [activeTab, setActiveTab] = useState("basic");

  const { data: caseData } = useQuery<Case>({
    queryKey: ["/api/cases", caseId],
    queryFn: async () => {
      const response = await fetch(`/api/cases/${caseId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch case data");
      }
      return response.json();
    },
    enabled: open && !!caseId,
  });

  const form = useForm<ClosureReportFormData>({
    resolver: zodResolver(closureReportFormSchema),
    defaultValues: {
      caseBackground: "",
      legalIssuesSummary: "",
      progressResult: "",
      judgmentSummary: "",
      judgmentKeyPoints: "",
      awardedAmount: undefined,
      judgmentAttachment: "",
      clientCommunication: "",
      followUpActions: "",
      financialSettlement: "",
      totalCost: undefined,
      internalEvaluation: "",
      attachmentsList: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (existingReport) {
        form.reset({
          caseBackground: existingReport.caseBackground ?? "",
          legalIssuesSummary: existingReport.legalIssuesSummary ?? "",
          progressResult: existingReport.progressResult ?? "",
          judgmentSummary: existingReport.judgmentSummary ?? "",
          judgmentKeyPoints: existingReport.judgmentKeyPoints ?? "",
          awardedAmount: existingReport.awardedAmount ?? undefined,
          judgmentAttachment: existingReport.judgmentAttachment ?? "",
          clientCommunication: existingReport.clientCommunication ?? "",
          followUpActions: existingReport.followUpActions ?? "",
          financialSettlement: existingReport.financialSettlement ?? "",
          totalCost: existingReport.totalCost ?? undefined,
          internalEvaluation: existingReport.internalEvaluation ?? "",
          attachmentsList: existingReport.attachmentsList ?? "",
        });
      } else {
        // 신규 작성 시: Section 2(사건개요), Section 3(사건진행결과)를 사건 상세 정보에서 자동으로 가져옴
        form.reset({
          caseBackground: caseData?.caseBackground ?? "",
          legalIssuesSummary: caseData?.legalIssues ?? "",
          progressResult: caseData?.consultationContent ?? "",
          judgmentSummary: "",
          judgmentKeyPoints: "",
          awardedAmount: undefined,
          judgmentAttachment: "",
          clientCommunication: "",
          followUpActions: "",
          financialSettlement: "",
          totalCost: undefined,
          internalEvaluation: "",
          attachmentsList: "",
        });
      }
      setActiveTab("basic");
    }
  }, [open, existingReport, caseData, form]);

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
        caseBackground: data.caseBackground ?? null,
        legalIssuesSummary: data.legalIssuesSummary ?? null,
        progressResult: data.progressResult ?? null,
        judgmentSummary: data.judgmentSummary ?? null,
        judgmentKeyPoints: data.judgmentKeyPoints ?? null,
        awardedAmount: data.awardedAmount ?? null,
        judgmentAttachment: data.judgmentAttachment ?? null,
        clientCommunication: data.clientCommunication ?? null,
        followUpActions: data.followUpActions ?? null,
        financialSettlement: data.financialSettlement ?? null,
        totalCost: data.totalCost ?? null,
        internalEvaluation: data.internalEvaluation ?? null,
        attachmentsList: data.attachmentsList ?? null,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveAndClose = async () => {
    const isValid = await form.trigger();
    if (!isValid) return;

    const data = form.getValues();
    setIsSubmitting(true);
    try {
      await createOrUpdateReport.mutateAsync({
        caseId,
        caseBackground: data.caseBackground ?? null,
        legalIssuesSummary: data.legalIssuesSummary ?? null,
        progressResult: data.progressResult ?? null,
        judgmentSummary: data.judgmentSummary ?? null,
        judgmentKeyPoints: data.judgmentKeyPoints ?? null,
        awardedAmount: data.awardedAmount ?? null,
        judgmentAttachment: data.judgmentAttachment ?? null,
        clientCommunication: data.clientCommunication ?? null,
        followUpActions: data.followUpActions ?? null,
        financialSettlement: data.financialSettlement ?? null,
        totalCost: data.totalCost ?? null,
        internalEvaluation: data.internalEvaluation ?? null,
        attachmentsList: data.attachmentsList ?? null,
      });
      
      // 종결보고서 저장 후 사건 상태를 "완료"로 변경
      await apiRequest(`/api/cases/${caseId}/status`, "PATCH", { status: "완료" });
      queryClient.invalidateQueries({ queryKey: ["/api/cases", caseId] });
      queryClient.invalidateQueries({ queryKey: ["/api/cases"] });
      
      toast({
        title: "사건 완료 처리",
        description: "종결보고서가 저장되고 사건이 완료 상태로 변경되었습니다.",
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "오류",
        description: "처리 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {existingReport ? "종결보고서 수정" : "종결보고서 작성"}
          </DialogTitle>
          <DialogDescription>
            사건의 종결보고서를 작성합니다. 각 섹션을 탭으로 이동하며 작성해주세요.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-4">
                <TabsTrigger value="basic" data-testid="tab-basic">1. 기본정보</TabsTrigger>
                <TabsTrigger value="overview" data-testid="tab-overview">2. 사건개요</TabsTrigger>
                <TabsTrigger value="progress" data-testid="tab-progress">3. 진행결과</TabsTrigger>
                <TabsTrigger value="judgment" data-testid="tab-judgment">4. 판결요지</TabsTrigger>
              </TabsList>
              <TabsList className="grid w-full grid-cols-4 mb-6">
                <TabsTrigger value="communication" data-testid="tab-communication">5. 의뢰인통보</TabsTrigger>
                <TabsTrigger value="finance" data-testid="tab-finance">6. 비용정산</TabsTrigger>
                <TabsTrigger value="evaluation" data-testid="tab-evaluation">7. 처리평가</TabsTrigger>
                <TabsTrigger value="attachments" data-testid="tab-attachments">8. 첨부서류</TabsTrigger>
              </TabsList>

              {/* 섹션 1: 기본정보 (읽기 전용) */}
              <TabsContent value="basic" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>기본 정보 (읽기 전용)</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">사건번호</label>
                      <p className="text-sm" data-testid="text-case-number">{caseData?.caseNumber || "-"}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">사건명</label>
                      <p className="text-sm" data-testid="text-case-name">{caseData?.caseName || "-"}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">사건유형</label>
                      <p className="text-sm" data-testid="text-case-type">{caseData?.caseType || "-"}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">담당변호사</label>
                      <p className="text-sm" data-testid="text-assigned-attorney">{caseData?.assignedAttorney || "-"}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">의뢰인</label>
                      <p className="text-sm" data-testid="text-client-name">{caseData?.clientName || "-"}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">상대방정보</label>
                      <p className="text-sm" data-testid="text-opponent-info">{caseData?.opponentInfo || "-"}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">수임일자</label>
                      <p className="text-sm" data-testid="text-engagement-date">
                        {caseData?.engagementDate 
                          ? format(new Date(caseData.engagementDate), "yyyy년 M월 d일", { locale: ko })
                          : "-"
                        }
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">종결일자</label>
                      <p className="text-sm" data-testid="text-closure-date">
                        {existingReport?.updatedAt 
                          ? format(new Date(existingReport.updatedAt), "yyyy년 M월 d일", { locale: ko })
                          : "미종결"
                        }
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* 섹션 2: 사건 개요 */}
              <TabsContent value="overview" className="space-y-4">
                <FormField
                  control={form.control}
                  name="caseBackground"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>사건의 배경 및 경위</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          value={field.value || ""}
                          placeholder="교통사고 발생 경위, 손해 규모, 의뢰인의 요구사항 등을 상세히 기재하세요."
                          rows={6}
                          data-testid="input-case-background"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="legalIssuesSummary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>주요 쟁점 및 법적 쟁점 요약</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          value={field.value || ""}
                          placeholder="과실비율, 손해액 산정, 책임 주체 등 주요 법적 쟁점을 요약하세요."
                          rows={6}
                          data-testid="input-legal-issues-summary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              {/* 섹션 3: 사건 진행결과 */}
              <TabsContent value="progress" className="space-y-4">
                <FormField
                  control={form.control}
                  name="progressResult"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>사건 진행 결과</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          value={field.value || ""}
                          placeholder="사건의 진행 과정과 주요 결과를 시간순으로 상세히 기재하세요."
                          rows={10}
                          data-testid="input-progress-result"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              {/* 섹션 4: 판결요지/결과요약 */}
              <TabsContent value="judgment" className="space-y-4">
                <FormField
                  control={form.control}
                  name="judgmentSummary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>판결 결과</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value || ""}
                          placeholder="예: 원고 일부승, 전부승, 패소, 조정성립 등"
                          data-testid="input-judgment-summary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="judgmentKeyPoints"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>주요 판시사항 요약</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          value={field.value || ""}
                          placeholder="법원의 판단 요지를 상세히 기재하세요."
                          rows={6}
                          data-testid="input-judgment-key-points"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="awardedAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>인용 금액 (원)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          value={field.value || ""}
                          onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                          placeholder="예: 30000000 (청구금액 5,000만 원 중 3,000만 원 인용)"
                          data-testid="input-awarded-amount"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="judgmentAttachment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>판결문 요약 첨부</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          value={field.value || ""}
                          placeholder="판결문의 주요 내용이나 URL을 첨부하세요."
                          rows={4}
                          data-testid="input-judgment-attachment"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              {/* 섹션 5: 의뢰인통보 및 사후조치 */}
              <TabsContent value="communication" className="space-y-4">
                <FormField
                  control={form.control}
                  name="clientCommunication"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>의뢰인 통보 내용</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          value={field.value || ""}
                          placeholder="의뢰인에게 통보한 판결 결과 및 설명 내용을 기재하세요."
                          rows={6}
                          data-testid="input-client-communication"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="followUpActions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>사후 조치 사항</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          value={field.value || ""}
                          placeholder="항소, 집행, 후속 절차 등 필요한 조치사항을 기재하세요."
                          rows={6}
                          data-testid="input-follow-up-actions"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              {/* 섹션 6: 회계 및 비용정산 */}
              <TabsContent value="finance" className="space-y-4">
                <FormField
                  control={form.control}
                  name="financialSettlement"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>비용 정산 내역</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          value={field.value || ""}
                          placeholder="변호사 비용, 소송 비용, 기타 비용 등 상세 내역을 기재하세요."
                          rows={6}
                          data-testid="input-financial-settlement"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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
              </TabsContent>

              {/* 섹션 7: 사건 처리평가(내부용) */}
              <TabsContent value="evaluation" className="space-y-4">
                <FormField
                  control={form.control}
                  name="internalEvaluation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>사건 처리 평가 (내부용)</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          value={field.value || ""}
                          placeholder="사건 처리 과정에 대한 평가, 개선사항, 향후 유사 사건 처리 시 참고사항 등을 기재하세요."
                          rows={8}
                          data-testid="input-internal-evaluation"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              {/* 섹션 8: 첨부 서류목록 */}
              <TabsContent value="attachments" className="space-y-4">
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
                          placeholder="판결문, 소장, 준비서면, 증거자료 등 첨부된 서류 목록을 기재하세요."
                          rows={8}
                          data-testid="input-attachments-list"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>
            </Tabs>

            <div className="flex justify-end gap-2 pt-6 border-t mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                data-testid="button-cancel"
              >
                취소
              </Button>
              {existingReport ? (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  data-testid="button-submit-closure-report"
                >
                  {isSubmitting ? "저장 중..." : "수정"}
                </Button>
              ) : (
                <>
                  <Button
                    type="submit"
                    variant="outline"
                    disabled={isSubmitting}
                    data-testid="button-save-closure-report"
                  >
                    {isSubmitting ? "저장 중..." : "저장"}
                  </Button>
                  <Button
                    type="button"
                    onClick={handleSaveAndClose}
                    disabled={isSubmitting}
                    data-testid="button-save-and-close-case"
                  >
                    {isSubmitting ? "처리 중..." : "저장 및 사건 완료"}
                  </Button>
                </>
              )}
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
