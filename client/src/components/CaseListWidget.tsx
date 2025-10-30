import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

interface CaseItem {
  id: string;
  caseNumber: string;
  clientName: string;
  caseType: string;
  status: string;
  assignedAttorney: string;
  nextAction: string;
}

interface CaseListWidgetProps {
  cases: CaseItem[];
  onViewAll?: () => void;
}

const statusColors: Record<string, string> = {
  "활성": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  "대기": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  "법정진행": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  "합의": "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  "종결": "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
};

export default function CaseListWidget({ cases, onViewAll }: CaseListWidgetProps) {
  return (
    <Card className="p-6" data-testid="card-case-list">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">최근 사건</h3>
        <Button variant="ghost" size="sm" onClick={onViewAll} data-testid="button-view-all-cases">
          전체보기 <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
      <div className="space-y-3">
        {cases.map((caseItem) => (
          <div 
            key={caseItem.id} 
            className="flex items-center justify-between py-3 border-b last:border-0 hover-elevate rounded-md px-2 -mx-2"
            data-testid={`row-case-${caseItem.id}`}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <span className="font-medium text-sm" data-testid={`text-case-number-${caseItem.id}`}>
                  {caseItem.caseNumber}
                </span>
                <Badge className={`${statusColors[caseItem.status] || 'bg-gray-100 text-gray-800'} text-xs`}>
                  {caseItem.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground truncate">
                {caseItem.clientName} · {caseItem.caseType}
              </p>
            </div>
            <div className="text-right ml-4">
              <p className="text-xs text-muted-foreground mb-1">담당: {caseItem.assignedAttorney}</p>
              <p className="text-xs font-medium">{caseItem.nextAction}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
