import { Card } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

interface MonthlyCasesCardProps {
  count: number;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  title?: string;
}

export default function MonthlyCasesCard({ count, trend, title = "이번 달 나의 사건" }: MonthlyCasesCardProps) {
  return (
    <Card className="p-6" data-testid="card-monthly-cases">
      <div className="flex items-start justify-between mb-2">
        <p className="text-sm font-medium text-muted-foreground">
          {title}
        </p>
        <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-primary" />
        </div>
      </div>
      <p className="text-5xl font-bold mb-2" data-testid="text-monthly-cases-count">
        {count}
      </p>
      <p className="text-sm text-muted-foreground">건</p>
      {trend && (
        <div className="mt-4 pt-4 border-t border-border">
          <p className={`text-sm font-medium ${trend.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {trend.isPositive ? '↑' : '↓'} {trend.value}
          </p>
        </div>
      )}
    </Card>
  );
}
