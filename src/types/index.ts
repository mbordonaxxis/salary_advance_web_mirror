// User and Authentication Types
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company_id?: string;
  funding_id?: string;
  provider_id?: string;
  corporate_partner_id?: string;
  tenant_id?: string;
  avatar?: string;
  created_at: string;
  updated_at: string;
}

export type UserRole = 'ADMIN' | 'COMPANY' | 'FUNDING' | 'PROVIDER' | 'CORPORATE_PARTNER';

// Corporate Partner Types
export interface PartnerMe {
  id: string;
  name: string;
  trade_name?: string;
  cnpj: string;
  bns_id?: number;
  is_active: boolean;
  account_number?: string;
  account_agency?: string;
  bank_code?: string;
  created_at: string;
  updated_at: string;
}

export interface PartnerCompanySummary {
  company_id: string;
  company_name: string;
  company_trade_name?: string;
  company_cnpj: string;
  split_config_id: string;
  partner_percentage: number;
  validity_start: string;
  validity_end?: string;
  is_current: boolean;
}

export interface PartnerSplitTransaction {
  advance_id: string;
  advance_number: number;
  company_id: string;
  company_name: string;
  employee_id: string;
  employee_name: string;
  employee_cpf: string;
  advance_amount: number;
  fee_amount_corporation: number;
  partner_percentage: number;
  partner_amount: number;       // esperado: fee_amount_corporation * percentage / 100
  partner_amount_paid: number;  // efetivamente repassado (de paid_fee_amount_partners)
  status: AdvanceStatus;
  requested_at: string;
  paid_at?: string;
  settled_at?: string;
  split_config_id: string;
}

export interface PartnerStatementSummary {
  total_partner_amount: number;
  total_partner_amount_paid: number;
  total_advances: number;
  average_partner_amount: number;
  average_partner_amount_paid: number;
  period_from?: string;
  period_to?: string;
}

export interface PartnerStatementResponse {
  items: PartnerSplitTransaction[];
  summary: PartnerStatementSummary;
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
  remember?: boolean;
}

export interface AuthResponse {
  token: string;
  refresh_token: string;
  user: User;
  expires_in: number;
}

// Company Types
export interface Company {
  id: string;
  name: string;
  company_code: string;
  trade_name?: string;
  cnpj: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  advance_percentage: number;
  fee_percentage: number;
  payroll_day: number;
  status: 'active' | 'inactive';
  tenant_id: string;
  responsible_name: string;
  responsible_email: string;
  responsible_phone: string;
  responsible_role: string;
  bns_company_id?: string;
  provider_id?: string;
  provider_commission_percentage?: number;
  axxis_fee_percentage?: number;
  uses_telemed?: boolean;
  uses_transit_account?: boolean;
  foundation_date?: string;
  legal_nature?: string;
  business_activity?: string;
  created_at: string;
  updated_at: string;
}

// Funding Types
export interface Funding {
  id: string;
  name: string; // Razão Social
  trade_name?: string; // Nome fantasia
  code: string; // Código
  cnpj?: string; // CNPJ
  email?: string; // Email da empresa
  phone?: string; // Telefone da empresa
  address?: string; // Endereço
  zip_code?: string; // CEP
  city?: string; // Cidade
  state?: string; // Estado
  advance_fee: number;
  status: 'active' | 'inactive';
  responsible_name: string;
  responsible_role: string;
  responsible_email: string;
  responsible_phone: string;
  associated_companies?: AssociatedCompany[];
  created_at: string;
  updated_at: string;
  bns_funding_id?: string;
  foundation_date?: string;
  legal_nature?: string;
  business_activity?: string;
}

export interface AssociatedCompany {
  id: string;
  name: string;
  cnpj: string;
  is_primary: boolean;
  assigned_at: string;
}

// Employee Types
export interface Employee {
  id: string;
  name: string;
  cpf: string;
  email: string;
  phone: string;
  monthly_salary: number;
  employment_status: 'active' | 'inactive' | 'terminated';
  hire_date: string;
  birth_date?: string;
  position?: string;
  department?: string;
  mother_name?: string;
  pix_key?: string;
  bank_account?: string;
  bank_agency?: string;
  bank_code?: string;
  bank_account_type?: string;
  company_id: string;
  conexa_patient_id?: string;
  created_at: string;
  updated_at: string;
}

