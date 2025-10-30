import CalendarWidget from '../CalendarWidget';

export default function CalendarWidgetExample() {
  const mockCourtDates = [
    {
      id: "1",
      date: "2024-10-30",
      time: "10:00",
      caseNumber: "2024-001",
      location: "서울중앙지방법원 3호 법정",
      type: "1차 공판"
    },
    {
      id: "2",
      date: "2024-11-02",
      time: "14:00",
      caseNumber: "2024-015",
      location: "수원지방법원 5호 법정",
      type: "조정기일"
    },
  ];

  return (
    <div className="p-8 max-w-md">
      <CalendarWidget 
        courtDates={mockCourtDates}
        onViewCalendar={() => console.log('View calendar')}
      />
    </div>
  );
}
