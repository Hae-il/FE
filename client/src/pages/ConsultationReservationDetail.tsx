import { useQuery, useMutation } from "@tanstack/react-query";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Bell, ArrowLeft, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AppSidebar from "@/components/AppSidebar";
import ThemeToggle from "@/components/ThemeToggle";
import { Card } from "@/components/ui/card";
import { useLocation, useRoute } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { ConsultationReservation } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";

export default function ConsultationReservationDetail() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/consultation-reservations/:id");
  const { toast } = useToast();

  const { data: reservation, isLoading } = useQuery<ConsultationReservation>({
    queryKey: ['/api/consultation-reservations', params?.id],
    enabled: !!params?.id,
  });

  const approveMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', `/api/consultation-reservations/${params?.id}/approve`);
    },
    onSuccess: () => {
      toast({
        title: "승인 완료",
        description: "상담 예약이 승인되었습니다. 상담진행관리로 이동합니다.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/consultation-reservations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/consultations'] });
      setTimeout(() => setLocation('/consultations'), 1500);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', `/api/consultation-reservations/${params?.id}/reject`);
    },
    onSuccess: () => {
      toast({
        title: "거절 완료",
        description: "상담 예약이 거절되었습니다.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/consultation-reservations'] });
      setTimeout(() => setLocation('/consultation-reservations'), 1500);
    },
  });

  const style = {
    "--sidebar-width": "16rem",
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">로딩 중...</div>;
  }

  if (!reservation) {
    return <div className="flex items-center justify-center h-screen">예약을 찾을 수 없습니다.</div>;
  }

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar currentPath="/consultation-reservations" userName="박지민" userRole="변호사" />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b border-border bg-background sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => setLocation('/consultation-reservations')} data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <h1 className="text-xl font-semibold">상담 예약 상세</h1>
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
            <div className="max-w-4xl mx-auto space-y-6">
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">예약 정보</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">예약번호</p>
                    <p className="font-medium" data-testid="text-reservation-number">{reservation.reservationNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">상담일시</p>
                    <p className="font-medium">{new Date(reservation.requestedDateTime).toLocaleString('ko-KR')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">담당 상담변호사</p>
                    <p className="font-medium">{reservation.assignedAttorney}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">현재 상태</p>
                    <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                      {reservation.status}
                    </Badge>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">고객 정보</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">고객명</p>
                    <p className="font-medium">{reservation.clientName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">연락처</p>
                    <p className="font-medium">{reservation.clientPhone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">이메일</p>
                    <p className="font-medium">{reservation.clientEmail || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">사건유형</p>
                    <p className="font-medium">{reservation.caseType}</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">AI 챗봇 상담 요약</h2>
                <div className="bg-muted/50 p-4 rounded-md">
                  <p className="text-sm whitespace-pre-wrap">{reservation.aiSummary || '요약 정보가 없습니다.'}</p>
                </div>
              </Card>

              <div className="flex gap-4">
                <Button
                  className="flex-1"
                  onClick={() => approveMutation.mutate()}
                  disabled={approveMutation.isPending}
                  data-testid="button-approve"
                >
                  <Check className="w-4 h-4 mr-2" />
                  {approveMutation.isPending ? '승인 중...' : '승인'}
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => rejectMutation.mutate()}
                  disabled={rejectMutation.isPending}
                  data-testid="button-reject"
                >
                  <X className="w-4 h-4 mr-2" />
                  {rejectMutation.isPending ? '거절 중...' : '거절'}
                </Button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
