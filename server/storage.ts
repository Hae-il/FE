import { 
  type User, 
  type InsertUser,
  type Case,
  type InsertCase,
  CASE_STATUSES,
  type ConsultationReservation,
  type InsertConsultationReservation,
  type Consultation,
  type InsertConsultation,
  type ConsultationNote,
  type InsertConsultationNote,
  type ConsultationFile,
  type InsertConsultationFile,
  type Engagement,
  type InsertEngagement,
  type Settlement,
  type InsertSettlement
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getCases(): Promise<Case[]>;
  getCase(id: string): Promise<Case | undefined>;
  createCase(caseData: InsertCase): Promise<Case>;
  updateCaseStatus(id: string, status: string): Promise<Case | undefined>;
  updateCase(id: string, updates: Partial<InsertCase>): Promise<Case | undefined>;
  
  getConsultationReservations(): Promise<ConsultationReservation[]>;
  getConsultationReservation(id: string): Promise<ConsultationReservation | undefined>;
  createConsultationReservation(reservation: InsertConsultationReservation): Promise<ConsultationReservation>;
  updateConsultationReservationStatus(id: string, status: string): Promise<ConsultationReservation | undefined>;
  
  getConsultations(): Promise<Consultation[]>;
  getConsultation(id: string): Promise<Consultation | undefined>;
  createConsultation(consultation: InsertConsultation): Promise<Consultation>;
  updateConsultationStatus(id: string, status: string): Promise<Consultation | undefined>;
  
  getConsultationNote(consultationId: string): Promise<ConsultationNote | undefined>;
  createOrUpdateConsultationNote(note: InsertConsultationNote): Promise<ConsultationNote>;
  
  getConsultationFiles(consultationId: string): Promise<ConsultationFile[]>;
  createConsultationFile(file: InsertConsultationFile): Promise<ConsultationFile>;
  deleteConsultationFile(id: string): Promise<boolean>;
  
  getEngagements(): Promise<Engagement[]>;
  getEngagement(id: string): Promise<Engagement | undefined>;
  createEngagement(engagement: InsertEngagement): Promise<Engagement>;
  updateEngagementStatus(id: string, status: string): Promise<Engagement | undefined>;
  updateEngagementContract(id: string, contractData: string, paymentDeadline?: Date): Promise<Engagement | undefined>;
  
  getSettlements(): Promise<Settlement[]>;
  getSettlement(id: string): Promise<Settlement | undefined>;
  createSettlement(settlement: InsertSettlement): Promise<Settlement>;
  updateSettlementStatus(id: string, status: string): Promise<Settlement | undefined>;
  updateSettlementDocument(id: string, documentData: string, paymentDeadline?: Date): Promise<Settlement | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private cases: Map<string, Case>;
  private consultationReservations: Map<string, ConsultationReservation>;
  private consultations: Map<string, Consultation>;
  private consultationNotes: Map<string, ConsultationNote>;
  private consultationFiles: Map<string, ConsultationFile>;
  private engagements: Map<string, Engagement>;
  private settlements: Map<string, Settlement>;

  constructor() {
    this.users = new Map();
    this.cases = new Map();
    this.consultationReservations = new Map();
    this.consultations = new Map();
    this.consultationNotes = new Map();
    this.consultationFiles = new Map();
    this.engagements = new Map();
    this.settlements = new Map();
    this.seedData();
  }

  private seedData() {
    // TODO: remove mock functionality - Seed mock consultation reservations
    const mockReservations: ConsultationReservation[] = [
      {
        id: "rsv-1",
        reservationNumber: "RSV-00124",
        clientName: "이철수",
        clientPhone: "010-1234-5678",
        clientEmail: "chulsoo@example.com",
        caseType: "차량 대 차량 사고",
        requestedDateTime: new Date("2025-11-05T14:00:00"),
        assignedAttorney: "김변호사",
        status: "대기중",
        aiSummary: "AI 챗봇 상담 요약: 고객은 차량 대 차량 사고로 인한 피해를 입었습니다. 사고 발생일은 2025-10-28이며, 상대방 과실로 인한 사고입니다. 목과 허리에 통증이 있으며 병원 치료를 받고 있습니다.",
        createdAt: new Date("2025-10-30T10:00:00"),
      },
      {
        id: "rsv-2",
        reservationNumber: "RSV-00125",
        clientName: "박영희",
        clientPhone: "010-9876-5432",
        clientEmail: "younghee@example.com",
        caseType: "보행자 사고",
        requestedDateTime: new Date("2025-11-06T10:00:00"),
        assignedAttorney: "이변호사",
        status: "대기중",
        aiSummary: "AI 챗봇 상담 요약: 횡단보도에서 보행 중 차량에 충격을 받았습니다. 다리 골절로 수술을 받았으며 현재 입원 중입니다.",
        createdAt: new Date("2025-10-29T15:30:00"),
      },
    ];

    mockReservations.forEach(r => this.consultationReservations.set(r.id, r));

    // TODO: remove mock functionality - Seed mock consultations
    const mockConsultations: Consultation[] = [
      {
        id: "con-1",
        consultationNumber: "CON-00125",
        reservationId: null,
        caseNumber: "2024-045",
        clientName: "정민수",
        clientPhone: "010-5555-6666",
        clientEmail: "minsu@example.com",
        clientAddress: "서울시 강남구 테헤란로 123",
        caseType: "차량 대 차량 사고",
        incidentDate: new Date("2025-10-20"),
        damageLevel: "중상",
        caseOverview: "신호대기 중 후방 추돌 사고. 목 부위 통증 및 허리 디스크 진단.",
        consultationDate: new Date("2025-11-01T14:00:00"),
        assignedAttorney: "김변호사",
        status: "진행중",
        aiChatbotSummary: "신호대기 중 후방 추돌로 인한 상해. 목과 허리 통증 호소. 병원 진단서 확보 필요.",
        createdAt: new Date("2025-10-28T09:00:00"),
      },
      {
        id: "con-2",
        consultationNumber: "CON-00126",
        reservationId: null,
        caseNumber: null,
        clientName: "최유진",
        clientPhone: "010-7777-8888",
        clientEmail: "yujin@example.com",
        clientAddress: "서울시 서초구 반포대로 456",
        caseType: "오토바이 사고",
        incidentDate: new Date("2025-10-25"),
        damageLevel: "경상",
        caseOverview: "우회전 차량과 직진 오토바이 충돌. 팔 찰과상 및 타박상.",
        consultationDate: new Date("2025-11-03T10:00:00"),
        assignedAttorney: "박변호사",
        status: "대기중",
        aiChatbotSummary: "우회전 차량 미확인으로 인한 사고. 팔 부위 찰과상. 경찰 조서 작성 완료.",
        createdAt: new Date("2025-10-29T11:00:00"),
      },
    ];

    mockConsultations.forEach(c => this.consultations.set(c.id, c));

    // TODO: remove mock functionality - Seed mock consultation note
    const mockNote: ConsultationNote = {
      id: "note-1",
      consultationId: "con-1",
      contentSummary: "의뢰인은 신호 대기 중 후방 추돌 사고를 당했으며, 목과 허리 부위에 통증을 호소하고 있습니다.",
      legalOpinion: "상대방의 전방주시의무 위반으로 100% 과실이 인정될 가능성이 높습니다. 치료비 및 위자료 청구가 가능합니다.",
      actionPlan: "1. 병원 진단서 및 치료비 영수증 수집\n2. 사고 현장 사진 확보\n3. 보험사와 합의 협상 진행",
      aiNoteSummary: null,
      aiSummaryGeneratedAt: null,
      updatedAt: new Date("2025-11-01T15:00:00"),
    };

    this.consultationNotes.set(mockNote.id, mockNote);
    
    // TODO: remove mock functionality - Seed mock engagements
    const mockEngagements: Engagement[] = [
      {
        id: "eng-1",
        caseNumber: "2024-045",
        clientName: "정민수",
        clientPhone: "010-5555-6666",
        clientAddress: "서울시 강남구 테헤란로 123",
        caseType: "차량 대 차량 사고",
        assignedAttorney: "김변호사",
        status: "입금 완료",
        paymentDeadline: new Date("2025-11-10T23:59:59"),
        hasContract: 1,
        contractUrl: "/documents/engagement-2024-045.pdf",
        contractData: null,
        amount: 5000000,
        createdAt: new Date("2025-10-28T09:00:00"),
      },
      {
        id: "eng-2",
        caseNumber: "2024-048",
        clientName: "이영희",
        clientPhone: "010-1111-2222",
        clientAddress: "서울시 서초구 서초대로 456",
        caseType: "보행자 사고",
        assignedAttorney: "박변호사",
        status: "입금 대기",
        paymentDeadline: null,
        hasContract: 0,
        contractUrl: null,
        contractData: null,
        amount: 3000000,
        createdAt: new Date("2025-10-30T14:00:00"),
      },
      {
        id: "eng-3",
        caseNumber: "2024-052",
        clientName: "김철수",
        clientPhone: "010-3333-4444",
        clientAddress: "서울시 송파구 올림픽로 789",
        caseType: "오토바이 사고",
        assignedAttorney: "이변호사",
        status: "입금 대기",
        paymentDeadline: new Date("2025-11-08T23:59:59"),
        hasContract: 1,
        contractUrl: "/documents/engagement-2024-052.pdf",
        contractData: null,
        amount: 4000000,
        createdAt: new Date("2025-11-01T10:00:00"),
      },
    ];

    mockEngagements.forEach(e => this.engagements.set(e.id, e));

    // TODO: remove mock functionality - Seed mock settlements
    const mockSettlements: Settlement[] = [
      {
        id: "stl-1",
        caseNumber: "2024-030",
        clientName: "박민수",
        clientPhone: "010-6666-7777",
        clientAddress: "서울시 용산구 이태원로 111",
        caseType: "차량 대 차량 사고",
        assignedAttorney: "김변호사",
        status: "입금 완료",
        paymentDeadline: new Date("2025-11-05T23:59:59"),
        hasDocument: 1,
        documentUrl: "/documents/settlement-2024-030.pdf",
        documentData: null,
        amount: 8000000,
        engagementId: "eng-1",
        createdAt: new Date("2025-10-25T09:00:00"),
      },
      {
        id: "stl-2",
        caseNumber: "2024-035",
        clientName: "최지영",
        clientPhone: "010-8888-9999",
        clientAddress: "서울시 마포구 마포대로 222",
        caseType: "보행자 사고",
        assignedAttorney: "박변호사",
        status: "입금 대기",
        paymentDeadline: null,
        hasDocument: 0,
        documentUrl: null,
        documentData: null,
        amount: 6000000,
        engagementId: "eng-2",
        createdAt: new Date("2025-10-28T11:00:00"),
      },
      {
        id: "stl-3",
        caseNumber: "2024-040",
        clientName: "강현우",
        clientPhone: "010-1212-3434",
        clientAddress: "서울시 강동구 천호대로 333",
        caseType: "오토바이 사고",
        assignedAttorney: "이변호사",
        status: "입금 대기",
        paymentDeadline: new Date("2025-11-20T23:59:59"),
        hasDocument: 1,
        documentUrl: "/documents/settlement-2024-040.pdf",
        documentData: null,
        amount: 12000000,
        engagementId: "eng-3",
        createdAt: new Date("2025-11-02T15:00:00"),
      },
    ];

    mockSettlements.forEach(s => this.settlements.set(s.id, s));

    // TODO: remove mock functionality - Seed mock cases
    const mockCases: Case[] = [
      {
        id: "case-1",
        caseNumber: "2024-101",
        clientName: "홍길동",
        caseType: "차량 대 차량 사고",
        status: "미배정",
        assignedAttorney: "미배정",
        nextAction: "변호사 배정 필요",
        nextActionDate: new Date("2025-11-08T10:00:00"),
        createdAt: new Date("2025-11-01T09:00:00"),
      },
      {
        id: "case-2",
        caseNumber: "2024-102",
        clientName: "김서연",
        caseType: "보행자 사고",
        status: "미배정",
        assignedAttorney: "미배정",
        nextAction: "사건 검토 후 배정",
        nextActionDate: new Date("2025-11-09T14:00:00"),
        createdAt: new Date("2025-11-02T11:00:00"),
      },
      {
        id: "case-3",
        caseNumber: "2024-103",
        clientName: "이준호",
        caseType: "오토바이 사고",
        status: "요청됨",
        assignedAttorney: "김변호사",
        nextAction: "초기 상담 일정 조율",
        nextActionDate: new Date("2025-11-10T10:00:00"),
        createdAt: new Date("2025-11-03T10:00:00"),
      },
      {
        id: "case-4",
        caseNumber: "2024-104",
        clientName: "박지은",
        caseType: "차량 대 보행자 사고",
        status: "요청됨",
        assignedAttorney: "박변호사",
        nextAction: "사고 현장 조사",
        nextActionDate: new Date("2025-11-11T09:00:00"),
        createdAt: new Date("2025-11-03T15:00:00"),
      },
      {
        id: "case-5",
        caseNumber: "2024-105",
        clientName: "정우진",
        caseType: "차량 대 차량 사고",
        status: "진행중",
        assignedAttorney: "김변호사",
        nextAction: "보험사 협상",
        nextActionDate: new Date("2025-11-12T14:00:00"),
        createdAt: new Date("2025-10-28T09:00:00"),
      },
      {
        id: "case-6",
        caseNumber: "2024-106",
        clientName: "최민지",
        caseType: "보행자 사고",
        status: "진행중",
        assignedAttorney: "이변호사",
        nextAction: "재판 준비",
        nextActionDate: new Date("2025-11-15T10:00:00"),
        createdAt: new Date("2025-10-25T11:00:00"),
      },
      {
        id: "case-7",
        caseNumber: "2024-107",
        clientName: "강태현",
        caseType: "오토바이 사고",
        status: "진행중",
        assignedAttorney: "박변호사",
        nextAction: "증거 자료 수집",
        nextActionDate: new Date("2025-11-13T11:00:00"),
        createdAt: new Date("2025-10-30T14:00:00"),
      },
      {
        id: "case-8",
        caseNumber: "2024-108",
        clientName: "윤서아",
        caseType: "차량 대 차량 사고",
        status: "완료",
        assignedAttorney: "김변호사",
        nextAction: null,
        nextActionDate: null,
        createdAt: new Date("2025-09-15T09:00:00"),
      },
      {
        id: "case-9",
        caseNumber: "2024-109",
        clientName: "조현우",
        caseType: "보행자 사고",
        status: "완료",
        assignedAttorney: "이변호사",
        nextAction: null,
        nextActionDate: null,
        createdAt: new Date("2025-09-20T10:00:00"),
      },
    ];

    mockCases.forEach(c => this.cases.set(c.id, c));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, avatar: insertUser.avatar ?? null };
    this.users.set(id, user);
    return user;
  }

  async getCases(): Promise<Case[]> {
    return Array.from(this.cases.values())
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getCase(id: string): Promise<Case | undefined> {
    return this.cases.get(id);
  }

  async createCase(caseData: InsertCase): Promise<Case> {
    // Use default status only if undefined or null (not for empty string)
    const status = caseData.status ?? "미배정";
    
    if (!CASE_STATUSES.includes(status as any)) {
      throw new Error(`Invalid case status: ${status}. Must be one of: ${CASE_STATUSES.join(", ")}`);
    }
    
    const id = randomUUID();
    const newCase: Case = {
      ...caseData,
      status,
      id,
      nextAction: caseData.nextAction ?? null,
      nextActionDate: caseData.nextActionDate ?? null,
      createdAt: new Date(),
    };
    this.cases.set(id, newCase);
    return newCase;
  }

  async updateCaseStatus(id: string, status: string): Promise<Case | undefined> {
    if (!CASE_STATUSES.includes(status as any)) {
      throw new Error(`Invalid case status: ${status}. Must be one of: ${CASE_STATUSES.join(", ")}`);
    }
    
    const caseItem = this.cases.get(id);
    if (!caseItem) return undefined;
    
    caseItem.status = status;
    this.cases.set(id, caseItem);
    return caseItem;
  }

  async updateCase(id: string, updates: Partial<InsertCase>): Promise<Case | undefined> {
    // Validate status if it's being updated
    if (updates.status !== undefined && !CASE_STATUSES.includes(updates.status as any)) {
      throw new Error(`Invalid case status: ${updates.status}. Must be one of: ${CASE_STATUSES.join(", ")}`);
    }
    
    const caseItem = this.cases.get(id);
    if (!caseItem) return undefined;
    
    const updated: Case = {
      ...caseItem,
      ...updates,
    };
    this.cases.set(id, updated);
    return updated;
  }

  async getConsultationReservations(): Promise<ConsultationReservation[]> {
    return Array.from(this.consultationReservations.values())
      .filter(r => r.status === "대기중")
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getConsultationReservation(id: string): Promise<ConsultationReservation | undefined> {
    return this.consultationReservations.get(id);
  }

  async createConsultationReservation(reservation: InsertConsultationReservation): Promise<ConsultationReservation> {
    const id = randomUUID();
    const newReservation: ConsultationReservation = {
      ...reservation,
      id,
      clientEmail: reservation.clientEmail ?? null,
      aiSummary: reservation.aiSummary ?? null,
      createdAt: new Date(),
    };
    this.consultationReservations.set(id, newReservation);
    return newReservation;
  }

  async updateConsultationReservationStatus(id: string, status: string): Promise<ConsultationReservation | undefined> {
    const reservation = this.consultationReservations.get(id);
    if (!reservation) return undefined;
    
    reservation.status = status;
    this.consultationReservations.set(id, reservation);
    return reservation;
  }

  async getConsultations(): Promise<Consultation[]> {
    return Array.from(this.consultations.values())
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getConsultation(id: string): Promise<Consultation | undefined> {
    return this.consultations.get(id);
  }

  async createConsultation(consultation: InsertConsultation): Promise<Consultation> {
    const id = randomUUID();
    const newConsultation: Consultation = {
      ...consultation,
      id,
      clientEmail: consultation.clientEmail ?? null,
      clientAddress: consultation.clientAddress ?? null,
      reservationId: consultation.reservationId ?? null,
      caseNumber: consultation.caseNumber ?? null,
      incidentDate: consultation.incidentDate ?? null,
      damageLevel: consultation.damageLevel ?? null,
      caseOverview: consultation.caseOverview ?? null,
      aiChatbotSummary: consultation.aiChatbotSummary ?? null,
      createdAt: new Date(),
    };
    this.consultations.set(id, newConsultation);
    return newConsultation;
  }

  async updateConsultationStatus(id: string, status: string): Promise<Consultation | undefined> {
    const consultation = this.consultations.get(id);
    if (!consultation) return undefined;
    
    consultation.status = status;
    this.consultations.set(id, consultation);
    return consultation;
  }

  async getConsultationNote(consultationId: string): Promise<ConsultationNote | undefined> {
    return Array.from(this.consultationNotes.values()).find(
      note => note.consultationId === consultationId
    );
  }

  async createOrUpdateConsultationNote(note: InsertConsultationNote): Promise<ConsultationNote> {
    const existing = await this.getConsultationNote(note.consultationId);
    
    if (existing) {
      const updated: ConsultationNote = {
        ...existing,
        ...note,
        updatedAt: new Date(),
      };
      this.consultationNotes.set(existing.id, updated);
      return updated;
    }
    
    const id = randomUUID();
    const newNote: ConsultationNote = {
      ...note,
      id,
      contentSummary: note.contentSummary ?? null,
      legalOpinion: note.legalOpinion ?? null,
      actionPlan: note.actionPlan ?? null,
      aiNoteSummary: note.aiNoteSummary ?? null,
      aiSummaryGeneratedAt: note.aiSummaryGeneratedAt ?? null,
      updatedAt: new Date(),
    };
    this.consultationNotes.set(id, newNote);
    return newNote;
  }

  async getConsultationFiles(consultationId: string): Promise<ConsultationFile[]> {
    return Array.from(this.consultationFiles.values())
      .filter(file => file.consultationId === consultationId)
      .sort((a, b) => b.uploadedAt!.getTime() - a.uploadedAt!.getTime());
  }

  async createConsultationFile(file: InsertConsultationFile): Promise<ConsultationFile> {
    const id = randomUUID();
    const newFile: ConsultationFile = {
      ...file,
      id,
      fileSize: file.fileSize ?? null,
      uploadedAt: new Date(),
    };
    this.consultationFiles.set(id, newFile);
    return newFile;
  }

  async deleteConsultationFile(id: string): Promise<boolean> {
    return this.consultationFiles.delete(id);
  }

  async getEngagements(): Promise<Engagement[]> {
    return Array.from(this.engagements.values())
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getEngagement(id: string): Promise<Engagement | undefined> {
    return this.engagements.get(id);
  }

  async createEngagement(engagement: InsertEngagement): Promise<Engagement> {
    const id = randomUUID();
    const newEngagement: Engagement = {
      ...engagement,
      id,
      clientPhone: engagement.clientPhone ?? null,
      clientAddress: engagement.clientAddress ?? null,
      caseType: engagement.caseType ?? null,
      paymentDeadline: engagement.paymentDeadline ?? null,
      hasContract: engagement.hasContract ?? 0,
      contractUrl: engagement.contractUrl ?? null,
      contractData: engagement.contractData ?? null,
      amount: engagement.amount ?? null,
      createdAt: new Date(),
    };
    this.engagements.set(id, newEngagement);
    return newEngagement;
  }

  async updateEngagementStatus(id: string, status: string): Promise<Engagement | undefined> {
    const engagement = this.engagements.get(id);
    if (!engagement) return undefined;
    
    engagement.status = status;
    this.engagements.set(id, engagement);
    return engagement;
  }

  async updateEngagementContract(id: string, contractData: string, paymentDeadline?: Date): Promise<Engagement | undefined> {
    const engagement = this.engagements.get(id);
    if (!engagement) return undefined;
    
    engagement.contractData = contractData;
    engagement.hasContract = 1;
    if (paymentDeadline) {
      engagement.paymentDeadline = paymentDeadline;
    }
    this.engagements.set(id, engagement);
    return engagement;
  }

  async getSettlements(): Promise<Settlement[]> {
    return Array.from(this.settlements.values())
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getSettlement(id: string): Promise<Settlement | undefined> {
    return this.settlements.get(id);
  }

  async createSettlement(settlement: InsertSettlement): Promise<Settlement> {
    const id = randomUUID();
    const newSettlement: Settlement = {
      ...settlement,
      id,
      clientPhone: settlement.clientPhone ?? null,
      clientAddress: settlement.clientAddress ?? null,
      caseType: settlement.caseType ?? null,
      paymentDeadline: settlement.paymentDeadline ?? null,
      hasDocument: settlement.hasDocument ?? 0,
      documentUrl: settlement.documentUrl ?? null,
      documentData: settlement.documentData ?? null,
      amount: settlement.amount ?? null,
      engagementId: settlement.engagementId ?? null,
      createdAt: new Date(),
    };
    this.settlements.set(id, newSettlement);
    return newSettlement;
  }

  async updateSettlementStatus(id: string, status: string): Promise<Settlement | undefined> {
    const settlement = this.settlements.get(id);
    if (!settlement) return undefined;
    
    settlement.status = status;
    this.settlements.set(id, settlement);
    return settlement;
  }

  async updateSettlementDocument(id: string, documentData: string, paymentDeadline?: Date): Promise<Settlement | undefined> {
    const settlement = this.settlements.get(id);
    if (!settlement) return undefined;
    
    settlement.documentData = documentData;
    settlement.hasDocument = 1;
    if (paymentDeadline) {
      settlement.paymentDeadline = paymentDeadline;
    }
    this.settlements.set(id, settlement);
    return settlement;
  }
}

export const storage = new MemStorage();
