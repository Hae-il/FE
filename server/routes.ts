import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertCaseSchema, 
  CASE_STATUSES,
  insertComplaintSchema,
  insertCaseDocumentSchema,
  insertCourtDateSchema,
  insertClosureReportSchema
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Case status validation using shared constants
  const caseStatusSchema = z.enum(CASE_STATUSES);
  // Create case schema with optional status for POST endpoint
  const createCaseSchema = insertCaseSchema.extend({
    status: z.string().optional(),
  }).strict();

  // Cases
  app.get("/api/cases", async (req, res) => {
    const cases = await storage.getCases();
    res.json(cases);
  });

  app.get("/api/cases/:id", async (req, res) => {
    const caseItem = await storage.getCase(req.params.id);
    if (!caseItem) {
      return res.status(404).json({ error: "Case not found" });
    }
    res.json(caseItem);
  });

  app.post("/api/cases", async (req, res) => {
    try {
      const validated = createCaseSchema.parse(req.body);
      // Use default status only if undefined or null (not for empty string)
      const status = validated.status ?? "미배정";
      // Validate status is one of allowed values
      caseStatusSchema.parse(status);
      const newCase = await storage.createCase({ ...validated, status });
      res.json(newCase);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid case data", details: error.errors });
      }
      throw error;
    }
  });

  app.patch("/api/cases/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const validatedStatus = caseStatusSchema.parse(status);
      const updated = await storage.updateCaseStatus(req.params.id, validatedStatus);
      if (!updated) {
        return res.status(404).json({ error: "Case not found" });
      }
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid status value", details: error.errors });
      }
      throw error;
    }
  });

  app.patch("/api/cases/:id", async (req, res) => {
    try {
      const validated = insertCaseSchema.partial().strict().parse(req.body);
      // If status is being updated, validate it
      if (validated.status !== undefined) {
        caseStatusSchema.parse(validated.status);
      }
      const updated = await storage.updateCase(req.params.id, validated);
      if (!updated) {
        return res.status(404).json({ error: "Case not found" });
      }
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid case data", details: error.errors });
      }
      throw error;
    }
  });

  app.post("/api/cases/:id/assign", async (req, res) => {
    try {
      const { attorney } = req.body;
      if (!attorney || typeof attorney !== "string") {
        return res.status(400).json({ error: "Attorney name is required" });
      }
      const updated = await storage.assignCaseToAttorney(req.params.id, attorney);
      if (!updated) {
        return res.status(404).json({ error: "Case not found" });
      }
      res.json(updated);
    } catch (error) {
      if (error instanceof Error) {
        return res.status(400).json({ error: error.message });
      }
      throw error;
    }
  });

  app.post("/api/cases/:id/approve-assignment", async (req, res) => {
    try {
      const updated = await storage.approveAssignment(req.params.id);
      if (!updated) {
        return res.status(404).json({ error: "Case not found" });
      }
      res.json(updated);
    } catch (error) {
      if (error instanceof Error) {
        return res.status(400).json({ error: error.message });
      }
      throw error;
    }
  });

  app.post("/api/cases/:id/reject-assignment", async (req, res) => {
    try {
      const updated = await storage.rejectAssignment(req.params.id);
      if (!updated) {
        return res.status(404).json({ error: "Case not found" });
      }
      res.json(updated);
    } catch (error) {
      if (error instanceof Error) {
        return res.status(400).json({ error: error.message });
      }
      throw error;
    }
  });

  // Consultation Reservations
  app.get("/api/consultation-reservations", async (req, res) => {
    const reservations = await storage.getConsultationReservations();
    res.json(reservations);
  });

  app.get("/api/consultation-reservations/:id", async (req, res) => {
    const reservation = await storage.getConsultationReservation(req.params.id);
    if (!reservation) {
      return res.status(404).json({ error: "Reservation not found" });
    }
    res.json(reservation);
  });

  app.post("/api/consultation-reservations/:id/approve", async (req, res) => {
    const reservation = await storage.getConsultationReservation(req.params.id);
    if (!reservation) {
      return res.status(404).json({ error: "Reservation not found" });
    }

    // Update reservation status
    await storage.updateConsultationReservationStatus(req.params.id, "승인됨");

    // Create new consultation
    const consultation = await storage.createConsultation({
      consultationNumber: `CON-${Date.now().toString().slice(-5)}`,
      reservationId: req.params.id,
      caseNumber: null,
      clientName: reservation.clientName,
      clientPhone: reservation.clientPhone,
      clientEmail: reservation.clientEmail ?? null,
      clientAddress: null,
      caseType: reservation.caseType,
      incidentDate: null,
      damageLevel: null,
      caseOverview: null,
      consultationDate: reservation.requestedDateTime,
      assignedAttorney: reservation.assignedAttorney,
      status: "대기중",
      aiChatbotSummary: reservation.aiSummary ?? null,
    });

    res.json({ reservation, consultation });
  });

  app.post("/api/consultation-reservations/:id/reject", async (req, res) => {
    const updated = await storage.updateConsultationReservationStatus(req.params.id, "거절됨");
    if (!updated) {
      return res.status(404).json({ error: "Reservation not found" });
    }
    res.json(updated);
  });

  // Consultations
  app.get("/api/consultations", async (req, res) => {
    const consultations = await storage.getConsultations();
    res.json(consultations);
  });

  app.get("/api/consultations/:id", async (req, res) => {
    const consultation = await storage.getConsultation(req.params.id);
    if (!consultation) {
      return res.status(404).json({ error: "Consultation not found" });
    }
    res.json(consultation);
  });

  app.patch("/api/consultations/:id/status", async (req, res) => {
    const { status } = req.body;
    const updated = await storage.updateConsultationStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ error: "Consultation not found" });
    }
    res.json(updated);
  });

  // Consultation Notes
  app.get("/api/consultations/:consultationId/note", async (req, res) => {
    const note = await storage.getConsultationNote(req.params.consultationId);
    res.json(note || null);
  });

  app.post("/api/consultations/:consultationId/note", async (req, res) => {
    const note = await storage.createOrUpdateConsultationNote({
      consultationId: req.params.consultationId,
      ...req.body,
    });
    res.json(note);
  });

  app.post("/api/consultations/:consultationId/note/generate-ai-summary", async (req, res) => {
    // TODO: remove mock functionality - Simulate AI summary generation
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const aiSummary = "AI가 생성한 상담노트 요약입니다. 의뢰인의 사건 개요와 법률적 판단을 종합하여 핵심 내용을 정리했습니다. 향후 대응 계획에 따라 진행하시기 바랍니다.";
    
    const note = await storage.createOrUpdateConsultationNote({
      consultationId: req.params.consultationId,
      aiNoteSummary: aiSummary,
      aiSummaryGeneratedAt: new Date(),
    });
    
    res.json(note);
  });

  // Consultation Files
  app.get("/api/consultations/:consultationId/files", async (req, res) => {
    const files = await storage.getConsultationFiles(req.params.consultationId);
    res.json(files);
  });

  app.post("/api/consultations/:consultationId/files", async (req, res) => {
    const file = await storage.createConsultationFile({
      consultationId: req.params.consultationId,
      ...req.body,
    });
    res.json(file);
  });

  app.delete("/api/consultations/:consultationId/files/:fileId", async (req, res) => {
    const deleted = await storage.deleteConsultationFile(req.params.fileId);
    if (!deleted) {
      return res.status(404).json({ error: "File not found" });
    }
    res.json({ success: true });
  });

  // Engagements
  app.get("/api/engagements", async (req, res) => {
    const engagements = await storage.getEngagements();
    res.json(engagements);
  });

  app.get("/api/engagements/:id", async (req, res) => {
    const engagement = await storage.getEngagement(req.params.id);
    if (!engagement) {
      return res.status(404).json({ error: "Engagement not found" });
    }
    res.json(engagement);
  });

  app.post("/api/engagements", async (req, res) => {
    const engagement = await storage.createEngagement(req.body);
    res.json(engagement);
  });

  app.patch("/api/engagements/:id/status", async (req, res) => {
    const { status } = req.body;
    const updated = await storage.updateEngagementStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ error: "Engagement not found" });
    }
    res.json(updated);
  });

  app.post("/api/engagements/:id/contract", async (req, res) => {
    const { contractData, paymentDeadline } = req.body;
    const updated = await storage.updateEngagementContract(
      req.params.id,
      contractData,
      paymentDeadline ? new Date(paymentDeadline) : undefined
    );
    if (!updated) {
      return res.status(404).json({ error: "Engagement not found" });
    }
    res.json(updated);
  });

  app.get("/api/engagements/:id/contract", async (req, res) => {
    const engagement = await storage.getEngagement(req.params.id);
    if (!engagement) {
      return res.status(404).json({ error: "Engagement not found" });
    }
    if (!engagement.contractData) {
      return res.status(404).json({ error: "Contract not found" });
    }
    res.json({
      contractData: engagement.contractData,
      hasContract: engagement.hasContract,
      paymentDeadline: engagement.paymentDeadline,
    });
  });

  // Settlements
  app.get("/api/settlements", async (req, res) => {
    const settlements = await storage.getSettlements();
    res.json(settlements);
  });

  app.get("/api/settlements/:id", async (req, res) => {
    const settlement = await storage.getSettlement(req.params.id);
    if (!settlement) {
      return res.status(404).json({ error: "Settlement not found" });
    }
    res.json(settlement);
  });

  app.post("/api/settlements", async (req, res) => {
    const settlement = await storage.createSettlement(req.body);
    res.json(settlement);
  });

  app.patch("/api/settlements/:id/status", async (req, res) => {
    const { status } = req.body;
    const updated = await storage.updateSettlementStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ error: "Settlement not found" });
    }
    res.json(updated);
  });

  app.post("/api/settlements/:id/document", async (req, res) => {
    const { documentData, paymentDeadline } = req.body;
    const updated = await storage.updateSettlementDocument(
      req.params.id,
      documentData,
      paymentDeadline ? new Date(paymentDeadline) : undefined
    );
    if (!updated) {
      return res.status(404).json({ error: "Settlement not found" });
    }
    res.json(updated);
  });

  app.get("/api/settlements/:id/document", async (req, res) => {
    const settlement = await storage.getSettlement(req.params.id);
    if (!settlement) {
      return res.status(404).json({ error: "Settlement not found" });
    }
    if (!settlement.documentData) {
      return res.status(404).json({ error: "Document not found" });
    }
    res.json({
      documentData: settlement.documentData,
      hasDocument: settlement.hasDocument,
      paymentDeadline: settlement.paymentDeadline,
    });
  });

  // Complaints
  app.get("/api/cases/:caseId/complaint", async (req, res) => {
    const complaint = await storage.getComplaint(req.params.caseId);
    if (!complaint) {
      return res.status(404).json({ error: "Complaint not found" });
    }
    res.json(complaint);
  });

  app.post("/api/cases/:caseId/complaint", async (req, res) => {
    try {
      const validated = insertComplaintSchema.parse({
        ...req.body,
        caseId: req.params.caseId,
      });
      const complaint = await storage.createOrUpdateComplaint(validated);
      res.json(complaint);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid complaint data", details: error.errors });
      }
      throw error;
    }
  });

  // Case Documents
  app.get("/api/cases/:caseId/documents", async (req, res) => {
    const documents = await storage.getCaseDocuments(req.params.caseId);
    res.json(documents);
  });

  app.post("/api/cases/:caseId/documents", async (req, res) => {
    try {
      const validated = insertCaseDocumentSchema.parse({
        ...req.body,
        caseId: req.params.caseId,
      });
      const document = await storage.createCaseDocument(validated);
      res.json(document);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid document data", details: error.errors });
      }
      throw error;
    }
  });

  app.delete("/api/cases/documents/:id", async (req, res) => {
    const deleted = await storage.deleteCaseDocument(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Document not found" });
    }
    res.json({ success: true });
  });

  // Court Dates
  app.get("/api/cases/:caseId/court-dates", async (req, res) => {
    const courtDates = await storage.getCourtDatesByCaseId(req.params.caseId);
    res.json(courtDates);
  });

  app.post("/api/cases/:caseId/court-dates", async (req, res) => {
    try {
      const validated = insertCourtDateSchema.parse({
        ...req.body,
        caseId: req.params.caseId,
      });
      const courtDate = await storage.createCourtDate(validated);
      res.json(courtDate);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid court date data", details: error.errors });
      }
      throw error;
    }
  });

  app.delete("/api/cases/court-dates/:id", async (req, res) => {
    const deleted = await storage.deleteCourtDate(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Court date not found" });
    }
    res.json({ success: true });
  });

  // Closure Reports
  app.get("/api/cases/:caseId/closure-report", async (req, res) => {
    const report = await storage.getClosureReport(req.params.caseId);
    if (!report) {
      return res.status(404).json({ error: "Closure report not found" });
    }
    res.json(report);
  });

  app.post("/api/cases/:caseId/closure-report", async (req, res) => {
    try {
      const validated = insertClosureReportSchema.parse({
        ...req.body,
        caseId: req.params.caseId,
      });
      const report = await storage.createOrUpdateClosureReport(validated);
      
      // 종결보고서 작성 시 사건 상태를 "완료"로 자동 업데이트
      await storage.updateCaseStatus(req.params.caseId, "완료");
      
      res.json(report);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid closure report data", details: error.errors });
      }
      throw error;
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
