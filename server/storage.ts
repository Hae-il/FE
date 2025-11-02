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
  type InsertSettlement,
  type Complaint,
  type InsertComplaint,
  type CaseDocument,
  type InsertCaseDocument,
  type CourtDate,
  type InsertCourtDate,
  type ClosureReport,
  type InsertClosureReport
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
  assignCaseToAttorney(id: string, attorney: string): Promise<Case | undefined>;
  approveAssignment(id: string): Promise<Case | undefined>;
  rejectAssignment(id: string): Promise<Case | undefined>;
  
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
  
  getComplaint(caseId: string): Promise<Complaint | undefined>;
  createOrUpdateComplaint(complaint: InsertComplaint): Promise<Complaint>;
  
  getCaseDocuments(caseId: string): Promise<CaseDocument[]>;
  createCaseDocument(document: InsertCaseDocument): Promise<CaseDocument>;
  deleteCaseDocument(id: string): Promise<boolean>;
  
  getCourtDatesByCaseId(caseId: string): Promise<CourtDate[]>;
  
  getClosureReport(caseId: string): Promise<ClosureReport | undefined>;
  createOrUpdateClosureReport(report: InsertClosureReport): Promise<ClosureReport>;
  createCourtDate(courtDate: InsertCourtDate): Promise<CourtDate>;
  deleteCourtDate(id: string): Promise<boolean>;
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
  private complaints: Map<string, Complaint>;
  private caseDocuments: Map<string, CaseDocument>;
  private closureReports: Map<string, ClosureReport>;
  private courtDates: Map<string, CourtDate>;

  constructor() {
    this.users = new Map();
    this.cases = new Map();
    this.consultationReservations = new Map();
    this.consultations = new Map();
    this.consultationNotes = new Map();
    this.consultationFiles = new Map();
    this.engagements = new Map();
    this.settlements = new Map();
    this.complaints = new Map();
    this.caseDocuments = new Map();
    this.closureReports = new Map();
    this.courtDates = new Map();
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
        assignedAttorney: "김민준",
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
        assignedAttorney: "이서연",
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
        assignedAttorney: "김민준",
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
        assignedAttorney: "박지민",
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
        assignedAttorney: "김민준",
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
        assignedAttorney: "박지민",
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
        assignedAttorney: "이서연",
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
        assignedAttorney: "김민준",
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
        assignedAttorney: "박지민",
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
        assignedAttorney: "이서연",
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
        caseName: "홍길동 교통사고 사건",
        clientName: "홍길동",
        caseType: "차량 대 차량 사고",
        status: "미배정",
        assignedAttorney: null,
        requestedAttorney: null,
        opponentInfo: "김철수 (가해자), 현대해상 보험 가입",
        engagementDate: new Date("2025-11-01T09:00:00"),
        consultationContent: "상담 변호사: 박지민. 교통사고 발생 후 목과 허리 통증으로 병원 치료 중. 상대방 과실 80% 주장. 보험사와의 합의 과정에서 법적 조력 필요.",
        caseBackground: "2025년 10월 25일 서울 강남구 테헤란로 교차로에서 신호 대기 중 후방 추돌 사고 발생. 피해 차량(의뢰인): 2023년식 K5, 가해 차량: 2021년식 소나타. 사고 당시 가해자가 스마트폰 사용 중이었으며, 블랙박스 영상 확보. 의뢰인은 사고 직후 목과 허리 통증으로 인근 병원 방문, 경추 및 요추 염좌 진단. 현재까지 2주간 물리치료 진행 중. 차량 수리비 약 350만원 산정.",
        legalIssues: "1) 과실비율: 가해자 100% vs 피해자 0% (블랙박스 영상 근거)\n2) 손해배상 범위: 차량 수리비, 치료비, 휴업손해, 위자료 산정\n3) 보험사 합의 금액의 적정성 검토",
        nextAction: "변호사 배정 필요",
        nextActionDate: new Date("2025-11-08T10:00:00"),
        createdAt: new Date("2025-11-01T09:00:00"),
        completedDate: null,
      },
      {
        id: "case-2",
        caseNumber: "2024-102",
        caseName: "김서연 보행자 사고 손해배상",
        clientName: "김서연",
        caseType: "보행자 사고",
        status: "미배정",
        assignedAttorney: null,
        requestedAttorney: null,
        opponentInfo: "이영수 (운전자), 삼성화재 보험 가입",
        engagementDate: new Date("2025-11-02T11:00:00"),
        consultationContent: "상담 변호사: 김민준. 횡단보도를 건너던 중 우회전 차량에 의해 사고 발생. 우측 다리 골절로 수술 진행. 향후 6개월 이상 치료 예상.",
        caseBackground: "2025년 10월 28일 오후 6시경 서울 송파구 잠실역 인근 횡단보도에서 보행 신호에 따라 건너던 중 우회전하는 SUV 차량에 충격. 의뢰인은 우측 경골 골절 진단을 받아 응급 수술 시행. 현재 입원 치료 중이며, 향후 재활 치료 필요. 사고 현장 CCTV 영상 확보. 의뢰인은 프리랜서 디자이너로 활동 중이었으나 사고로 인해 업무 중단 상태.",
        legalIssues: "1) 과실비율: 운전자의 보행자 보호 의무 위반\n2) 손해배상: 치료비, 입원비, 수술비, 장기 휴업손해, 위자료\n3) 후유장해 발생 가능성 및 추가 보상",
        nextAction: "사건 검토 후 배정",
        nextActionDate: new Date("2025-11-09T14:00:00"),
        createdAt: new Date("2025-11-02T11:00:00"),
        completedDate: null,
      },
      {
        id: "case-3",
        caseNumber: "2024-103",
        caseName: "이준호 오토바이 사고 소송",
        clientName: "이준호",
        caseType: "오토바이 사고",
        status: "요청됨",
        assignedAttorney: null,
        requestedAttorney: "김민준",
        opponentInfo: "박민수 (승용차 운전자), DB손해보험 가입",
        engagementDate: new Date("2025-11-03T10:00:00"),
        consultationContent: "상담 변호사: 이서연. 배달 업무 중 교차로에서 승용차와 충돌. 왼쪽 어깨 골절 및 오토바이 전손. 보험사 합의 금액 불만족.",
        caseBackground: "2025년 10월 30일 저녁 배달 업무 중 서울 마포구 교차로에서 신호 위반 차량과 충돌. 의뢰인은 왼쪽 어깨 골절로 수술 받음. 오토바이는 전손 처리. 가해 차량 운전자는 신호 위반 인정하나 보험사는 과실 30%를 주장. 의뢰인은 배달 라이더로 생계 유지 중이었으나 사고로 3개월 이상 업무 불가 상태.",
        legalIssues: "1) 신호 위반에 따른 과실 인정\n2) 오토바이 전손에 따른 재산 피해\n3) 장기 휴업에 따른 소득 손실 보상",
        nextAction: "초기 상담 일정 조율",
        nextActionDate: new Date("2025-11-10T10:00:00"),
        createdAt: new Date("2025-11-03T10:00:00"),
        completedDate: null,
      },
      {
        id: "case-4",
        caseNumber: "2024-104",
        caseName: "박지은 차대보행자 사고",
        clientName: "박지은",
        caseType: "차량 대 보행자 사고",
        status: "요청됨",
        assignedAttorney: null,
        requestedAttorney: "박지민",
        opponentInfo: "정수영 (운전자), 메리츠화재 보험 가입",
        engagementDate: new Date("2025-11-03T15:00:00"),
        consultationContent: "상담 변호사: 박지민. 주차장에서 후진하는 차량에 부딪혀 허리 부상. 보험사 과실 분쟁 중.",
        caseBackground: "2025년 10월 31일 아파트 지하 주차장에서 보행 중 후진하는 차량에 충격당함. 요추 염좌 진단받고 치료 중. 가해자는 보행자를 보지 못했다고 진술. 주차장 CCTV로 사고 경위 확인 가능.",
        legalIssues: "1) 주차장 내 보행자 보호 의무\n2) 후진 시 안전 확인 의무 위반\n3) 치료비 및 휴업손해 산정",
        nextAction: "사고 현장 조사",
        nextActionDate: new Date("2025-11-11T09:00:00"),
        createdAt: new Date("2025-11-03T15:00:00"),
        completedDate: null,
      },
      {
        id: "case-5",
        caseNumber: "2024-105",
        caseName: "정우진 추돌 사고 배상",
        clientName: "정우진",
        caseType: "차량 대 차량 사고",
        status: "진행중",
        assignedAttorney: "김민준",
        requestedAttorney: null,
        opponentInfo: "최영희 (가해자), 현대해상 보험",
        engagementDate: new Date("2025-10-28T09:00:00"),
        consultationContent: "상담 완료 후 사건 진행 중",
        caseBackground: "고속도로 정체 구간에서 연쇄 추돌 사고 발생. 앞차량과의 간격 미확보로 인한 3중 추돌.",
        legalIssues: "1) 연쇄 추돌 사고의 과실 배분\n2) 복수 가해자의 책임 범위\n3) 차량 수리비 및 치료비 청구",
        nextAction: "보험사 협상",
        nextActionDate: new Date("2025-11-12T14:00:00"),
        createdAt: new Date("2025-10-28T09:00:00"),
        completedDate: null,
      },
      {
        id: "case-6",
        caseNumber: "2024-106",
        caseName: "최민지 보행자 사고 소송",
        clientName: "최민지",
        caseType: "보행자 사고",
        status: "진행중",
        assignedAttorney: "이서연",
        requestedAttorney: null,
        opponentInfo: "강동호 (운전자), KB손해보험",
        engagementDate: new Date("2025-10-25T11:00:00"),
        consultationContent: "상담 완료 후 사건 진행 중",
        caseBackground: "인도 보행 중 주차 차량이 갑자기 출발하며 충돌. 우측 발목 골절 진단.",
        legalIssues: "1) 주정차 차량 출발 시 안전 의무\n2) 보행자 우선 원칙\n3) 치료비 및 후유장해 보상",
        nextAction: "재판 준비",
        nextActionDate: new Date("2025-11-15T10:00:00"),
        createdAt: new Date("2025-10-25T11:00:00"),
        completedDate: null,
      },
      {
        id: "case-7",
        caseNumber: "2024-107",
        caseName: "강태현 오토바이 사고",
        clientName: "강태현",
        caseType: "오토바이 사고",
        status: "진행중",
        assignedAttorney: "박지민",
        requestedAttorney: null,
        opponentInfo: "윤지호 (차량 운전자), 롯데손해보험",
        engagementDate: new Date("2025-10-30T14:00:00"),
        consultationContent: "상담 완료 후 사건 진행 중",
        caseBackground: "교차로 좌회전 중 직진 차량과 충돌. 다리 골절 및 오토바이 반파.",
        legalIssues: "1) 교차로 통행 우선권\n2) 오토바이 수리비 및 치료비\n3) 장기 치료에 따른 휴업 손해",
        nextAction: "증거 자료 수집",
        nextActionDate: new Date("2025-11-13T11:00:00"),
        createdAt: new Date("2025-10-30T14:00:00"),
        completedDate: null,
      },
      {
        id: "case-8",
        caseNumber: "2024-108",
        caseName: "윤서아 사고 합의 완료",
        clientName: "윤서아",
        caseType: "차량 대 차량 사고",
        status: "완료",
        assignedAttorney: "김민준",
        requestedAttorney: null,
        opponentInfo: "합의 완료",
        engagementDate: new Date("2025-09-15T09:00:00"),
        consultationContent: "합의금 수령 완료",
        caseBackground: "측면 충돌 사고 발생, 보험사 협의 완료.",
        legalIssues: "합의 완료",
        nextAction: null,
        nextActionDate: null,
        createdAt: new Date("2025-09-15T09:00:00"),
        completedDate: new Date("2025-10-15T16:00:00"),
      },
      {
        id: "case-9",
        caseNumber: "2024-109",
        caseName: "조현우 보행자 사고 종결",
        clientName: "조현우",
        caseType: "보행자 사고",
        status: "완료",
        assignedAttorney: "이서연",
        requestedAttorney: null,
        opponentInfo: "합의 완료",
        engagementDate: new Date("2025-09-20T10:00:00"),
        consultationContent: "치료 완료 및 합의금 수령",
        caseBackground: "횡단보도 사고, 치료 종결 후 합의.",
        legalIssues: "합의 완료",
        nextAction: null,
        nextActionDate: null,
        createdAt: new Date("2025-09-20T10:00:00"),
        completedDate: new Date("2025-10-20T14:30:00"),
      },
    ];

    mockCases.forEach(c => this.cases.set(c.id, c));

    // TODO: remove mock functionality - Seed mock court dates for in-progress cases
    const mockCourtDates: CourtDate[] = [
      {
        id: "court-1",
        caseId: "case-5",
        date: new Date("2025-11-15T10:00:00"),
        time: "10:00",
        location: "서울중앙지방법원 3층 302호",
        type: "1차 변론기일",
      },
      {
        id: "court-2",
        caseId: "case-5",
        date: new Date("2025-12-05T14:00:00"),
        time: "14:00",
        location: "서울중앙지방법원 3층 302호",
        type: "2차 변론기일",
      },
      {
        id: "court-3",
        caseId: "case-6",
        date: new Date("2025-11-20T11:00:00"),
        time: "11:00",
        location: "서울동부지방법원 2층 205호",
        type: "1차 변론기일",
      },
      {
        id: "court-4",
        caseId: "case-6",
        date: new Date("2025-12-10T10:30:00"),
        time: "10:30",
        location: "서울동부지방법원 2층 205호",
        type: "2차 변론기일",
      },
      {
        id: "court-5",
        caseId: "case-7",
        date: new Date("2025-11-18T15:00:00"),
        time: "15:00",
        location: "서울서부지방법원 4층 405호",
        type: "1차 변론기일",
      },
    ];

    mockCourtDates.forEach(d => this.courtDates.set(d.id, d));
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
      assignedAttorney: caseData.assignedAttorney ?? null,
      requestedAttorney: caseData.requestedAttorney ?? null,
      opponentInfo: caseData.opponentInfo ?? null,
      engagementDate: caseData.engagementDate ?? null,
      consultationContent: caseData.consultationContent ?? null,
      caseBackground: caseData.caseBackground ?? null,
      legalIssues: caseData.legalIssues ?? null,
      nextAction: caseData.nextAction ?? null,
      nextActionDate: caseData.nextActionDate ?? null,
      createdAt: new Date(),
      completedDate: null,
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
    
    // 사건 상태가 "완료"로 변경될 때 완료일 설정
    if (status === "완료" && !caseItem.completedDate) {
      caseItem.completedDate = new Date();
    }
    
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

  async assignCaseToAttorney(id: string, attorney: string): Promise<Case | undefined> {
    const caseItem = this.cases.get(id);
    if (!caseItem) return undefined;
    
    // 미배정 사건만 배정 요청 가능
    if (caseItem.status !== "미배정") {
      throw new Error("Only unassigned cases can be assigned to attorneys");
    }
    
    caseItem.requestedAttorney = attorney;
    caseItem.status = "요청됨";
    this.cases.set(id, caseItem);
    return caseItem;
  }

  async approveAssignment(id: string): Promise<Case | undefined> {
    const caseItem = this.cases.get(id);
    if (!caseItem) return undefined;
    
    // 요청됨 상태의 사건만 승인 가능
    if (caseItem.status !== "요청됨") {
      throw new Error("Only requested cases can be approved");
    }
    
    if (!caseItem.requestedAttorney) {
      throw new Error("No attorney requested for this case");
    }
    
    caseItem.assignedAttorney = caseItem.requestedAttorney;
    caseItem.requestedAttorney = null;
    caseItem.status = "진행중";
    this.cases.set(id, caseItem);
    return caseItem;
  }

  async rejectAssignment(id: string): Promise<Case | undefined> {
    const caseItem = this.cases.get(id);
    if (!caseItem) return undefined;
    
    // 요청됨 상태의 사건만 거절 가능
    if (caseItem.status !== "요청됨") {
      throw new Error("Only requested cases can be rejected");
    }
    
    caseItem.requestedAttorney = null;
    caseItem.status = "미배정";
    this.cases.set(id, caseItem);
    return caseItem;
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

  async getComplaint(caseId: string): Promise<Complaint | undefined> {
    return Array.from(this.complaints.values()).find(c => c.caseId === caseId);
  }

  async createOrUpdateComplaint(complaint: InsertComplaint): Promise<Complaint> {
    const existing = await this.getComplaint(complaint.caseId);
    
    if (existing) {
      const updated: Complaint = {
        ...existing,
        ...complaint,
        updatedAt: new Date(),
      };
      this.complaints.set(existing.id, updated);
      return updated;
    }
    
    const id = randomUUID();
    const newComplaint: Complaint = {
      ...complaint,
      id,
      plaintiffIdNumber: complaint.plaintiffIdNumber ?? null,
      plaintiffAddress: complaint.plaintiffAddress ?? null,
      plaintiffPhone: complaint.plaintiffPhone ?? null,
      defendantIdNumber: complaint.defendantIdNumber ?? null,
      defendantAddress: complaint.defendantAddress ?? null,
      defendantPhone: complaint.defendantPhone ?? null,
      defendantDeliveryAddress: complaint.defendantDeliveryAddress ?? null,
      evidenceList: complaint.evidenceList ?? null,
      attachmentsList: complaint.attachmentsList ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.complaints.set(id, newComplaint);
    return newComplaint;
  }

  async getCaseDocuments(caseId: string): Promise<CaseDocument[]> {
    return Array.from(this.caseDocuments.values())
      .filter(d => d.caseId === caseId)
      .sort((a, b) => b.uploadedAt!.getTime() - a.uploadedAt!.getTime());
  }

  async createCaseDocument(document: InsertCaseDocument): Promise<CaseDocument> {
    const id = randomUUID();
    const newDocument: CaseDocument = {
      ...document,
      id,
      fileSize: document.fileSize ?? null,
      uploadedAt: new Date(),
    };
    this.caseDocuments.set(id, newDocument);
    return newDocument;
  }

  async deleteCaseDocument(id: string): Promise<boolean> {
    return this.caseDocuments.delete(id);
  }

  async getCourtDatesByCaseId(caseId: string): Promise<CourtDate[]> {
    return Array.from(this.courtDates.values())
      .filter(d => d.caseId === caseId)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  async createCourtDate(courtDate: InsertCourtDate): Promise<CourtDate> {
    const id = randomUUID();
    const newCourtDate: CourtDate = {
      ...courtDate,
      id,
    };
    this.courtDates.set(id, newCourtDate);
    return newCourtDate;
  }

  async deleteCourtDate(id: string): Promise<boolean> {
    return this.courtDates.delete(id);
  }

  async getClosureReport(caseId: string): Promise<ClosureReport | undefined> {
    return Array.from(this.closureReports.values()).find(r => r.caseId === caseId);
  }

  async createOrUpdateClosureReport(report: InsertClosureReport): Promise<ClosureReport> {
    const existing = await this.getClosureReport(report.caseId);
    
    if (existing) {
      const updated: ClosureReport = {
        ...existing,
        ...report,
        updatedAt: new Date(),
      };
      this.closureReports.set(existing.id, updated);
      return updated;
    }
    
    const id = randomUUID();
    const newReport: ClosureReport = {
      id,
      caseId: report.caseId,
      caseBackground: report.caseBackground ?? null,
      legalIssuesSummary: report.legalIssuesSummary ?? null,
      progressResult: report.progressResult ?? null,
      judgmentSummary: report.judgmentSummary ?? null,
      judgmentKeyPoints: report.judgmentKeyPoints ?? null,
      awardedAmount: report.awardedAmount ?? null,
      judgmentAttachment: report.judgmentAttachment ?? null,
      clientCommunication: report.clientCommunication ?? null,
      followUpActions: report.followUpActions ?? null,
      financialSettlement: report.financialSettlement ?? null,
      totalCost: report.totalCost ?? null,
      internalEvaluation: report.internalEvaluation ?? null,
      attachmentsList: report.attachmentsList ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.closureReports.set(id, newReport);
    return newReport;
  }
}

export const storage = new MemStorage();
