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
import type { Case } from "@shared/schema";

interface LitigationDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseData: Case;
}

export function LitigationDocumentDialog({ open, onOpenChange, caseData }: LitigationDocumentDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    documentName: "",
    description: "",
  });

  const createDocumentMutation = useMutation({
    mutationFn: async (data: { documentName: string; description: string }) => {
      return apiRequest("POST", `/api/cases/${caseData.id}/litigation-documents`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases", caseData.id, "litigation-documents"] });
      toast({
        title: "문서 업로드 완료",
        description: "소송 문서가 성공적으로 등록되었습니다.",
      });
      setFormData({ documentName: "", description: "" });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "오류",
        description: error.message || "문서 업로드 중 오류가 발생했습니다.",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createDocumentMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>소송 문서 업로드</DialogTitle>
          <DialogDescription>
            사건번호: {caseData.caseNumber} - {caseData.caseName}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="documentName">문서명</Label>
            <Input
              id="documentName"
              value={formData.documentName}
              onChange={(e) => setFormData({ ...formData, documentName: e.target.value })}
              placeholder="예: 답변서, 준비서면 등"
              required
              data-testid="input-document-name"
            />
            <p className="text-xs text-muted-foreground">
              업로드할 문서의 이름을 입력하세요
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">문서 설명</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="문서의 내용이나 주요 내용을 입력하세요"
              className="min-h-[120px]"
              data-testid="textarea-description"
            />
            <p className="text-xs text-muted-foreground">
              문서의 주요 내용이나 특이사항을 기재하세요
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
              disabled={createDocumentMutation.isPending}
              data-testid="button-submit"
            >
              {createDocumentMutation.isPending ? "업로드 중..." : "등록"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
