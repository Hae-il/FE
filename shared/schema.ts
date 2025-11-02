import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  email: text("email").notNull(),
  avatar: text("avatar"),
});

export const cases = pgTable("cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseNumber: text("case_number").notNull().unique(),
  caseName: text("case_name").notNull(),
  clientName: text("client_name").notNull(),
  caseType: text("case_type").notNull(),
  status: text("status").notNull(),
  assignedAttorney: text("assigned_attorney"),
  requestedAttorney: text("requested_attorney"),
  opponentInfo: text("opponent_info"),
  engagementDate: timestamp("engagement_date"),
  consultationContent: text("consultation_content"),
  caseBackground: text("case_background"),
  legalIssues: text("legal_issues"),
  nextAction: text("next_action"),
  nextActionDate: timestamp("next_action_date"),
  createdAt: timestamp("created_at").defaultNow(),
  completedDate: timestamp("completed_date"),
});

export const courtDates = pgTable("court_dates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").notNull(),
  date: timestamp("date").notNull(),
  time: text("time").notNull(),
  location: text("location").notNull(),
  type: text("type").notNull(),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  description: text("description").notNull(),
  userId: varchar("user_id"),
  caseId: varchar("case_id"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const CASE_STATUSES = ["미배정", "요청됨", "진행중", "완료"] as const;
export type CaseStatus = typeof CASE_STATUSES[number];

export const insertCaseSchema = createInsertSchema(cases).omit({
  id: true,
  createdAt: true,
});

export const insertCourtDateSchema = createInsertSchema(courtDates).omit({
  id: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  timestamp: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertCase = z.infer<typeof insertCaseSchema>;
export type Case = typeof cases.$inferSelect;
export type InsertCourtDate = z.infer<typeof insertCourtDateSchema>;
export type CourtDate = typeof courtDates.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;

export const consultationReservations = pgTable("consultation_reservations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reservationNumber: text("reservation_number").notNull().unique(),
  clientName: text("client_name").notNull(),
  clientPhone: text("client_phone").notNull(),
  clientEmail: text("client_email"),
  caseType: text("case_type").notNull(),
  requestedDateTime: timestamp("requested_datetime").notNull(),
  assignedAttorney: text("assigned_attorney").notNull(),
  status: text("status").notNull(),
  aiSummary: text("ai_summary"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const consultations = pgTable("consultations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  consultationNumber: text("consultation_number").notNull().unique(),
  reservationId: varchar("reservation_id"),
  caseNumber: text("case_number"),
  clientName: text("client_name").notNull(),
  clientPhone: text("client_phone").notNull(),
  clientEmail: text("client_email"),
  clientAddress: text("client_address"),
  caseType: text("case_type").notNull(),
  incidentDate: timestamp("incident_date"),
  damageLevel: text("damage_level"),
  caseOverview: text("case_overview"),
  consultationDate: timestamp("consultation_date").notNull(),
  assignedAttorney: text("assigned_attorney").notNull(),
  status: text("status").notNull(),
  aiChatbotSummary: text("ai_chatbot_summary"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const consultationNotes = pgTable("consultation_notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  consultationId: varchar("consultation_id").notNull(),
  contentSummary: text("content_summary"),
  legalOpinion: text("legal_opinion"),
  actionPlan: text("action_plan"),
  aiNoteSummary: text("ai_note_summary"),
  aiSummaryGeneratedAt: timestamp("ai_summary_generated_at"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const consultationFiles = pgTable("consultation_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  consultationId: varchar("consultation_id").notNull(),
  fileName: text("file_name").notNull(),
  fileUrl: text("file_url").notNull(),
  fileSize: integer("file_size"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

export const insertConsultationReservationSchema = createInsertSchema(consultationReservations).omit({
  id: true,
  createdAt: true,
});

export const insertConsultationSchema = createInsertSchema(consultations).omit({
  id: true,
  createdAt: true,
});

export const insertConsultationNoteSchema = createInsertSchema(consultationNotes).omit({
  id: true,
  updatedAt: true,
});

export const insertConsultationFileSchema = createInsertSchema(consultationFiles).omit({
  id: true,
  uploadedAt: true,
});

export type InsertConsultationReservation = z.infer<typeof insertConsultationReservationSchema>;
export type ConsultationReservation = typeof consultationReservations.$inferSelect;
export type InsertConsultation = z.infer<typeof insertConsultationSchema>;
export type Consultation = typeof consultations.$inferSelect;
export type InsertConsultationNote = z.infer<typeof insertConsultationNoteSchema>;
export type ConsultationNote = typeof consultationNotes.$inferSelect;
export type InsertConsultationFile = z.infer<typeof insertConsultationFileSchema>;
export type ConsultationFile = typeof consultationFiles.$inferSelect;

export const engagements = pgTable("engagements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseNumber: text("case_number").notNull(),
  clientName: text("client_name").notNull(),
  clientPhone: text("client_phone"),
  clientAddress: text("client_address"),
  caseType: text("case_type"),
  assignedAttorney: text("assigned_attorney").notNull(),
  status: text("status").notNull(),
  paymentDeadline: timestamp("payment_deadline"),
  hasContract: integer("has_contract").notNull().default(0),
  contractUrl: text("contract_url"),
  contractData: text("contract_data"),
  amount: integer("amount"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const settlements = pgTable("settlements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseNumber: text("case_number").notNull(),
  clientName: text("client_name").notNull(),
  clientPhone: text("client_phone"),
  clientAddress: text("client_address"),
  caseType: text("case_type"),
  assignedAttorney: text("assigned_attorney").notNull(),
  status: text("status").notNull(),
  paymentDeadline: timestamp("payment_deadline"),
  hasDocument: integer("has_document").notNull().default(0),
  documentUrl: text("document_url"),
  documentData: text("document_data"),
  amount: integer("amount"),
  engagementId: varchar("engagement_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEngagementSchema = createInsertSchema(engagements).omit({
  id: true,
  createdAt: true,
});

export const insertSettlementSchema = createInsertSchema(settlements).omit({
  id: true,
  createdAt: true,
});

export type InsertEngagement = z.infer<typeof insertEngagementSchema>;
export type Engagement = typeof engagements.$inferSelect;
export type InsertSettlement = z.infer<typeof insertSettlementSchema>;
export type Settlement = typeof settlements.$inferSelect;

export const complaints = pgTable("complaints", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").notNull(),
  plaintiffName: text("plaintiff_name").notNull(),
  plaintiffIdNumber: text("plaintiff_id_number"),
  plaintiffAddress: text("plaintiff_address"),
  plaintiffPhone: text("plaintiff_phone"),
  defendantName: text("defendant_name").notNull(),
  defendantIdNumber: text("defendant_id_number"),
  defendantAddress: text("defendant_address"),
  defendantPhone: text("defendant_phone"),
  defendantDeliveryAddress: text("defendant_delivery_address"),
  claimAmount: text("claim_amount").notNull(),
  claimDetails: text("claim_details").notNull(),
  incidentDetails: text("incident_details").notNull(),
  damageDetails: text("damage_details").notNull(),
  damageCalculation: text("damage_calculation").notNull(),
  liabilityBasis: text("liability_basis").notNull(),
  evidenceList: text("evidence_list"),
  attachmentsList: text("attachments_list"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const caseDocuments = pgTable("case_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").notNull(),
  documentType: text("document_type").notNull(),
  fileName: text("file_name").notNull(),
  fileUrl: text("file_url").notNull(),
  fileSize: integer("file_size"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

export const insertComplaintSchema = createInsertSchema(complaints).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const closureReports = pgTable("closure_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").notNull().unique(),
  
  // 섹션 2: 사건 개요
  caseBackground: text("case_background"),
  legalIssuesSummary: text("legal_issues_summary"),
  
  // 섹션 3: 사건 진행결과
  progressResult: text("progress_result"),
  
  // 섹션 4: 판결요지/결과요약
  judgmentSummary: text("judgment_summary"),
  judgmentKeyPoints: text("judgment_key_points"),
  awardedAmount: integer("awarded_amount"),
  judgmentAttachment: text("judgment_attachment"),
  
  // 섹션 5: 의뢰인통보 및 사후조치
  clientCommunication: text("client_communication"),
  followUpActions: text("follow_up_actions"),
  
  // 섹션 6: 회계 및 비용정산
  financialSettlement: text("financial_settlement"),
  totalCost: integer("total_cost"),
  
  // 섹션 7: 사건 처리평가(내부용)
  internalEvaluation: text("internal_evaluation"),
  
  // 섹션 8: 첨부 서류목록
  attachmentsList: text("attachments_list"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertCaseDocumentSchema = createInsertSchema(caseDocuments).omit({
  id: true,
  uploadedAt: true,
});

export const insertClosureReportSchema = createInsertSchema(closureReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertComplaint = z.infer<typeof insertComplaintSchema>;
export type Complaint = typeof complaints.$inferSelect;
export type InsertCaseDocument = z.infer<typeof insertCaseDocumentSchema>;
export type CaseDocument = typeof caseDocuments.$inferSelect;
export type InsertClosureReport = z.infer<typeof insertClosureReportSchema>;
export type ClosureReport = typeof closureReports.$inferSelect;
