import StatCard from '../StatCard';
import { Briefcase } from 'lucide-react';

export default function StatCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-8">
      <StatCard 
        title="활성 사건" 
        value={127} 
        icon={Briefcase}
        trend={{ value: "12% 증가", isPositive: true }}
      />
    </div>
  );
}
