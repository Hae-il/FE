import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ConsultationNote } from "@shared/schema";

interface ConsultationNoteModalProps {
  open: boolean;
  onClose: () => void;
  note: ConsultationNote | null;
  onSave: (data: { contentSummary: string; legalOpinion: string; actionPlan: string }) => void;
  isSaving: boolean;
}

export default function ConsultationNoteModal({ open, onClose, note, onSave, isSaving }: ConsultationNoteModalProps) {
  const [contentSummary, setContentSummary] = useState("");
  const [legalOpinion, setLegalOpinion] = useState("");
  const [actionPlan, setActionPlan] = useState("");

  useEffect(() => {
    if (note) {
      setContentSummary(note.contentSummary || "");
      setLegalOpinion(note.legalOpinion || "");
      setActionPlan(note.actionPlan || "");
    }
  }, [note]);

  const handleSave = () => {
    onSave({ contentSummary, legalOpinion, actionPlan });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>상담노트 수정</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div>
            <Label htmlFor="contentSummary">상담 내용 요약</Label>
            <Textarea
              id="contentSummary"
              value={contentSummary}
              onChange={(e) => setContentSummary(e.target.value)}
              placeholder="상담 내용을 요약해주세요"
              className="mt-2 min-h-[120px]"
              data-testid="textarea-content-summary"
            />
          </div>
          
          <div>
            <Label htmlFor="legalOpinion">법률적 판단 및 소견</Label>
            <Textarea
              id="legalOpinion"
              value={legalOpinion}
              onChange={(e) => setLegalOpinion(e.target.value)}
              placeholder="법률적 판단과 소견을 작성해주세요"
              className="mt-2 min-h-[120px]"
              data-testid="textarea-legal-opinion"
            />
          </div>
          
          <div>
            <Label htmlFor="actionPlan">향후 대응 계획</Label>
            <Textarea
              id="actionPlan"
              value={actionPlan}
              onChange={(e) => setActionPlan(e.target.value)}
              placeholder="향후 대응 계획을 작성해주세요"
              className="mt-2 min-h-[120px]"
              data-testid="textarea-action-plan"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            취소
          </Button>
          <Button onClick={handleSave} disabled={isSaving} data-testid="button-save-note">
            {isSaving ? '저장 중...' : '저장'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
