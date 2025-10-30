import CaseListWidget from '../CaseListWidget';

export default function CaseListWidgetExample() {
  const mockCases = [
    {
      id: "1",
      caseNumber: "2024-001",
      clientName: "김철수",
      caseType: "차량 대 차량 사고",
      status: "활성",
      assignedAttorney: "박지민",
      nextAction: "증거서류 제출"
    },
    {
      id: "2",
      caseNumber: "2024-002",
      clientName: "이영희",
      caseType: "보행자 사고",
      status: "법정진행",
      assignedAttorney: "최수현",
      nextAction: "법정 출석"
    },
  ];

  return (
    <div className="p-8 max-w-3xl">
      <CaseListWidget 
        cases={mockCases}
        onViewAll={() => console.log('View all cases')}
      />
    </div>
  );
}