// Salary Advance Types
export type AdvanceStatus =
  | 'solicitado'
  | 'processando'
  | 'pago'
  | 'parcialmente_liquidado'
  | 'falha'
  | 'liquidado';

export interface SalaryAdvance {
  id: string;
  employee_id: string;
  company_id: string;
  funding_id: string;
  amount: number;
  fee_amount_funding: number;
  fee_amount_company: number;
  fee_amount_corporation: number;
  total_amount: number;
  status: AdvanceStatus;
  requested_at: string;
  paid_at?: string;
  settled_at?: string;
  failed_at?: string;
  approved_at?: string;
  rejected_at?: string;
  due_date: string;
  payroll_deduction_date?: string;
  employee_name: string;
  employee_cpf: string;
  monthly_salary: number;
  advance_percentage: number;
  notes?: string;
  failure_reason?: string;
  rejection_reason?: string;
  transaction_reference?: string;
  created_at?: string;
  updated_at?: string;
}

// CNAB Types
export type CNABStatus = 'uploaded' | 'processing' | 'processed' | 'failed';
export type CNABOperationType = 'payroll' | 'bill_payment';

export interface CNABFile {
  id: string;
  filename: string;
  operation_type: CNABOperationType;
  status: CNABStatus;
  total_records: number;
  processed_records: number;
  failed_records: number;
  created_at: string;
  processed_at?: string;
  uploaded_by_user_name?: string;
  errors?: CNABError[];
}

export interface CNABError {
  line: number;
  field: string;
  message: string;
  severity: 'warning' | 'error';
}

export interface CNABRecord {
  id: string;
  file_id: string;
  line_number: number;
  record_type: string;
  data: Record<string, any>;
  status: 'processed' | 'failed' | 'pending';
  error_message?: string;
}

// Dashboard Types
export interface DashboardStats {
  total_companies?: number;
  total_employees?: number;
  active_advances: number;
  total_volume: number;
  approval_rate: number;
  monthly_volume: number;
  pending_advances?: number;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }[];
}

// API Response Types
export interface APIResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface APIError {
  message: string;
  code?: string;
  field?: string;
  details?: Record<string, string>;
  timestamp: string;
}

// Form Types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'select' | 'textarea' | 'file' | 'checkbox' | 'currency' | 'cpf' | 'cnpj' | 'phone';
  required?: boolean;
  placeholder?: string;
  options?: SelectOption[];
  validation?: ValidationRule[];
}

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ValidationRule {
  type: 'required' | 'email' | 'min' | 'max' | 'pattern' | 'custom';
  value?: any;
  message: string;
}

// Component Types
export interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

export interface MenuItem {
  label: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  children?: MenuItem[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  created_at: string;
}

// Table Types
export interface DataTableColumn<T = any> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface TableAction<T = any> {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick: (row: T) => void;
  variant?: 'default' | 'destructive';
  show?: (row: T) => boolean;
}

// Filter Types
export interface FilterConfig {
  key: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'daterange' | 'number';
  options?: SelectOption[];
  placeholder?: string;
}

export interface FilterState {
  [key: string]: any;
}

export interface AdvanceStats {
  total: number
  pending: number
  approved: number
  completed: number
  rejected: number
  failed: number
  processing: number
  totalAmount: number
  totalFees: number
  averageAmount: number
  approvalRate: number
}

// Upload Types
export interface FileUploadProps {
  accept: string[];
  maxSize: number;
  maxFiles?: number;
  multiple?: boolean;
  onUpload: (files: File[]) => Promise<void>;
  loading?: boolean;
}

export interface UploadResult {
  file: File;
  success: boolean;
  error?: string;
  url?: string;
}

// Layout Types
export interface LayoutProps {
  children: React.ReactNode;
  user: User;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
}

export interface SidebarProps {
  user: User;
  collapsed?: boolean;
  onToggle?: () => void;
}

export interface HeaderProps {
  user: User;
  breadcrumbs: BreadcrumbItem[];
  onLogout: () => void;
}

// State Management Types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface UIState {
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark';
  notifications: Notification[];
}

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type WithTimestamps = {
  created_at: string;
  updated_at: string;
};

export type CreatePayload<T> = Omit<T, 'id' | keyof WithTimestamps>;
export type UpdatePayload<T> = Partial<Omit<T, 'id' | keyof WithTimestamps>>;

