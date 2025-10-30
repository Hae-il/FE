import ActivityFeed from '../ActivityFeed';

export default function ActivityFeedExample() {
  const mockActivities = [
    {
      id: "1",
      type: "case_assigned" as const,
      description: "님이 새 사건 2024-045를 배정받았습니다",
      user: "박지민",
      timestamp: "5분 전"
    },
    {
      id: "2",
      type: "document_uploaded" as const,
      description: "님이 진단서를 업로드했습니다",
      user: "최수현",
      timestamp: "1시간 전"
    },
  ];

  return (
    <div className="p-8 max-w-md">
      <ActivityFeed activities={mockActivities} />
    </div>
  );
}
