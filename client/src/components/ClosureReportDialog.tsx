import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Case } from "@shared/schema";

interface ClosureReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseData: Case;
}

export function ClosureReportDialog({ open, onOpenChange, caseData }: ClosureReportDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    finalResult: "",
    settlementAmount: "",
    keyPoints: "",
    clientSatisfaction: "",
    recommendations: "",
  });

  const createReportMutation = useMutation({
    mutationFn: async (reportData: string) => {
      return apiRequest("POST", `/api/cases/${caseData.id}/closure-report`, {
        reportData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases", caseData.id] });
      toast({
        title: "종결 보고서 작성 완료",
        description: "종결 보고서가 성공적으로 작성되었습니다.",
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "오류",
        description: error.message || "종결 보고서 작성 중 오류가 발생했습니다.",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const reportJson = JSON.stringify(formData, null, 2);
    createReportMutation.mutate(reportJson);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>종결 보고서 작성</DialogTitle>
          <DialogDescription>
            사건번호: {caseData.caseNumber} - {caseData.caseName}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>사건 결과</CardTitle>
              <CardDescription>최종 판결 또는 합의 결과</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="finalResult">최종 결과</Label>
                <Textarea
                  id="finalResult"
                  value={formData.finalResult}
                  onChange={(e) => setFormData({ ...formData, finalResult: e.target.value })}
                  placeholder="예: 승소, 패소, 합의, 조정 등 최종 결과를 입력하세요"
                  className="min-h-[100px]"
                  required
                  data-testid="textarea-final-result"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="settlementAmount">합의금/배상금액</Label>
                <Input
                  id="settlementAmount"
                  value={formData.settlementAmount}
                  onChange={(e) => setFormData({ ...formData, settlementAmount: e.target.value })}
                  placeholder="예: 30,000,000원"
                  data-testid="input-settlement-amount"
                />
                <p className="text-xs text-muted-foreground">
                  확정된 합의금액 또는 배상금액을 입력하세요
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <Label htmlFor="keyPoints">주요 쟁점 및 경과</Label>
            <Textarea
              id="keyPoints"
              value={formData.keyPoints}
              onChange={(e) => setFormData({ ...formData, keyPoints: e.target.value })}
              placeholder="사건의 주요 쟁점과 진행 과정의 핵심 내용을 요약하세요"
              className="min-h-[150px]"
              required
              data-testid="textarea-key-points"
            />
            <p className="text-xs text-muted-foreground">
              사건 진행 과정에서의 주요 쟁점, 법적 논리, 판단 근거 등을 기재하세요
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="clientSatisfaction">의뢰인 만족도 및 평가</Label>
            <Textarea
              id="clientSatisfaction"
              value={formData.clientSatisfaction}
              onChange={(e) => setFormData({ ...formData, clientSatisfaction: e.target.value })}
              placeholder="의뢰인의 만족도와 피드백을 기록하세요"
              className="min-h-[100px]"
              data-testid="textarea-client-satisfaction"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="recommendations">향후 권고사항</Label>
            <Textarea
              id="recommendations"
              value={formData.recommendations}
              onChange={(e) => setFormData({ ...formData, recommendations: e.target.value })}
              placeholder="의뢰인에게 전달할 향후 권고사항이나 유의사항을 기재하세요"
              className="min-h-[100px]"
              data-testid="textarea-recommendations"
            />
            <p className="text-xs text-muted-foreground">
              추가 법적 조치, 주의사항, 후속 대응 등을 안내하세요
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
            >
              취소
            </Button>
            <Button
              type="submit"
              disabled={createReportMutation.isPending}
              data-testid="button-submit"
            >
              {createReportMutation.isPending ? "작성 중..." : "종결 보고서 작성"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
