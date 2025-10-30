import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FileText, UserPlus, AlertCircle, Calendar } from "lucide-react";

interface ActivityItem {
  id: string;
  type: "case_assigned" | "document_uploaded" | "status_changed" | "court_scheduled";
  description: string;
  user: string;
  timestamp: string;
  avatar?: string;
}

interface ActivityFeedProps {
  activities: ActivityItem[];
}

const activityIcons = {
  case_assigned: UserPlus,
  document_uploaded: FileText,
  status_changed: AlertCircle,
  court_scheduled: Calendar,
};

const activityColors = {
  case_assigned: "text-blue-600 dark:text-blue-400",
  document_uploaded: "text-green-600 dark:text-green-400",
  status_changed: "text-orange-600 dark:text-orange-400",
  court_scheduled: "text-purple-600 dark:text-purple-400",
};

export default function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <Card className="p-6" data-testid="card-activity-feed">
      <h3 className="text-lg font-semibold mb-4">최근 활동</h3>
      <div className="space-y-4">
        {activities.map((activity, index) => {
          const Icon = activityIcons[activity.type];
          const colorClass = activityColors[activity.type];
          
          return (
            <div 
              key={activity.id} 
              className="flex gap-3"
              data-testid={`item-activity-${activity.id}`}
            >
              <div className="relative">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={activity.avatar} />
                  <AvatarFallback>{activity.user.substring(0, 2)}</AvatarFallback>
                </Avatar>
                <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-background border-2 border-background flex items-center justify-center ${colorClass}`}>
                  <Icon className="w-3 h-3" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm" data-testid={`text-activity-desc-${activity.id}`}>
                  <span className="font-medium">{activity.user}</span>{' '}
                  {activity.description}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {activity.timestamp}
                </p>
              </div>
              {index < activities.length - 1 && (
                <div className="absolute left-5 w-0.5 h-4 bg-border mt-14" />
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
