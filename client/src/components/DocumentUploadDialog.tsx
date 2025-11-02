import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertCaseDocumentSchema, type CaseDocument } from "@shared/schema";
import { Trash2, FileText } from "lucide-react";

const documentFormSchema = insertCaseDocumentSchema.omit({ caseId: true });

type DocumentFormData = z.infer<typeof documentFormSchema>;

interface DocumentUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseId: string;
}

const DOCUMENT_TYPES = [
  "답변서",
  "준비서면",
  "증거자료",
  "판결문",
  "기타",
] as const;

export function DocumentUploadDialog({
  open,
  onOpenChange,
  caseId,
}: DocumentUploadDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<DocumentFormData>({
    resolver: zodResolver(documentFormSchema),
    defaultValues: {
      documentType: "",
      fileName: "",
      fileUrl: "",
      fileSize: undefined,
    },
  });

  const { data: documents = [], isLoading } = useQuery<CaseDocument[]>({
    queryKey: ["/api/cases", caseId, "documents"],
    queryFn: async () => {
      const response = await fetch(`/api/case-documents?caseId=${caseId}`);
      if (!response.ok) {
        if (response.status === 404) return [];
        throw new Error("Failed to fetch documents");
      }
      return response.json();
    },
    enabled: open && Boolean(caseId),
  });

  const uploadDocument = useMutation({
    mutationFn: async (data: DocumentFormData) => {
      return await apiRequest("POST", "/api/case-documents", {
        ...data,
        caseId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases", caseId, "documents"] });
      toast({
        title: "문서 업로드 완료",
        description: "문서가 성공적으로 업로드되었습니다. 계속해서 문서를 추가하거나 삭제할 수 있습니다.",
      });
      // 폼 초기화하여 다음 문서 업로드 준비
      form.reset({
        documentType: "",
        fileName: "",
        fileUrl: "",
        fileSize: undefined,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "오류",
        description: error.message || "문서 업로드 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const deleteDocument = useMutation({
    mutationFn: async (documentId: string) => {
      return await apiRequest("DELETE", `/api/case-documents/${documentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases", caseId, "documents"] });
      toast({
        title: "문서 삭제 완료",
        description: "문서가 성공적으로 삭제되었습니다.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "오류",
        description: error.message || "문서 삭제 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: DocumentFormData) => {
    setIsSubmitting(true);
    try {
      await uploadDocument.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>소송 문서 관리</DialogTitle>
          <DialogDescription>
            사건에 관련된 문서를 업로드하고 관리합니다.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* 문서 업로드 폼 */}
          <div className="border rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4">문서 업로드</h3>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="documentType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>문서 유형 *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger data-testid="select-document-type">
                              <SelectValue placeholder="문서 유형 선택" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {DOCUMENT_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="fileName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>파일명 *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="예: 답변서_2024.pdf"
                            data-testid="input-file-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="fileUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>파일 URL *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="파일이 저장된 URL을 입력하세요"
                          data-testid="input-file-url"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="fileSize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>파일 크기 (bytes)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          value={field.value || ""}
                          onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                          placeholder="예: 1024000"
                          data-testid="input-file-size"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    data-testid="button-upload-document"
                  >
                    {isSubmitting ? "업로드 중..." : "업로드"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>

          {/* 업로드된 문서 목록 */}
          <div className="border rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4">업로드된 문서</h3>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                문서 목록을 불러오는 중...
              </div>
            ) : documents.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                업로드된 문서가 없습니다.
              </div>
            ) : (
              <div className="space-y-2">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
                    data-testid={`document-item-${doc.id}`}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div className="flex-1">
                        <div className="font-medium" data-testid={`document-name-${doc.id}`}>
                          {doc.fileName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {doc.documentType}
                          {doc.fileSize && ` • ${(doc.fileSize / 1024).toFixed(1)} KB`}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(doc.fileUrl, "_blank")}
                        data-testid={`button-view-${doc.id}`}
                      >
                        보기
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteDocument.mutate(doc.id)}
                        disabled={deleteDocument.isPending}
                        data-testid={`button-delete-${doc.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-close"
          >
            닫기
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
