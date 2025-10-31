import { useQuery } from "@tanstack/react-query";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Search, Bell } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AppSidebar from "@/components/AppSidebar";
import ThemeToggle from "@/components/ThemeToggle";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import type { ConsultationReservation } from "@shared/schema";

export default function ConsultationReservationList() {
  const [, setLocation] = useLocation();

  const { data: reservations, isLoading } = useQuery<ConsultationReservation[]>({
    queryKey: ['/api/consultation-reservations'],
  });

  const style = {
    "--sidebar-width": "16rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar currentPath="/consultation-reservations" userName="박지민" userRole="변호사" />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b border-border bg-background sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <h1 className="text-xl font-semibold">상담 예약 내역</h1>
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
                ) : !reservations || reservations.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">대기 중인 예약이 없습니다.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">예약번호</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">의뢰인</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">신청일시</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">희망 상담일시</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">담당 변호사</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">상태</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reservations.map((reservation) => (
                          <tr
                            key={reservation.id}
                            className="border-b border-border hover-elevate cursor-pointer"
                            onClick={() => setLocation(`/consultation-reservations/${reservation.id}`)}
                            data-testid={`row-reservation-${reservation.id}`}
                          >
                            <td className="py-4 px-4 font-medium">{reservation.reservationNumber}</td>
                            <td className="py-4 px-4">{reservation.clientName}</td>
                            <td className="py-4 px-4 text-sm text-muted-foreground">
                              {new Date(reservation.createdAt!).toLocaleString('ko-KR')}
                            </td>
                            <td className="py-4 px-4 text-sm">
                              {new Date(reservation.requestedDateTime).toLocaleString('ko-KR')}
                            </td>
                            <td className="py-4 px-4">{reservation.assignedAttorney}</td>
                            <td className="py-4 px-4">
                              <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                                {reservation.status}
                              </Badge>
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
