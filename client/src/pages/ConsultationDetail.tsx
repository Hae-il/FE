import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Bell, ArrowLeft, Edit, Sparkles, Upload, Download, Trash2, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import AppSidebar from "@/components/AppSidebar";
import ThemeToggle from "@/components/ThemeToggle";
import { Card } from "@/components/ui/card";
import ConsultationNoteModal from "@/components/ConsultationNoteModal";
import { useLocation, useRoute } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { Consultation, ConsultationNote, ConsultationFile } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ConsultationDetail() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/consultations/:id");
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"overview" | "note" | "ai" | "files">("overview");
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const { data: consultation, isLoading } = useQuery<Consultation>({
    queryKey: ['/api/consultations', params?.id],
    enabled: !!params?.id,
  });

  const { data: note } = useQuery<ConsultationNote | null>({
    queryKey: ['/api/consultations', params?.id, 'note'],
    enabled: !!params?.id,
  });

  const { data: files = [] } = useQuery<ConsultationFile[]>({
    queryKey: ['/api/consultations', params?.id, 'files'],
    enabled: !!params?.id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      return await apiRequest('PATCH', `/api/consultations/${params?.id}/status`, { status });
    },
    onSuccess: () => {
      toast({ title: "상태 변경 완료", description: "상담 상태가 변경되었습니다." });
      queryClient.invalidateQueries({ queryKey: ['/api/consultations', params?.id] });
    },
  });

  const saveNoteMutation = useMutation({
    mutationFn: async (data: { contentSummary: string; legalOpinion: string; actionPlan: string }) => {
      return await apiRequest('POST', `/api/consultations/${params?.id}/note`, data);
    },
    onSuccess: () => {
      toast({ title: "저장 완료", description: "상담노트가 저장되었습니다." });
      queryClient.invalidateQueries({ queryKey: ['/api/consultations', params?.id, 'note'] });
      setIsNoteModalOpen(false);
    },
  });

  const generateAISummaryMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', `/api/consultations/${params?.id}/note/generate-ai-summary`);
    },
    onSuccess: () => {
      toast({ title: "생성 완료", description: "AI 요약이 생성되었습니다." });
      queryClient.invalidateQueries({ queryKey: ['/api/consultations', params?.id, 'note'] });
    },
  });

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const style = {
    "--sidebar-width": "16rem",
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">로딩 중...</div>;
  }

  if (!consultation) {
    return <div className="flex items-center justify-center h-screen">상담을 찾을 수 없습니다.</div>;
  }

  const statusColors: Record<string, string> = {
    "대기중": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    "진행중": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    "완료": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar currentPath="/consultations" userName="박지민" userRole="변호사" />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b border-border bg-background sticky top-0 z-20">
            <div className="flex items-center gap-4 flex-1">
              <Button variant="ghost" size="icon" onClick={() => setLocation('/consultations')} data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex-1 flex items-center justify-between">
                <h1 className="text-xl font-semibold">상담번호: {consultation.consultationNumber}</h1>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">상태:</span>
                  <Select value={consultation.status} onValueChange={(value) => updateStatusMutation.mutate(value)}>
                    <SelectTrigger className="w-[140px]" data-testid="select-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="대기중">대기중</SelectItem>
                      <SelectItem value="진행중">진행중</SelectItem>
                      <SelectItem value="완료">완료</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
                <Bell className="w-5 h-5" />
                <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs bg-destructive text-destructive-foreground">
                  3
                </Badge>
              </Button>
              <ThemeToggle />
            </div>
          </header>

          <div className="border-b border-border sticky top-16 z-10 bg-background">
            <div className="flex gap-6 px-8">
              {[
                { id: "overview", label: "상담 개요" },
                { id: "note", label: "상담노트" },
                { id: "ai", label: "AI 요약" },
                { id: "files", label: "첨부파일" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    scrollToSection(tab.id);
                  }}
                  className={`py-3 px-2 border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary text-primary font-medium'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                  data-testid={`tab-${tab.id}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <main className="flex-1 overflow-auto p-8" onScroll={(e) => {
            const target = e.target as HTMLElement;
            setShowScrollTop(target.scrollTop > 300);
          }}>
            <div className="max-w-5xl mx-auto space-y-8">
              <section id="overview">
                <h2 className="text-2xl font-bold mb-6">상담 개요</h2>
                
                <Card className="p-6 mb-6">
                  <h3 className="text-lg font-semibold mb-4">의뢰인 정보</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">이름</p>
                      <p className="font-medium">{consultation.clientName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">연락처</p>
                      <p className="font-medium">{consultation.clientPhone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">이메일</p>
                      <p className="font-medium">{consultation.clientEmail || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">주소</p>
                      <p className="font-medium">{consultation.clientAddress || '-'}</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6 mb-6">
                  <h3 className="text-lg font-semibold mb-4">사건 정보</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">사건유형</p>
                      <p className="font-medium">{consultation.caseType}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">발생일자</p>
                      <p className="font-medium">
                        {consultation.incidentDate ? new Date(consultation.incidentDate).toLocaleDateString('ko-KR') : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">피해정도</p>
                      <p className="font-medium">{consultation.damageLevel || '-'}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-sm text-muted-foreground mb-1">사건개요</p>
                      <p className="font-medium whitespace-pre-wrap">{consultation.caseOverview || '-'}</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">상담 예약 정보</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">상담번호</p>
                      <p className="font-medium">{consultation.consultationNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">상담일자</p>
                      <p className="font-medium">{new Date(consultation.consultationDate).toLocaleString('ko-KR')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">담당변호사</p>
                      <p className="font-medium">{consultation.assignedAttorney}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">사건번호</p>
                      <p className="font-medium">{consultation.caseNumber || '-'}</p>
                    </div>
                  </div>
                </Card>
              </section>

              <section id="note" className="pt-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">상담노트</h2>
                  <Button onClick={() => setIsNoteModalOpen(true)} data-testid="button-edit-note">
                    <Edit className="w-4 h-4 mr-2" />
                    수정하기
                  </Button>
                </div>

                <Card className="p-6 space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">상담 내용 요약</h3>
                    <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                      {note?.contentSummary || '작성된 내용이 없습니다.'}
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold mb-2">법률적 판단 및 소견</h3>
                    <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                      {note?.legalOpinion || '작성된 내용이 없습니다.'}
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold mb-2">향후 대응 계획</h3>
                    <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                      {note?.actionPlan || '작성된 내용이 없습니다.'}
                    </p>
                  </div>
                </Card>
              </section>

              <section id="ai" className="pt-8">
                <h2 className="text-2xl font-bold mb-2">AI 요약</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  AI가 상담 내용을 분석하여 요약합니다. 아래의 챗봇 상담 요약은 자동으로 불러오며,
                  상담노트 기반 요약은 직접 생성할 수 있습니다.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="p-6">
                    <h3 className="font-semibold mb-4">챗봇 상담 요약</h3>
                    <Textarea
                      readOnly
                      value={consultation.aiChatbotSummary || "AI가 자동으로 불러온 챗봇 상담 요약 내용이 표시됩니다."}
                      className="min-h-[200px] resize-none bg-muted"
                    />
                  </Card>

                  <Card className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">상담노트 기반 요약</h3>
                      <Button
                        size="sm"
                        onClick={() => generateAISummaryMutation.mutate()}
                        disabled={generateAISummaryMutation.isPending}
                        data-testid="button-generate-ai-summary"
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        {note?.aiNoteSummary ? '다시 생성하기' : '요약 생성하기'}
                      </Button>
                    </div>
                    <Textarea
                      readOnly
                      value={note?.aiNoteSummary || "아직 생성된 요약이 없습니다."}
                      className="min-h-[200px] resize-none bg-muted"
                    />
                    {note?.aiSummaryGeneratedAt && (
                      <p className="text-xs text-muted-foreground mt-2">
                        생성 시각: {new Date(note.aiSummaryGeneratedAt).toLocaleString('ko-KR')}
                      </p>
                    )}
                  </Card>
                </div>
              </section>

              <section id="files" className="pt-8 pb-16">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">첨부파일</h2>
                  <Button data-testid="button-add-file">
                    <Upload className="w-4 h-4 mr-2" />
                    파일 추가
                  </Button>
                </div>

                <Card className="p-6">
                  {files.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">첨부된 파일이 없습니다.</div>
                  ) : (
                    <div className="space-y-3">
                      {files.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between p-3 border border-border rounded-md hover-elevate"
                          data-testid={`file-${file.id}`}
                        >
                          <div className="flex-1">
                            <p className="font-medium">{file.fileName}</p>
                            <p className="text-xs text-muted-foreground">
                              {file.fileSize ? `${(file.fileSize / 1024).toFixed(1)} KB` : ''} · {' '}
                              {new Date(file.uploadedAt!).toLocaleDateString('ko-KR')}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="icon">
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </section>
            </div>
          </main>

          {showScrollTop && (
            <Button
              className="fixed bottom-8 right-8 rounded-full w-12 h-12 shadow-lg"
              size="icon"
              onClick={scrollToTop}
              data-testid="button-scroll-top"
            >
              <ChevronUp className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>

      <ConsultationNoteModal
        open={isNoteModalOpen}
        onClose={() => setIsNoteModalOpen(false)}
        note={note}
        onSave={(data) => saveNoteMutation.mutate(data)}
        isSaving={saveNoteMutation.isPending}
      />
    </SidebarProvider>
  );
}
