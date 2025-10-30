import AttorneyPerformance from '../AttorneyPerformance';

export default function AttorneyPerformanceExample() {
  const mockMetrics = {
    casesAssigned: 24,
    casesClosed: 8,
    winRate: "87.5%",
    avgDuration: "45일"
  };

  const mockMonthlyData = [
    { month: "7월", cases: 6 },
    { month: "8월", cases: 9 },
    { month: "9월", cases: 7 },
    { month: "10월", cases: 8 },
  ];

  return (
    <div className="p-8">
      <AttorneyPerformance metrics={mockMetrics} monthlyData={mockMonthlyData} />
    </div>
  );
}
