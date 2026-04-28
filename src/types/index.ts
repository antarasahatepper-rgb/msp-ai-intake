export type Category =
  | 'Email'
  | 'Network'
  | 'Hardware'
  | 'Software'
  | 'Access'
  | 'Security'
  | 'Backup'
  | 'Server'
  | 'Managed Service Alert'
  | 'Needs Review';

export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type Confidence = 'High' | 'Medium' | 'Low';
export type SLARisk = 'Low' | 'Medium' | 'High';
export type TicketStatus = 'New' | 'In Progress' | 'Resolved' | 'Pending';

export type Flag =
  | 'Human Review Required'
  | 'Possible Duplicate'
  | 'Low Confidence'
  | 'Missing Info'
  | 'Security Alert'
  | 'Ready for Triage'
  | 'Needs Review'
  | 'SLA Risk';

export type SortOption =
  | 'newest'
  | 'oldest'
  | 'priority-high'
  | 'sla-high'
  | 'completeness-low'
  | 'confidence-low'
  | 'company-az';

export type StatusFilter =
  | 'All'
  | 'Ready for Triage'
  | 'Needs Review'
  | 'Human Review Required'
  | 'Possible Duplicate';

export type CompletenessFilter = 'All' | 'Complete' | 'Incomplete' | 'Below 80%';
export type SourceFilter = 'All' | 'Portal' | 'Mock Existing';

export interface DispatcherFilterState {
  search: string;
  status: StatusFilter;
  category: 'All' | Category;
  priority: 'All' | Priority;
  slaRisk: 'All' | SLARisk;
  source: SourceFilter;
  completeness: CompletenessFilter;
  sortBy: SortOption;
}

export interface DuplicateWarning {
  ticketId: string;
  title: string;
  status: TicketStatus;
  similarity: string;
  reportedAt: string;
}

export interface ClarificationQuestion {
  id: string;
  question: string;
  answer: string;
}

export interface FieldExplanation {
  summary: string;
  category: string;
  priority: string;
  impact: string;
}

export interface AnalysisResult {
  summary: string;
  category: Category;
  priority: Priority;
  impact: string;
  affectedUserOrDevice: string;
  confidence: Confidence;
  explanations: FieldExplanation;
  missingFields: string[];
  clarificationQuestions: ClarificationQuestion[];
  duplicateWarning: DuplicateWarning | null;
  flags: Flag[];
  completenessBefore: number;
  completenessAfter: number;
  slaRisk: SLARisk;
  suggestedNextAction: string;
}

export interface IntakeFormData {
  company: string;
  requesterName: string;
  requesterEmail: string;
  description: string;
}

export interface SubmittedTicket {
  id: string;
  createdAt: string;
  company: string;
  requesterName: string;
  requesterEmail: string;
  rawDescription: string;
  analysis: AnalysisResult;
  clarificationAnswers: ClarificationQuestion[];
  finalSummary: string;
  finalCategory: Category;
  finalPriority: Priority;
  finalImpact: string;
  finalAffectedUserOrDevice: string;
  summaryAccepted: boolean;
  categoryAccepted: boolean;
  priorityAccepted: boolean;
  duplicateDecision: 'continue' | 'reference' | 'add-note' | null;
  source: 'Portal';
  dispatcherStatus?: 'Ready for Triage' | 'Needs Review' | 'Flagged as Duplicate' | null;
}

export interface MockTicket {
  id: string;
  title: string;
  status: TicketStatus;
  reportedAt: string;
  company: string;
  category: Category;
  priority: Priority;
}
