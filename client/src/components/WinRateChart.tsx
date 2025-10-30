import { Card } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface WinRateChartProps {
  winRate: number;
  title?: string;
}

export default function WinRateChart({ winRate, title = "나의 승소율" }: WinRateChartProps) {
  const data = [
    { name: 'Won', value: winRate },
    { name: 'Lost', value: 100 - winRate },
  ];

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--muted))'];

  return (
    <Card className="p-6" data-testid="card-win-rate">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <div className="relative">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              startAngle={90}
              endAngle={-270}
              paddingAngle={0}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <p className="text-4xl font-bold" data-testid="text-win-rate-value">
              {winRate}%
            </p>
            <p className="text-xs text-muted-foreground mt-1">승소율</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center gap-4 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[0] }}></div>
          <span className="text-sm text-muted-foreground">승소</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[1] }}></div>
          <span className="text-sm text-muted-foreground">패소/기타</span>
        </div>
      </div>
    </Card>
  );
}