// Funding Types
export interface FundingPerformance {
  totalInvested: number;
  totalReturned: number;
  roi: number;
  activeAdvances: number;
  completedAdvances: number;
  defaultRate: number;
  monthlyReturn: number;
  projectedAnnualReturn: number;
}

export interface FundingCompany {
  id: string;
  name: string;
  cnpj: string;
  totalAdvances: number;
  totalAmount: number;
  averageTicket: number;
  defaultRate: number;
  roi: number;
  status: 'active' | 'warning' | 'inactive';
  riskLevel: 'low' | 'medium' | 'high';
  lastAdvance: string;
}

export interface InvestmentHistory {
  id: string;
  date: string;
  amount: number;
  type: 'initial_investment' | 'additional_investment' | 'reinvestment' | 'withdrawal';
  description: string;
  status: 'pending' | 'completed' | 'cancelled';
}

export interface RiskAlert {
  id: string;
  type: 'high_default_rate' | 'unusual_pattern' | 'payment_delay' | 'limit_exceeded';
  severity: 'low' | 'medium' | 'high';
  company_id: string;
  company_name: string;
  message: string;
  created_at: string;
  status: 'active' | 'resolved' | 'dismissed';
}

export interface MonthlyPerformance {
  month: string;
  invested: number;
  returned: number;
  advances: number;
  roi: number;
} 

// Backend API Types
export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  access_token: string
  expires_in: number
  refresh_token: string
  token_type: string
}

export interface UserProfileResponse {
  id: string
  name: string
  email: string
  role: string
  active: boolean
  email_verified: boolean
  entity?: string
  entity_id?: string
  last_login_at?: string
  created_at: string
  updated_at: string
}

export interface CompanyResponseDTO {
  id: string
  name: string
  cnpj: string
  email: string
  address?: string
  city?: string
  state?: string
  zip_code?: string
  phone?: string
  responsible_name: string
  responsible_email: string
  responsible_phone?: string
  responsible_role?: string
  advance_percentage?: number
  fee_percentage?: number
  payroll_day?: number
  status: string
  tenant_id: string
  company_code?: string
  trade_name?: string
  bns_company_id?: string
  onz_account_id?: string
  provider_id?: string
  provider_commission_percentage?: number
  axxis_fee_percentage?: number
  uses_telemed?: boolean
  uses_transit_account?: boolean
  created_at: string
  updated_at: string
}

export interface ListCompanyResponse {
  items: CompanyResponseDTO[]
  page: number
  page_size: number
  total: number
  total_pages: number
}

export interface CompanyCreateDTO {
  name: string
  cnpj: string
  email: string
  responsible_name: string
  responsible_email: string
  address?: string
  city?: string
  state?: string
  zip_code?: string
  phone?: string
  responsible_phone?: string
  responsible_role?: string
  advance_percentage?: number
  fee_percentage?: number
  payroll_day?: number
  uses_telemed?: boolean
  uses_transit_account?: boolean
  create_bns_account?: boolean
}

export interface CompanyUpdateDTO {
  name?: string
  email?: string
  responsible_name?: string
  responsible_email?: string
  address?: string
  city?: string
  state?: string
  zip_code?: string
  phone?: string
  responsible_phone?: string
  responsible_role?: string
  advance_percentage?: number
  fee_percentage?: number
  payroll_day?: number
  status?: 'active' | 'inactive' | 'pending'
  uses_telemed?: boolean
  uses_transit_account?: boolean
}

export interface HTTPError {
  code: number
  message: string
} 

export interface FundingResponseDTO {
  id: string
  name: string
  code: string
  advance_fee: number
  status: string
  onz_client_id: string
  pix_key: string
  created_at: string
  updated_at: string
}

export interface ListFundingResponse {
  items: FundingResponseDTO[]
  page: number
  page_size: number
  total: number
  total_pages: number
}

export interface CreateFundingRequest {
  name: string
  code: string
  advance_fee: number
  onz_client_id: string
  onz_secret: string
  pix_key: string
}

export interface UpdateFundingRequest {
  name?: string
  code?: string
  advance_fee?: number
  onz_client_id?: string
  onz_secret?: string
  pix_key?: string
  status?: 'active' | 'inactive'
} 

