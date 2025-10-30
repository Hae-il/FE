import MonthlyCasesCard from '../MonthlyCasesCard';

export default function MonthlyCasesCardExample() {
  return (
    <div className="p-8 max-w-sm">
      <MonthlyCasesCard 
        count={24}
        trend={{ value: "지난 달 대비 8건 증가", isPositive: true }}
      />
    </div>
  );
}
