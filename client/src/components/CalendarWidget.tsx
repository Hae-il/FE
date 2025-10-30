import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar as CalendarIcon } from "lucide-react";

interface CourtDateItem {
  id: string;
  date: string;
  time: string;
  caseNumber: string;
  location: string;
  type: string;
}

interface CalendarWidgetProps {
  courtDates: CourtDateItem[];
  onViewCalendar?: () => void;
}

export default function CalendarWidget({ courtDates, onViewCalendar }: CalendarWidgetProps) {
  const isToday = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    return dateStr === today;
  };

  return (
    <Card className="p-6" data-testid="card-calendar">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">예정된 법정 일정</h3>
        <Button variant="ghost" size="sm" onClick={onViewCalendar} data-testid="button-view-calendar">
          전체 일정 <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
      <div className="space-y-4">
        {courtDates.map((courtDate) => (
          <div 
            key={courtDate.id} 
            className={`flex gap-4 p-3 rounded-md ${isToday(courtDate.date) ? 'bg-primary/5' : ''}`}
            data-testid={`item-court-date-${courtDate.id}`}
          >
            <div className="w-16 flex flex-col items-center justify-center bg-card border border-card-border rounded-md p-2">
              <CalendarIcon className="w-4 h-4 text-muted-foreground mb-1" />
              <p className="text-xs font-medium">{courtDate.date.split('-')[2]}</p>
              <p className="text-xs text-muted-foreground">{courtDate.date.split('-')[1]}월</p>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium">{courtDate.time}</span>
                <Badge className="text-xs">{courtDate.type}</Badge>
              </div>
              <p className="text-sm text-muted-foreground truncate">
                {courtDate.caseNumber}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                📍 {courtDate.location}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-1 bg-secondary text-secondary-foreground ${className}`}>
      {children}
    </span>
  );
}