export interface EmployeeResponseDTO {
  id: string
  company_id: string
  name: string
  email: string
  cpf: string
  phone?: string
  birth_date: string
  hire_date: string
  department?: string
  position: string
  employment_status: string
  monthly_salary: number
  mother_name?: string
  bank_account: string
  bank_agency: string
  bank_code: string
  bank_account_type: string
  created_at: string
  updated_at: string
  onz_account_id?: string
  onz_onboarding_status: string
  onz_error_message?: string
  onz_retry_count: number
  onz_last_retry_at?: string
  onz_completed_at?: string
  user_id?: string
  onz_client_id?: string
  onz_client_secret?: string
  registration_number?: string
  pix_key?: string
  bns_user_id?: number
  conexa_patient_id?: string
  termination_date?: string
  deleted_at?: string
  onz_client_id_masked?: string
  onz_client_secret_masked?: string
}

export interface ListEmployeeResponse {
  items: EmployeeResponseDTO[]
  page: number
  page_size: number
  total: number
  total_pages: number
}

export interface EmployeeCreateDTO {
  name: string
  email: string
  cpf: string
  phone?: string
  birth_date: string
  hire_date: string
  department?: string
  position: string
  employment_status: string
  monthly_salary: number
  mother_name?: string
  bank_account: string
  bank_agency: string
  bank_code: string
  bank_account_type: string
  onz_client_id?: string
  onz_client_secret?: string
  registration_number?: string
  pix_key?: string
}

export interface EmployeeUpdateDTO {
  name?: string
  email?: string
  phone?: string
  department?: string
  position?: string
  employment_status?: string
  monthly_salary?: number
  mother_name?: string
  bank_account?: string
  bank_agency?: string
  bank_code?: string
  bank_account_type?: 'checking' | 'savings'
  onz_client_id?: string
  onz_client_secret?: string
  registration_number?: string
  pix_key?: string
  active?: boolean
}

// Provider Types
export interface Provider {
  id: string
  name: string
  code: string
  document: string // CNPJ
  email: string
  phone?: string
  address?: string
  city?: string
  state?: string
  zip_code?: string
  bank_code?: string
  bank_name?: string
  agency?: string
  account?: string
  account_type?: string
  bns_provider_id?: string
  foundation_date?: string
  legal_nature?: string
  business_activity?: string
  status: 'active' | 'inactive'
  responsible_name?: string
  responsible_role?: string
  responsible_email?: string
  responsible_phone?: string
  created_at: string
  updated_at: string
}

export interface ProviderResponseDTO {
  id: string
  name: string
  code: string
  document: string
  email: string
  phone?: string
  address?: string
  city?: string
  state?: string
  zip_code?: string
  bank_code?: string
  bank_name?: string
  agency?: string
  account?: string
  account_type?: string
  bns_provider_id?: string
  foundation_date?: string
  legal_nature?: string
  business_activity?: string
  status: string
  responsible_name?: string
  responsible_role?: string
  responsible_email?: string
  responsible_phone?: string
  created_at: string
  updated_at: string
}

export interface ListProviderResponse {
  items: ProviderResponseDTO[]
  page: number
  page_size: number
  total: number
  total_pages: number
}

export interface CreateProviderRequest {
  name: string
  code: string
  document: string
  email: string
  phone?: string
  address?: string
  city?: string
  state?: string
  zip_code?: string
  bank_code?: string
  bank_name?: string
  agency?: string
  account?: string
  account_type?: string
  bns_provider_id?: string
  foundation_date?: string
  legal_nature?: string
  business_activity?: string
  responsible_name?: string
  responsible_role?: string
  responsible_email?: string
  responsible_phone?: string
}

export interface UpdateProviderRequest {
  name?: string
  email?: string
  phone?: string
  address?: string
  city?: string
  state?: string
  zip_code?: string
  bank_code?: string
  bank_name?: string
  agency?: string
  account?: string
  account_type?: string
  responsible_name?: string
  responsible_role?: string
  responsible_email?: string
  responsible_phone?: string
  status?: 'active' | 'inactive'
}

export interface BnsAccount {
  id: number
  accountNumber: string
  agency: string
  balance: number
  status: string
  purpose: string
  createdAt: string
}

export interface BnsPixKey {
  key: string
  keyType: 'CPF' | 'CNPJ' | 'EMAIL' | 'PHONE' | 'EVP'
  status: string
  accountId: number
  createdAt: string
} 