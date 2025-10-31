import { useQuery, useMutation } from "@tanstack/react-query";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AppSidebar from "@/components/AppSidebar";
import ThemeToggle from "@/components/ThemeToggle";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import type { Engagement } from "@shared/schema";
import { format } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function EngagementList() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: engagements, isLoading } = useQuery<Engagement[]>({
    queryKey: ['/api/engagements'],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return await apiRequest('PATCH', `/api/engagements/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements'] });
      toast({
        title: "상태 변경 완료",
        description: "수임 상태가 성공적으로 변경되었습니다.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "상태 변경 실패",
        description: error.message || "상태 변경 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const style = {
    "--sidebar-width": "16rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar currentPath="/engagements" userName="박지민" userRole="변호사" />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b border-border bg-background sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <h1 className="text-xl font-semibold">수임 관리</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
                <Bell className="w-5 h-5" />
                <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs bg-destructive text-destructive-foreground">
                  3
                </Badge>
              </Button>
              <ThemeToggle />
            </div>
          </header>

          <main className="flex-1 overflow-auto p-8">
            <div className="max-w-7xl mx-auto">
              <Card className="p-6">
                {isLoading ? (
                  <div className="text-center py-8 text-muted-foreground">로딩 중...</div>
                ) : !engagements || engagements.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">수임 내역이 없습니다.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">사건번호</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">의뢰인</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">담당 변호사</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">상태</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">수임계약서</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">입금 기한</th>
                        </tr>
                      </thead>
                      <tbody>
                        {engagements.map((engagement) => (
                          <tr
                            key={engagement.id}
                            className="border-b border-border hover-elevate"
                            data-testid={`row-engagement-${engagement.id}`}
                          >
                            <td className="py-4 px-4 font-medium" data-testid={`text-case-number-${engagement.id}`}>
                              {engagement.caseNumber}
                            </td>
                            <td className="py-4 px-4">{engagement.clientName}</td>
                            <td className="py-4 px-4">{engagement.assignedAttorney}</td>
                            <td className="py-4 px-4">
                              <Select
                                value={engagement.status}
                                onValueChange={(value) => updateStatusMutation.mutate({ id: engagement.id, status: value })}
                                disabled={updateStatusMutation.isPending}
                              >
                                <SelectTrigger 
                                  className="w-32 h-8 border-0 focus:ring-0 focus:ring-offset-0"
                                  data-testid={`select-status-${engagement.id}`}
                                >
                                  <SelectValue>
                                    <Badge 
                                      className={
                                        engagement.status === "입금 완료"
                                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 no-default-hover-elevate no-default-active-elevate"
                                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 no-default-hover-elevate no-default-active-elevate"
                                      }
                                    >
                                      {engagement.status}
                                    </Badge>
                                  </SelectValue>
                                </SelectTrigger>
                                <SelectContent data-testid={`select-content-status-${engagement.id}`}>
                                  <SelectItem value="입금 대기" data-testid={`option-pending-${engagement.id}`}>입금 대기</SelectItem>
                                  <SelectItem value="입금 완료" data-testid={`option-completed-${engagement.id}`}>입금 완료</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="py-4 px-4">
                              {engagement.hasContract === 0 ? (
                                <Button
                                  size="sm"
                                  onClick={() => setLocation(`/engagements/${engagement.id}/create-contract`)}
                                  data-testid={`button-create-contract-${engagement.id}`}
                                >
                                  수임계약서 작성
                                </Button>
                              ) : (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setLocation(`/engagements/${engagement.id}/contract`)}
                                  data-testid={`button-view-contract-${engagement.id}`}
                                >
                                  계약서 조회
                                </Button>
                              )}
                            </td>
                            <td className="py-4 px-4">
                              {engagement.paymentDeadline ? (
                                <span className="text-sm" data-testid={`text-deadline-${engagement.id}`}>
                                  {format(new Date(engagement.paymentDeadline), 'yyyy-MM-dd HH:mm')}
                                </span>
                              ) : (
                                <span className="text-sm text-muted-foreground" data-testid={`text-deadline-${engagement.id}`}>
                                  미정
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
