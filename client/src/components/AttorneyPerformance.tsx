import { Card } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface PerformanceMetrics {
  casesAssigned: number;
  casesClosed: number;
  winRate: string;
  avgDuration: string;
}

interface AttorneyPerformanceProps {
  metrics: PerformanceMetrics;
  monthlyData?: Array<{ month: string; cases: number }>;
}

export default function AttorneyPerformance({ metrics, monthlyData }: AttorneyPerformanceProps) {
  return (
    <Card className="p-6" data-testid="card-attorney-performance">
      <h3 className="text-lg font-semibold mb-6">나의 실적</h3>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">
            배정된 사건
          </p>
          <p className="text-2xl font-bold" data-testid="text-cases-assigned">
            {metrics.casesAssigned}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">
            이번 달 종결
          </p>
          <p className="text-2xl font-bold" data-testid="text-cases-closed">
            {metrics.casesClosed}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">
            승소율
          </p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-win-rate">
            {metrics.winRate}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">
            평균 처리 기간
          </p>
          <p className="text-2xl font-bold" data-testid="text-avg-duration">
            {metrics.avgDuration}
          </p>
        </div>
      </div>
      {monthlyData && monthlyData.length > 0 && (
        <div className="mt-6">
          <p className="text-sm font-medium mb-4">월별 사건 처리</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Bar dataKey="cases" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
