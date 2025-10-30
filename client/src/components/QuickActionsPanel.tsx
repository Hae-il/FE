import { Card } from "@/components/ui/card";
import { Plus, Search, FileUp, Users, BarChart3, BookOpen } from "lucide-react";

interface QuickAction {
  id: string;
  title: string;
  icon: React.ReactNode;
  onClick: () => void;
}

interface QuickActionsPanelProps {
  onNewCase?: () => void;
  onSearchCases?: () => void;
  onUploadDocument?: () => void;
  onClientPortal?: () => void;
  onGenerateReport?: () => void;
  onTeamDirectory?: () => void;
}

export default function QuickActionsPanel({
  onNewCase,
  onSearchCases,
  onUploadDocument,
  onClientPortal,
  onGenerateReport,
  onTeamDirectory
}: QuickActionsPanelProps) {
  const actions: QuickAction[] = [
    { id: "new-case", title: "새 사건 등록", icon: <Plus className="w-8 h-8" />, onClick: () => onNewCase?.() },
    { id: "search", title: "사건 검색", icon: <Search className="w-8 h-8" />, onClick: () => onSearchCases?.() },
    { id: "upload", title: "서류 업로드", icon: <FileUp className="w-8 h-8" />, onClick: () => onUploadDocument?.() },
    { id: "clients", title: "의뢰인 포털", icon: <Users className="w-8 h-8" />, onClick: () => onClientPortal?.() },
    { id: "reports", title: "보고서 생성", icon: <BarChart3 className="w-8 h-8" />, onClick: () => onGenerateReport?.() },
    { id: "directory", title: "팀 디렉토리", icon: <BookOpen className="w-8 h-8" />, onClick: () => onTeamDirectory?.() },
  ];

  return (
    <Card className="p-6" data-testid="card-quick-actions">
      <h3 className="text-lg font-semibold mb-4">빠른 작업</h3>
      <div className="grid grid-cols-2 gap-4">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={action.onClick}
            className="flex flex-col items-center justify-center p-4 rounded-md border border-border hover-elevate active-elevate-2 transition-all"
            data-testid={`button-${action.id}`}
          >
            <div className="text-primary mb-2">
              {action.icon}
            </div>
            <span className="text-sm font-medium text-center">{action.title}</span>
          </button>
        ))}
      </div>
    </Card>
  );
}
