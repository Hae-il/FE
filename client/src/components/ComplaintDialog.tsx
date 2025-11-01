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
import { Separator } from "@/components/ui/separator";
import type { Case } from "@shared/schema";

interface ComplaintDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseData: Case;
}

export function ComplaintDialog({ open, onOpenChange, caseData }: ComplaintDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    plaintiff: caseData.clientName || "",
    plaintiffAddress: "",
    defendant: "",
    defendantAddress: "",
    claim: "",
    cause: "",
    evidence: "",
  });

  const createComplaintMutation = useMutation({
    mutationFn: async (complaintData: string) => {
      return apiRequest("POST", `/api/cases/${caseData.id}/complaint`, {
        complaintData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases", caseData.id] });
      toast({
        title: "소장 작성 완료",
        description: "소장이 성공적으로 작성되었습니다.",
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "오류",
        description: error.message || "소장 작성 중 오류가 발생했습니다.",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const complaintJson = JSON.stringify(formData, null, 2);
    createComplaintMutation.mutate(complaintJson);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>소장 작성</DialogTitle>
          <DialogDescription>
            사건번호: {caseData.caseNumber} - {caseData.caseName}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>원고 정보</CardTitle>
              <CardDescription>손해배상을 청구하는 당사자</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="plaintiff">원고 성명</Label>
                <Input
                  id="plaintiff"
                  value={formData.plaintiff}
                  onChange={(e) => setFormData({ ...formData, plaintiff: e.target.value })}
                  placeholder="원고의 성명을 입력하세요"
                  required
                  data-testid="input-plaintiff"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plaintiffAddress">원고 주소</Label>
                <Input
                  id="plaintiffAddress"
                  value={formData.plaintiffAddress}
                  onChange={(e) => setFormData({ ...formData, plaintiffAddress: e.target.value })}
                  placeholder="원고의 주소를 입력하세요"
                  required
                  data-testid="input-plaintiff-address"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>피고 정보</CardTitle>
              <CardDescription>손해배상 책임이 있는 당사자</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="defendant">피고 성명</Label>
                <Input
                  id="defendant"
                  value={formData.defendant}
                  onChange={(e) => setFormData({ ...formData, defendant: e.target.value })}
                  placeholder="피고의 성명을 입력하세요"
                  required
                  data-testid="input-defendant"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="defendantAddress">피고 주소</Label>
                <Input
                  id="defendantAddress"
                  value={formData.defendantAddress}
                  onChange={(e) => setFormData({ ...formData, defendantAddress: e.target.value })}
                  placeholder="피고의 주소를 입력하세요"
                  required
                  data-testid="input-defendant-address"
                />
              </div>
            </CardContent>
          </Card>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="claim">청구 취지</Label>
            <Textarea
              id="claim"
              value={formData.claim}
              onChange={(e) => setFormData({ ...formData, claim: e.target.value })}
              placeholder="예: 피고는 원고에게 금 30,000,000원 및 이에 대한 지연손해금을 지급하라."
              className="min-h-[100px]"
              required
              data-testid="textarea-claim"
            />
            <p className="text-xs text-muted-foreground">
              손해배상 청구의 구체적인 내용과 금액을 명시하세요
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cause">청구 원인</Label>
            <Textarea
              id="cause"
              value={formData.cause}
              onChange={(e) => setFormData({ ...formData, cause: e.target.value })}
              placeholder="사고 경위, 과실 내용, 손해 발생 사실 등을 상세히 기재하세요"
              className="min-h-[200px]"
              required
              data-testid="textarea-cause"
            />
            <p className="text-xs text-muted-foreground">
              사고 발생 경위와 피고의 과실, 손해 발생 사실을 구체적으로 기재하세요
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="evidence">증거 자료</Label>
            <Textarea
              id="evidence"
              value={formData.evidence}
              onChange={(e) => setFormData({ ...formData, evidence: e.target.value })}
              placeholder="예: 1. 교통사고사실확인원 1부&#10;2. 블랙박스 영상 1개&#10;3. 진단서 및 치료비 영수증 각 1부"
              className="min-h-[120px]"
              data-testid="textarea-evidence"
            />
            <p className="text-xs text-muted-foreground">
              제출할 증거 자료를 나열하세요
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
              disabled={createComplaintMutation.isPending}
              data-testid="button-submit"
            >
              {createComplaintMutation.isPending ? "작성 중..." : "소장 작성"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
