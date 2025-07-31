# Portal de Administração - Sistema de Adiantamento Salarial
## Prompt Completo para Desenvolvimento Frontend

### 🎯 **VISÃO GERAL DO PROJETO**

Desenvolver um portal web administrativo para o **Sistema de Adiantamento Salarial da AxxisPay**, que permite às empresas oferecerem adiantamentos de salário aos funcionários de forma segura e automatizada.

**Tecnologias Backend:**
- API REST em Go (Clean Architecture)
- PostgreSQL com 39 migrações
- JWT Authentication
- Sistema Multi-tenant
- Kafka para processamento assíncrono

**Usuários do Portal:**
- **ADMIN (AxxisPay)**: Gestão de companies e fundings (sem acesso aos dados internos das empresas)
- **COMPANY**: Gestão de funcionários, upload CNAB e adiantamentos da própria empresa
- **FUNDING**: Visualização de investimentos e performance

**⚠️ IMPORTANTE - Separação de Responsabilidades:**
- **ADMIN**: Apenas gestão cadastral de companies/fundings e métricas agregadas
- **COMPANY**: Todas as operações internas (funcionários, CNAB, adiantamentos)
- **FUNDING**: Apenas visualização de dados de investimento

---

### 🏗️ **ARQUITETURA E STACK TECNOLÓGICA**

**Frontend Recomendado:**
- **Framework**: Next.js 14+ (App Router)
- **Linguagem**: TypeScript
- **Styling**: Tailwind CSS + Shadcn/ui
- **Estado**: Zustand ou React Query
- **Autenticação**: NextAuth.js ou implementação custom JWT
- **Gráficos**: Chart.js ou Recharts
- **Tabelas**: TanStack Table
- **Upload**: React Dropzone
- **Validação**: Zod + React Hook Form

**Estrutura de Diretórios Sugerida:**
```
src/
├── app/                    # Next.js App Router
├── components/             # Componentes reutilizáveis
├── lib/                   # Utilitários e configurações
├── hooks/                 # Custom hooks
├── types/                 # Definições TypeScript
├── services/              # Chamadas de API
└── stores/                # Gerenciamento de estado
```

---

### 🔐 **SISTEMA DE AUTENTICAÇÃO E AUTORIZAÇÃO**

#### **Roles e Permissões:**

1. **ADMIN (AxxisPay)**
   - **NÃO tem acesso total ao sistema**
   - **NÃO precisa enviar X-Tenant-ID** nas requisições
   - **Responsabilidades limitadas a:**
     - Gestão de companies (CRUD)
     - Gestão de fundings (CRUD)
     - Dashboard com métricas agregadas e filtros por empresa/funding
     - Visualização de relatórios consolidados
     - Configurações do sistema
   - **NÃO pode:**
     - Fazer upload de CNAB (exclusivo da empresa)
     - Cadastrar/editar funcionários (exclusivo da empresa)
     - Acessar dados internos das empresas diretamente
     - Gerenciar adiantamentos individuais

2. **COMPANY**
   - Acesso apenas aos próprios dados (tenant isolation)
   - **Obrigatório enviar X-Tenant-ID** no header
   - **Responsabilidades:**
     - Gestão de funcionários (CRUD)
     - Upload de CNAB (cadastro e pagamento)
     - Gestão de adiantamentos dos próprios funcionários
     - Dashboard da própria empresa
     - Relatórios internos da empresa

3. **FUNDING**
   - Visualização de dados de investimentos
   - Dashboard filtrado por companies financiadas
   - Edição de dados próprios
   - Relatórios de performance de investimentos

#### **Headers por Role:**
```typescript
// ADMIN - Sem tenant, filtragem via parâmetros
headers: {
  'Authorization': 'Bearer ${token}',
  'Content-Type': 'application/json'
}
// Filtros via query params: ?company_id=123&funding_id=456

// COMPANY e FUNDING - Com tenant obrigatório
headers: {
  'Authorization': 'Bearer ${token}',
  'X-Tenant-ID': '${tenantId}',
  'Content-Type': 'application/json'
}
```

---

### 🎨 **ESPECIFICAÇÕES COMPLETAS DE UI/UX**

#### **🔑 TELA DE LOGIN - Design Moderno e Profissional**

```typescript
interface LoginPageProps {
  onLogin: (credentials: LoginCredentials) => Promise<void>;
  loading?: boolean;
  error?: string;
}

interface LoginCredentials {
  email: string;
  password: string;
  remember?: boolean;
}
```

**Layout da Tela de Login:**
```typescript
// LoginPage.tsx - Design split-screen moderno
const LoginLayout = {
  container: 'min-h-screen flex',
  
  // Lado esquerdo - Branding
  brandingSide: {
    className: 'hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-purple-800',
    content: {
      logo: 'AxxisPay logo em branco',
      title: 'Sistema de Adiantamento Salarial',
      subtitle: 'Gestão inteligente de benefícios financeiros',
      features: [
        'Dashboard em tempo real',
        'Processamento automatizado',
        'Segurança bancária',
        'Relatórios avançados'
      ],
      illustration: 'Ilustração de dashboard financeiro'
    }
  },
  
  // Lado direito - Formulário
  formSide: {
    className: 'w-full lg:w-1/2 flex items-center justify-center p-8 bg-white',
    maxWidth: 'max-w-md w-full',
    content: {
      header: {
        title: 'Bem-vindo de volta',
        subtitle: 'Faça login para acessar sua conta'
      },
      form: {
        fields: ['email', 'password'],
        actions: ['login', 'forgotPassword'],
        options: ['rememberMe']
      },
      footer: {
        links: ['support', 'privacy'],
        version: 'v2.1.0'
      }
    }
  }
};
```

**Componentes da Tela de Login:**
```typescript
// LoginForm.tsx - Formulário com validação em tempo real
interface LoginFormProps {
  onSubmit: (data: LoginCredentials) => void;
  loading?: boolean;
  error?: string;
}

const LoginForm = () => (
  <form className="space-y-6">
    {/* Email Field */}
    <FormField>
      <Label>Email corporativo</Label>
      <Input 
        type="email" 
        placeholder="seu.email@empresa.com"
        className="h-12 text-base"
        icon={<Mail className="w-5 h-5" />}
      />
      <FieldError />
    </FormField>
    
    {/* Password Field */}
    <FormField>
      <Label>Senha</Label>
      <Input 
        type="password" 
        placeholder="••••••••"
        className="h-12 text-base"
        icon={<Lock className="w-5 h-5" />}
        showToggle
      />
      <FieldError />
    </FormField>
    
    {/* Remember Me */}
    <div className="flex items-center justify-between">
      <Checkbox label="Lembrar de mim" />
      <Link href="/forgot-password" className="text-blue-600 hover:text-blue-800">
        Esqueceu a senha?
      </Link>
    </div>
    
    {/* Submit Button */}
    <Button 
      type="submit" 
      className="w-full h-12 text-base font-semibold"
      loading={loading}
    >
      Entrar na plataforma
    </Button>
  </form>
);
```

**Estados da Tela de Login:**
```typescript
interface LoginStates {
  idle: {
    form: 'enabled',
    button: 'Entrar na plataforma',
    feedback: null
  };
  loading: {
    form: 'disabled',
    button: 'Entrando...',
    feedback: <Spinner />
  };
  error: {
    form: 'enabled',
    button: 'Tentar novamente',
    feedback: <ErrorMessage />
  };
  success: {
    form: 'disabled',
    button: 'Redirecionando...',
    feedback: <SuccessMessage />
  };
}
```

---

#### **📱 LAYOUT GERAL DO SISTEMA - Design System Completo**

**Estrutura Base de Todas as Telas:**
```typescript
interface SystemLayoutProps {
  user: User;
  children: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ActionButton[];
}

const SystemLayout = {
  // Header fixo no topo
  header: {
    height: 'h-16',
    className: 'fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200',
    content: {
      left: 'Breadcrumbs + Page Title',
      center: 'Search Global (quando aplicável)',
      right: 'Notifications + User Menu'
    }
  },
  
  // Sidebar colapsível
  sidebar: {
    width: 'w-64 collapsed:w-16',
    className: 'fixed left-0 top-16 bottom-0 bg-gray-900 text-white',
    content: {
      logo: 'AxxisPay branding',
      navigation: 'Menu contextual por role',
      user: 'Avatar + info do usuário',
      collapse: 'Botão de colapsar'
    }
  },
  
  // Conteúdo principal
  main: {
    className: 'ml-64 collapsed:ml-16 pt-16 min-h-screen bg-gray-50',
    padding: 'p-6',
    content: {
      header: 'Page Header + Actions',
      body: 'Main Content Area',
      footer: 'Page Footer (quando necessário)'
    }
  }
};
```

**Header Global - Especificações Detalhadas:**
```typescript
interface GlobalHeaderProps {
  user: User;
  breadcrumbs: BreadcrumbItem[];
  notifications: Notification[];
  onSearch?: (query: string) => void;
}

const GlobalHeader = {
  // Breadcrumbs inteligentes
  breadcrumbs: {
    className: 'flex items-center space-x-2 text-sm',
    homeIcon: <Home className="w-4 h-4" />,
    separator: <ChevronRight className="w-4 h-4 text-gray-400" />,
    maxItems: 4,
    collapsible: true
  },
  
  // Busca global (quando aplicável)
  globalSearch: {
    placeholder: 'Buscar funcionários, empresas...',
    shortcuts: ['Ctrl+K', 'Cmd+K'],
    className: 'w-96 hidden md:block',
    suggestions: true,
    recentSearches: true
  },
  
  // Área de notificações
  notifications: {
    icon: <Bell className="w-5 h-5" />,
    badge: 'Contador de não lidas',
    dropdown: {
      maxHeight: 'max-h-96',
      emptyState: 'Nenhuma notificação',
      actions: ['markAllRead', 'viewAll']
    }
  },
  
  // Menu do usuário
  userMenu: {
    trigger: {
      avatar: 'Foto do usuário',
      name: 'Nome + Role',
      status: 'Indicador online'
    },
    dropdown: {
      sections: [
        'Profile & Settings',
        'Help & Support',
        'Logout'
      ]
    }
  }
};
```

**Sidebar Contextual - Menu por Role:**
```typescript
interface SidebarMenuProps {
  user: User;
  collapsed: boolean;
  currentPath: string;
}

const SidebarMenus = {
  // Menu para ADMIN
  admin: [
    {
      section: 'Visão Geral',
      items: [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: BarChart3, label: 'Analytics', path: '/analytics' }
      ]
    },
    {
      section: 'Gestão',
      items: [
        { icon: Building2, label: 'Empresas', path: '/companies' },
        { icon: Wallet, label: 'Fundings', path: '/fundings' }
      ]
    },
    {
      section: 'Relatórios',
      items: [
        { icon: FileText, label: 'Relatórios Consolidados', path: '/reports' },
        { icon: Download, label: 'Exportações', path: '/exports' }
      ]
    },
    {
      section: 'Sistema',
      items: [
        { icon: AlertTriangle, label: 'Alertas', path: '/alerts' },
        { icon: Settings, label: 'Configurações', path: '/settings' }
      ]
    }
  ],
  
  // Menu para COMPANY
  company: [
    {
      section: 'Visão Geral',
      items: [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: TrendingUp, label: 'Métricas', path: '/metrics' }
      ]
    },
    {
      section: 'Funcionários',
      items: [
        { icon: Users, label: 'Lista', path: '/employees' },
        { icon: UserPlus, label: 'Adicionar', path: '/employees/new' },
        { icon: Upload, label: 'Upload CNAB', path: '/cnab/upload' }
      ]
    },
    {
      section: 'Adiantamentos',
      items: [
        { icon: CreditCard, label: 'Solicitações', path: '/advances' },
        { icon: Clock, label: 'Pendentes', path: '/advances/pending' },
        { icon: CheckCircle, label: 'Aprovados', path: '/advances/approved' }
      ]
    },
    {
      section: 'Relatórios',
      items: [
        { icon: FileText, label: 'Folha de Pagamento', path: '/reports/payroll' },
        { icon: PieChart, label: 'Distribuição', path: '/reports/distribution' }
      ]
    }
  ],
  
  // Menu para FUNDING
  funding: [
    {
      section: 'Visão Geral',
      items: [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: TrendingUp, label: 'Performance', path: '/performance' }
      ]
    },
    {
      section: 'Investimentos',
      items: [
        { icon: Building2, label: 'Empresas', path: '/companies' },
        { icon: CreditCard, label: 'Adiantamentos', path: '/advances' },
        { icon: DollarSign, label: 'ROI', path: '/roi' }
      ]
    },
    {
      section: 'Análises',
      items: [
        { icon: BarChart3, label: 'Risco', path: '/risk-analysis' },
        { icon: FileText, label: 'Relatórios', path: '/reports' }
      ]
    }
  ]
};
```

---

#### **📊 DASHBOARD - Layouts Contextuais por Role**

**Dashboard ADMIN - Visão Executiva:**
```typescript
const AdminDashboard = {
  layout: 'grid grid-cols-12 gap-6',
  
  // Métricas principais (4 cards)
  topMetrics: {
    className: 'col-span-12',
    cards: [
      {
        title: 'Total de Empresas',
        value: '127',
        change: '+12%',
        icon: Building2,
        color: 'blue'
      },
      {
        title: 'Adiantamentos Ativos',
        value: 'R$ 2.4M',
        change: '+8.3%',
        icon: CreditCard,
        color: 'green'
      },
      {
        title: 'Taxa de Aprovação',
        value: '94.2%',
        change: '+2.1%',
        icon: CheckCircle,
        color: 'emerald'
      },
      {
        title: 'Volume Mensal',
        value: 'R$ 890K',
        change: '+15.7%',
        icon: TrendingUp,
        color: 'purple'
      }
    ]
  },
  
  // Gráficos principais
  charts: {
    // Gráfico de volume por mês
    volumeChart: {
      className: 'col-span-8',
      title: 'Volume de Adiantamentos',
      type: 'area',
      period: 'last-12-months',
      filters: ['company', 'funding']
    },
    
    // Top empresas
    topCompanies: {
      className: 'col-span-4',
      title: 'Top Empresas',
      type: 'ranking',
      metric: 'volume',
      limit: 10
    }
  },
  
  // Tabelas de dados
  tables: {
    // Atividade recente
    recentActivity: {
      className: 'col-span-12',
      title: 'Atividade Recente',
      columns: ['empresa', 'acao', 'valor', 'status', 'data'],
      pagination: true,
      realtime: true
    }
  },
  
  // Filtros globais
  filters: {
    position: 'top-right',
    options: [
      { type: 'select', label: 'Empresa', key: 'company_id' },
      { type: 'select', label: 'Funding', key: 'funding_id' },
      { type: 'daterange', label: 'Período', key: 'date_range' }
    ]
  }
};
```

**Dashboard COMPANY - Visão Operacional:**
```typescript
const CompanyDashboard = {
  layout: 'grid grid-cols-12 gap-6',
  
  // Status da empresa
  companyStatus: {
    className: 'col-span-12 mb-6',
    card: {
      background: 'gradient-to-r from-blue-500 to-purple-600',
      content: {
        logo: 'Company logo',
        name: 'Nome da empresa',
        status: 'Ativa',
        limits: {
          used: 'R$ 45.000',
          total: 'R$ 100.000',
          percentage: 45
        }
      }
    }
  },
  
  // Métricas da empresa
  metrics: {
    className: 'col-span-12',
    cards: [
      {
        title: 'Funcionários Ativos',
        value: '234',
        change: '+5',
        icon: Users,
        color: 'blue'
      },
      {
        title: 'Adiantamentos Pendentes',
        value: '12',
        change: '-3',
        icon: Clock,
        color: 'yellow'
      },
      {
        title: 'Volume Mensal',
        value: 'R$ 45.2K',
        change: '+12.5%',
        icon: DollarSign,
        color: 'green'
      },
      {
        title: 'Taxa de Aprovação',
        value: '96.8%',
        change: '+1.2%',
        icon: CheckCircle,
        color: 'emerald'
      }
    ]
  },
  
  // Gráficos específicos
  charts: {
    // Distribuição de adiantamentos
    advanceDistribution: {
      className: 'col-span-6',
      title: 'Distribuição por Departamento',
      type: 'doughnut',
      data: 'departamentos'
    },
    
    // Evolução mensal
    monthlyEvolution: {
      className: 'col-span-6',
      title: 'Evolução Mensal',
      type: 'line',
      data: 'monthly-advances'
    }
  },
  
  // Ações rápidas
  quickActions: {
    className: 'col-span-12',
    title: 'Ações Rápidas',
    actions: [
      {
        icon: UserPlus,
        label: 'Adicionar Funcionário',
        path: '/employees/new',
        color: 'blue'
      },
      {
        icon: Upload,
        label: 'Upload CNAB',
        path: '/cnab/upload',
        color: 'green'
      },
      {
        icon: FileText,
        label: 'Relatório Mensal',
        path: '/reports/monthly',
        color: 'purple'
      },
      {
        icon: Settings,
        label: 'Configurações',
        path: '/settings',
        color: 'gray'
      }
    ]
  }
};
```

---

#### **📋 LISTAS E TABELAS - Padrões Avançados**

**DataTable Universal - Especificações Completas:**
```typescript
interface AdvancedDataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  loading?: boolean;
  error?: string;
  
  // Funcionalidades
  searchable?: boolean;
  filterable?: boolean;
  sortable?: boolean;
  selectable?: boolean;
  exportable?: boolean;
  
  // Paginação
  pagination?: {
    enabled: boolean;
    pageSize: number;
    pageSizeOptions: number[];
    showInfo: boolean;
  };
  
  // Ações
  actions?: {
    bulk?: BulkAction[];
    row?: RowAction[];
    header?: HeaderAction[];
  };
  
  // Personalização
  density?: 'compact' | 'normal' | 'comfortable';
  stickyHeader?: boolean;
  virtualScrolling?: boolean;
  
  // Callbacks
  onRowClick?: (row: T) => void;
  onSelectionChange?: (selected: T[]) => void;
  onSort?: (column: string, direction: 'asc' | 'desc') => void;
  onFilter?: (filters: Record<string, any>) => void;
}

const DataTableFeatures = {
  // Header da tabela
  header: {
    className: 'bg-gray-50 border-b border-gray-200',
    content: {
      left: 'Título + contador de registros',
      center: 'Busca global',
      right: 'Filtros + ações + configurações'
    }
  },
  
  // Filtros avançados
  filters: {
    trigger: <Filter className="w-4 h-4" />,
    dropdown: {
      position: 'right',
      sections: [
        'Filtros rápidos',
        'Filtros personalizados',
        'Filtros salvos'
      ]
    },
    types: [
      'text', 'select', 'multiselect',
      'date', 'daterange', 'number',
      'boolean', 'custom'
    ]
  },
  
  // Ordenação visual
  sorting: {
    indicators: {
      none: <ArrowUpDown className="w-4 h-4 opacity-40" />,
      asc: <ArrowUp className="w-4 h-4 text-blue-600" />,
      desc: <ArrowDown className="w-4 h-4 text-blue-600" />
    },
    multiColumn: true,
    priority: 'visual-indicators'
  },
  
  // Seleção de linhas
  selection: {
    checkbox: {
      header: 'Selecionar todos',
      row: 'Selecionar linha',
      indeterminate: 'Seleção parcial'
    },
    actions: {
      position: 'above-table',
      background: 'bg-blue-50 border border-blue-200',
      content: 'X itens selecionados + ações em lote'
    }
  },
  
  // Estados da tabela
  states: {
    loading: <TableSkeleton rows={10} columns={5} />,
    empty: <EmptyState 
      icon={<Database />} 
      title="Nenhum registro encontrado"
      description="Tente ajustar os filtros ou adicionar novos dados"
    />,
    error: <ErrorState 
      title="Erro ao carregar dados"
      action="Tentar novamente"
    />
  }
};
```

---

#### **📝 FORMULÁRIOS - Design System Completo**

**FormField Universal - Especificações:**
```typescript
interface UniversalFormFieldProps {
  label: string;
  name: string;
  type: FormFieldType;
  required?: boolean;
  disabled?: boolean;
  loading?: boolean;
  
  // Validação
  validation?: {
    rules: ValidationRule[];
    trigger: 'onChange' | 'onBlur' | 'onSubmit';
    debounce?: number;
  };
  
  // Feedback visual
  error?: string;
  success?: string;
  warning?: string;
  hint?: string;
  
  // Funcionalidades
  placeholder?: string;
  tooltip?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  
  // Específicos por tipo
  options?: SelectOption[]; // Para selects
  accept?: string; // Para uploads
  mask?: string; // Para inputs com máscara
  currency?: string; // Para inputs monetários
}

const FormFieldTypes = {
  // Input básico
  text: {
    component: 'Input',
    className: 'h-10 px-3 border border-gray-300 rounded-md',
    focus: 'ring-2 ring-blue-500 border-blue-500',
    error: 'border-red-500 ring-red-500'
  },
  
  // Input de email com validação
  email: {
    component: 'EmailInput',
    validation: 'real-time',
    suggestions: 'common-domains',
    icon: <Mail className="w-4 h-4" />
  },
  
  // Input de senha com força
  password: {
    component: 'PasswordInput',
    features: ['toggle-visibility', 'strength-meter'],
    requirements: [
      'Mínimo 8 caracteres',
      'Pelo menos 1 maiúscula',
      'Pelo menos 1 número',
      'Pelo menos 1 símbolo'
    ]
  },
  
  // Input de CPF/CNPJ
  document: {
    component: 'DocumentInput',
    mask: 'auto-detect',
    validation: 'real-time',
    format: 'xxx.xxx.xxx-xx ou xx.xxx.xxx/xxxx-xx'
  },
  
  // Input monetário
  currency: {
    component: 'CurrencyInput',
    locale: 'pt-BR',
    currency: 'BRL',
    alignment: 'right',
    prefix: 'R$'
  },
  
  // Select com busca
  select: {
    component: 'Select',
    features: ['search', 'multi-select', 'create-option'],
    maxHeight: 'max-h-60',
    emptyMessage: 'Nenhuma opção encontrada'
  },
  
  // Upload de arquivos
  upload: {
    component: 'FileUpload',
    features: ['drag-drop', 'preview', 'progress'],
    accept: 'image/*,.pdf,.doc,.docx',
    maxSize: '5MB',
    multiple: true
  },
  
  // Editor de texto rico
  richtext: {
    component: 'RichTextEditor',
    toolbar: ['bold', 'italic', 'link', 'list'],
    placeholder: 'Digite sua mensagem...'
  }
};
```

**Layout de Formulários - Padrões Responsivos:**
```typescript
const FormLayouts = {
  // Layout single-column (mobile)
  singleColumn: {
    className: 'space-y-6',
    fieldWidth: 'w-full',
    responsive: 'sm:hidden'
  },
  
  // Layout two-column (tablet)
  twoColumn: {
    className: 'grid grid-cols-1 md:grid-cols-2 gap-6',
    fieldWidth: 'col-span-1',
    fullWidth: 'col-span-2',
    responsive: 'hidden sm:grid lg:hidden'
  },
  
  // Layout multi-column (desktop)
  multiColumn: {
    className: 'grid grid-cols-1 lg:grid-cols-3 gap-6',
    fieldWidth: 'col-span-1',
    halfWidth: 'col-span-2',
    fullWidth: 'col-span-3',
    responsive: 'hidden lg:grid'
  },
  
  // Seções de formulário
  sections: {
    wrapper: 'space-y-8',
    section: {
      className: 'bg-white p-6 rounded-lg border border-gray-200',
      header: {
        title: 'text-lg font-semibold text-gray-900',
        description: 'text-sm text-gray-600 mt-1'
      },
      content: 'mt-6'
    }
  },
  
  // Actions do formulário
  actions: {
    position: 'bottom-right',
    className: 'flex justify-end space-x-3 pt-6 border-t border-gray-200',
    buttons: {
      cancel: 'Button variant="outline"',
      save: 'Button variant="primary"',
      submit: 'Button variant="primary" loading'
    }
  }
};
```

---

#### **📤 UPLOAD DE ARQUIVOS - Interface Moderna**

**FileUpload Component - Especificações Avançadas:**
```typescript
interface ModernFileUploadProps {
  accept: string[];
  maxSize: number;
  maxFiles?: number;
  multiple?: boolean;
  
  // Funcionalidades
  dragDrop?: boolean;
  preview?: boolean;
  progress?: boolean;
  validation?: boolean;
  
  // Callbacks
  onUpload: (files: File[]) => Promise<void>;
  onProgress?: (progress: number) => void;
  onSuccess?: (results: UploadResult[]) => void;
  onError?: (error: UploadError) => void;
  
  // Customização
  placeholder?: {
    title: string;
    description: string;
    action: string;
  };
  
  theme?: 'default' | 'minimal' | 'card';
}

const FileUploadStates = {
  // Estado inicial
  idle: {
    background: 'bg-gray-50 border-2 border-dashed border-gray-300',
    icon: <Upload className="w-12 h-12 text-gray-400" />,
    title: 'Arraste arquivos aqui',
    description: 'ou clique para selecionar',
    action: 'Selecionar arquivos'
  },
  
  // Estado de drag over
  dragover: {
    background: 'bg-blue-50 border-2 border-dashed border-blue-400',
    icon: <Upload className="w-12 h-12 text-blue-500" />,
    title: 'Solte os arquivos aqui',
    description: 'para fazer o upload',
    animation: 'animate-pulse'
  },
  
  // Estado de upload
  uploading: {
    background: 'bg-blue-50 border-2 border-solid border-blue-400',
    icon: <Loader className="w-12 h-12 text-blue-500 animate-spin" />,
    title: 'Fazendo upload...',
    description: 'Aguarde enquanto processamos os arquivos',
    progress: <ProgressBar />
  },
  
  // Estado de sucesso
  success: {
    background: 'bg-green-50 border-2 border-solid border-green-400',
    icon: <CheckCircle className="w-12 h-12 text-green-500" />,
    title: 'Upload concluído!',
    description: 'Todos os arquivos foram processados',
    action: 'Adicionar mais arquivos'
  },
  
  // Estado de erro
  error: {
    background: 'bg-red-50 border-2 border-solid border-red-400',
    icon: <XCircle className="w-12 h-12 text-red-500" />,
    title: 'Erro no upload',
    description: 'Alguns arquivos não puderam ser processados',
    action: 'Tentar novamente'
  }
};
```

---

#### **🎨 DESIGN TOKENS - Sistema Completo**

**Cores do Sistema:**
```typescript
const DesignTokens = {
  // Paleta principal
  colors: {
    // Primary - Azul AxxisPay
    primary: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6', // Main brand color
      600: '#2563eb',
      700: '#1d4ed8',
      800: '#1e40af',
      900: '#1e3a8a',
      950: '#172554'
    },
    
    // Success - Verde para aprovações
    success: {
      50: '#f0fdf4',
      500: '#22c55e',
      600: '#16a34a',
      900: '#14532d'
    },
    
    // Warning - Amarelo para pendências
    warning: {
      50: '#fffbeb',
      500: '#f59e0b',
      600: '#d97706',
      900: '#92400e'
    },
    
    // Error - Vermelho para erros
    error: {
      50: '#fef2f2',
      500: '#ef4444',
      600: '#dc2626',
      900: '#991b1b'
    },
    
    // Neutral - Cinzas
    neutral: {
      50: '#f9fafb',
      100: '#f3f4f6',
      200: '#e5e7eb',
      300: '#d1d5db',
      400: '#9ca3af',
      500: '#6b7280',
      600: '#4b5563',
      700: '#374151',
      800: '#1f2937',
      900: '#111827',
      950: '#030712'
    }
  },
  
  // Tipografia
  typography: {
    fontFamily: {
      sans: ['Inter', 'system-ui', 'sans-serif'],
      mono: ['JetBrains Mono', 'monospace']
    },
    
    fontSize: {
      xs: ['0.75rem', { lineHeight: '1rem' }],
      sm: ['0.875rem', { lineHeight: '1.25rem' }],
      base: ['1rem', { lineHeight: '1.5rem' }],
      lg: ['1.125rem', { lineHeight: '1.75rem' }],
      xl: ['1.25rem', { lineHeight: '1.75rem' }],
      '2xl': ['1.5rem', { lineHeight: '2rem' }],
      '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
      '4xl': ['2.25rem', { lineHeight: '2.5rem' }]
    },
    
    fontWeight: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700'
    }
  },
  
  // Espaçamento
  spacing: {
    0: '0px',
    1: '0.25rem',
    2: '0.5rem',
    3: '0.75rem',
    4: '1rem',
    5: '1.25rem',
    6: '1.5rem',
    8: '2rem',
    10: '2.5rem',
    12: '3rem',
    16: '4rem',
    20: '5rem',
    24: '6rem'
  },
  
  // Bordas e raios
  borderRadius: {
    none: '0px',
    sm: '0.125rem',
    DEFAULT: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '0.75rem',
    '2xl': '1rem',
    full: '9999px'
  },
  
  // Sombras
  boxShadow: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
  },
  
  // Animações
  animation: {
    'fade-in': 'fadeIn 0.3s ease-in-out',
    'slide-up': 'slideUp 0.3s ease-out',
    'slide-down': 'slideDown 0.3s ease-out',
    'scale-in': 'scaleIn 0.2s ease-out',
    'spin': 'spin 1s linear infinite',
    'pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
  }
};
```

**Componentes Base com Design Tokens:**
```typescript
const BaseComponents = {
  // Button variations
  Button: {
    base: 'inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
    
    variants: {
      primary: 'bg-primary-600 text-white hover:bg-primary-700 focus-visible:ring-primary-500',
      secondary: 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200 focus-visible:ring-neutral-500',
      outline: 'border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50 focus-visible:ring-neutral-500',
      ghost: 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-neutral-500',
      destructive: 'bg-error-600 text-white hover:bg-error-700 focus-visible:ring-error-500'
    },
    
    sizes: {
      sm: 'h-8 px-3 text-sm rounded-md',
      md: 'h-10 px-4 text-sm rounded-md',
      lg: 'h-12 px-6 text-base rounded-lg',
      icon: 'h-10 w-10 rounded-md'
    }
  },
  
  // Card variations
  Card: {
    base: 'bg-white border border-neutral-200 rounded-lg shadow-sm',
    
    variants: {
      default: '',
      elevated: 'shadow-md',
      interactive: 'hover:shadow-md transition-shadow cursor-pointer',
      outline: 'border-2'
    },
    
    padding: {
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8'
    }
  },
  
  // Badge variations
  Badge: {
    base: 'inline-flex items-center font-medium rounded-full px-2.5 py-0.5 text-xs',
    
    variants: {
      default: 'bg-neutral-100 text-neutral-800',
      primary: 'bg-primary-100 text-primary-800',
      success: 'bg-success-100 text-success-800',
      warning: 'bg-warning-100 text-warning-800',
      error: 'bg-error-100 text-error-800'
    },
    
    sizes: {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-2.5 py-0.5 text-xs',
      lg: 'px-3 py-1 text-sm'
    }
  }
};
```

Este sistema de UI/UX agora está completo com:

✅ **Tela de Login Moderna** - Split-screen com branding
✅ **Layout Geral** - Header + Sidebar + Main responsivos  
✅ **Dashboards Contextuais** - Por role com métricas específicas
✅ **Tabelas Avançadas** - Com filtros, ordenação e seleção
✅ **Formulários Inteligentes** - Validação em tempo real
✅ **Upload Moderno** - Drag & drop com estados visuais
✅ **Design Tokens** - Sistema completo de cores e tipografia
✅ **Correção de Permissões** - ADMIN sem tenant, filtros via parâmetros

O prompt agora tem especificações detalhadas de UI/UX para cada tela do sistema! 🎨

---

### 🎨 **INSPIRAÇÕES DE UI/UX MODERNAS**

#### **Design System Avançado com Componentes Modernos:**

**Dashboard Cards com Estatísticas Visuais:**
```typescript
// Inspirado em componentes financeiros modernos
interface StatsCard {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative';
  icon: React.ReactNode;
  trend?: number[];
}

// Cards com animações e indicadores visuais
<Card className="relative overflow-hidden">
  <CardHeader className="flex flex-row items-center justify-between">
    <CardTitle className="text-sm font-medium">{title}</CardTitle>
    <Icon className="h-4 w-4 text-muted-foreground" />
  </CardHeader>
  <CardContent>
    <div className="text-2xl font-bold">{value}</div>
    <div className="flex items-center pt-1 text-xs">
      <ArrowIcon className="mr-1 h-3 w-3" />
      <span className={changeType === 'positive' ? 'text-green-600' : 'text-red-600'}>
        {change}
      </span>
    </div>
  </CardContent>
</Card>
```

**Tabelas de Dados Avançadas:**
```typescript
// Tabela com filtros, ordenação e busca integrada
interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  searchable?: boolean;
  filterable?: boolean;
  sortable?: boolean;
  pagination?: boolean;
  onRowClick?: (row: T) => void;
}

// Features incluídas:
- Busca global em tempo real
- Filtros por coluna
- Ordenação clicável nos headers
- Paginação inteligente
- Estados de loading com skeleton
- Badges de status coloridos
- Ações por linha (editar/excluir)
```

**Upload de Arquivos com Drag & Drop:**
```typescript
// Interface moderna para upload de CNAB
interface FileUploadProps {
  acceptedTypes: string[];
  maxSize: number;
  multiple?: boolean;
  onUpload: (files: File[]) => void;
  preview?: boolean;
}

// Features incluídas:
- Drag & drop visual com animações
- Preview de arquivos (imagens/documentos)
- Barra de progresso animada
- Validação de tipo e tamanho
- Lista de arquivos com opção de remoção
- Estados visuais (idle, dragover, uploading, success, error)
```

**Sidebar Responsiva e Contextual:**
```typescript
// Sidebar que adapta baseada no role do usuário
interface SidebarProps {
  user: User;
  collapsed?: boolean;
  onToggle: () => void;
}

// Features incluídas:
- Colapso automático em mobile
- Menu contextual por role
- Avatar do usuário com dropdown
- Indicadores de página ativa
- Animações suaves de transição
- Breadcrumbs integrados
```

#### **Padrões de UX Financeira:**

**Status Badges Inteligentes:**
```typescript
// Badges com cores semânticas para status financeiros
const statusConfig = {
  pending: { color: 'yellow', icon: Clock, label: 'Pendente' },
  approved: { color: 'green', icon: CheckCircle, label: 'Aprovado' },
  rejected: { color: 'red', icon: XCircle, label: 'Rejeitado' },
  processing: { color: 'blue', icon: Loader, label: 'Processando' }
};
```

**Formatação Monetária Consistente:**
```typescript
// Formatação automática de valores monetários
const formatCurrency = (value: number) => 
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);

// Componente de input monetário com máscara
<CurrencyInput
  value={amount}
  onValueChange={setAmount}
  placeholder="R$ 0,00"
  className="text-right"
/>
```

**Timeline de Processos:**
```typescript
// Timeline visual para acompanhar status de adiantamentos
interface TimelineItem {
  title: string;
  description: string;
  timestamp: Date;
  status: 'completed' | 'current' | 'pending';
  icon?: React.ReactNode;
}

// Timeline com indicadores visuais e animações
```

---

### 📊 **TÓPICO 1: DASHBOARD CONTEXTUAL POR ROLE**

#### **Implementar dashboard único que adapta conteúdo baseado no role do usuário**

**Endpoint:** `GET /api/v1/dashboard`

**Dashboard ADMIN:**
- Visão geral de todas as empresas
- Métricas consolidadas de adiantamentos
- Filtros por company e funding
- Alertas do sistema
- Estatísticas financeiras globais

**Dashboard COMPANY:**
- Métricas da própria empresa
- Status dos funcionários
- Adiantamentos pendentes/aprovados
- Limite de crédito disponível
- Histórico de uploads CNAB

**Dashboard FUNDING:**
- Performance dos investimentos
- Companies financiadas
- ROI e métricas de retorno
- Análise de risco

**Componentes Necessários:**
```typescript
// DashboardStats.tsx - Cards de estatísticas com animações
interface StatsCardProps {
  title: string;
  value: string | number;
  change?: {
    value: string;
    type: 'increase' | 'decrease';
  };
  icon: React.ReactNode;
  loading?: boolean;
}

// DashboardCharts.tsx - Gráficos responsivos e interativos
interface ChartProps {
  data: any[];
  type: 'line' | 'bar' | 'pie' | 'area';
  height?: number;
  responsive?: boolean;
}

// DashboardFilters.tsx - Filtros contextuais por role
interface FilterProps {
  userRole: UserRole;
  onFilterChange: (filters: FilterState) => void;
  availableFilters: FilterOption[];
}

// DashboardAlerts.tsx - Sistema de alertas em tempo real
interface AlertProps {
  alerts: SystemAlert[];
  onDismiss: (alertId: string) => void;
  severity: 'low' | 'medium' | 'high' | 'critical';
}
```

---

### 👥 **TÓPICO 2: GESTÃO DE COMPANIES (ADMIN ONLY)**

#### **CRUD completo de empresas para usuários ADMIN (sem acesso aos dados internos)**

**Endpoints:**
- `GET /api/v1/companies` - Listar todas
- `GET /api/v1/companies/:id` - Detalhes
- `POST /api/v1/companies` - Criar nova
- `PUT /api/v1/companies/:id` - Atualizar
- `DELETE /api/v1/companies/:id` - Remover

**Campos da Company:**
```typescript
interface Company {
  id: string;
  name: string;
  cnpj: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  advance_percentage: number; // % máximo de adiantamento
  fee_percentage: number;     // Taxa da empresa
  payroll_day: number;       // Dia do pagamento
  status: 'active' | 'inactive';
  tenant_id: string;         // Para multi-tenancy
  company_code: string;      // Código interno
  responsible_name: string;
  responsible_email: string;
  responsible_phone: string;
  responsible_role: string;
  created_at: string;
}
```

**Telas Necessárias:**
1. **Lista de Companies** - Tabela com filtros e busca
2. **Detalhes da Company** - Visualização dos dados cadastrais (sem dados internos)
3. **Criar/Editar Company** - Formulário com validações
4. **Gestão de Status** - Ativar/desativar companies

**Limitações do ADMIN:**
- Não pode ver funcionários da empresa
- Não pode acessar uploads de CNAB
- Não pode ver adiantamentos individuais
- Apenas dados cadastrais e métricas agregadas

---

### 💰 **TÓPICO 3: GESTÃO DE FUNDINGS (ADMIN + FUNDING)**

#### **CRUD de fundings com permissões diferenciadas**

**Endpoints:**
- `GET /api/v1/fundings` - Admin: todas | Funding: próprias
- `GET /api/v1/fundings/:id` - Admin: qualquer | Funding: própria
- `POST /api/v1/fundings` - Admin only
- `PUT /api/v1/fundings/:id` - Admin + Funding própria
- `DELETE /api/v1/fundings/:id` - Admin only

**Campos do Funding:**
```typescript
interface Funding {
  id: string;
  name: string;
  code: string;
  advance_fee: number;        // Taxa do funding
  status: 'active' | 'inactive';
  contact_email: string;
  contact_phone: string;
  created_at: string;
  bns_funding_id?: number;    // Integração BNS
}
```

**Funcionalidades:**
- Lista com filtros por status
- Formulário de criação/edição
- Visualização de advances financiados
- Dashboard de performance (para fundings)

---

### 👨‍💼 **TÓPICO 4: GESTÃO DE FUNCIONÁRIOS (COMPANY ONLY)**

#### **CRUD de employees exclusivo para empresas com tenant isolation**

**Endpoints (todos requerem X-Tenant-ID):**
- `GET /api/v1/companies/:id/employees` - Listar funcionários
- `GET /api/v1/companies/:id/employees/:eid` - Detalhes
- `POST /api/v1/companies/:id/employees` - Criar funcionário
- `PUT /api/v1/companies/:id/employees/:eid` - Atualizar
- `DELETE /api/v1/companies/:id/employees/:eid` - Remover

**Campos do Employee:**
```typescript
interface Employee {
  id: string;
  name: string;
  cpf: string;
  email: string;
  phone: string;
  monthly_salary: number;
  employment_status: 'active' | 'inactive' | 'terminated';
  hire_date: string;
  pix_key?: string;
  bank_account?: string;
  bank_agency?: string;
  bank_code?: string;
  created_at: string;
  updated_at: string;
}
```

**Telas Necessárias:**
1. **Lista de Funcionários** - Tabela com filtros por status
2. **Detalhes do Funcionário** - Perfil completo + histórico
3. **Criar/Editar Funcionário** - Formulário com validação CPF
4. **Histórico de Adiantamentos** - Por funcionário

---

### 💸 **TÓPICO 5: GESTÃO DE ADIANTAMENTOS**

#### **Visualização e controle de salary advances**

**Endpoints por Contexto:**

**Para COMPANY:**
- `GET /api/v1/companies/:id/advances` - Todos da empresa
- `GET /api/v1/companies/:id/employees/:eid/advances` - Por funcionário
- `GET /api/v1/companies/:id/employees/:eid/advances/:aid` - Detalhes

**Para FUNDING:**
- `GET /api/v1/fundings/:id/advances` - Advances financiados
- `GET /api/v1/fundings/:id/advances/:aid` - Detalhes

**Estados dos Adiantamentos:**
```typescript
type AdvanceStatus = 'pending' | 'approved' | 'rejected' | 'completed' | 'failed';

interface SalaryAdvance {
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
}
```

**Funcionalidades:**
- Lista com filtros por status, período, funcionário
- Detalhes com breakdown de taxas
- Timeline de status
- Relatórios de performance

---

### 📄 **TÓPICO 6: UPLOAD E PROCESSAMENTO CNAB (COMPANY ONLY)**

#### **Sistema de upload de arquivos CNAB exclusivo para empresas**

**Endpoints:**
- `POST /api/v1/companies/:id/cnab/upload` - Upload folha de pagamento
- `POST /api/v1/companies/:id/cnab/bill-payment/upload` - Upload pagamento de contas

**Tipos de CNAB:**
- **Folha de Pagamento**: Cadastro/atualização de funcionários
- **Pagamento de Contas**: Processamento de pagamentos

**Interface de Upload Moderna:**
```typescript
// CNABUpload.tsx - Drag & drop com validação visual
interface CNABUploadProps {
  onUpload: (files: File[]) => void;
  acceptedTypes: string[];
  maxSize: number;
  processing?: boolean;
}

// Features incluídas:
- Drag & drop com animações fluidas
- Validação de formato CNAB em tempo real
- Preview do conteúdo do arquivo
- Barra de progresso com etapas
- Feedback visual de sucesso/erro
- Histórico de uploads anteriores

// CNABHistory.tsx - Histórico com filtros
interface CNABHistoryProps {
  files: CNABFile[];
  onReprocess: (fileId: string) => void;
  onDownload: (fileId: string) => void;
}

// CNABStatus.tsx - Status em tempo real com WebSocket
interface CNABStatusProps {
  fileId: string;
  onStatusChange: (status: CNABStatus) => void;
}

// CNABPreview.tsx - Prévia dos dados processados
interface CNABPreviewProps {
  data: CNABRecord[];
  errors?: CNABError[];
  summary: CNABSummary;
}
```

**Estados do Arquivo:**
```typescript
type CNABStatus = 'uploaded' | 'processing' | 'processed' | 'failed';

interface CNABFile {
  id: string;
  filename: string;
  operation_type: 'payroll' | 'bill_payment';
  status: CNABStatus;
  total_records: number;
  processed_records: number;
  failed_records: number;
  created_at: string;
  processed_at?: string;
  errors?: CNABError[];
}

interface CNABError {
  line: number;
  field: string;
  message: string;
  severity: 'warning' | 'error';
}
```

---

### 📈 **TÓPICO 7: RELATÓRIOS E ANALYTICS**

#### **Sistema de relatórios contextuais por role**

**Tipos de Relatórios:**

**Para ADMIN:**
- Relatório consolidado por empresa
- Performance de fundings
- Análise de inadimplência
- Métricas operacionais

**Para COMPANY:**
- Relatório de folha de pagamento
- Distribuição de adiantamentos
- Análise de funcionários
- Custos e taxas

**Para FUNDING:**
- ROI por empresa
- Análise de risco
- Performance de carteira

**Endpoints:**
- `POST /api/v1/companies/:id/payroll/report` - Relatório de folha
- `POST /api/v1/companies/:id/payroll/distribution` - Distribuição

---

### 🎨 **TÓPICO 8: DESIGN SYSTEM E UX**

#### **Criar design system consistente e responsivo**

**Componentes Base:**
```typescript
// Layout Components
interface SidebarProps {
  user: User;
  collapsed?: boolean;
  variant?: 'floating' | 'fixed';
  onNavigate: (path: string) => void;
}

interface HeaderProps {
  breadcrumbs: BreadcrumbItem[];
  user: User;
  notifications?: Notification[];
  onLogout: () => void;
}

interface MainContentProps {
  children: React.ReactNode;
  loading?: boolean;
  error?: Error;
}

// Form Components
interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  tooltip?: string;
  children: React.ReactNode;
}

interface FormSelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  searchable?: boolean;
  multiple?: boolean;
}

interface FormUploadProps {
  accept: string;
  multiple?: boolean;
  maxSize: number;
  onUpload: (files: File[]) => void;
  preview?: boolean;
}

interface FormCurrencyProps {
  value: number;
  onChange: (value: number) => void;
  currency?: string;
  locale?: string;
}

interface FormCPFProps {
  value: string;
  onChange: (value: string) => void;
  validate?: boolean;
}

// Data Display Components
interface DataTableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  error?: string;
  pagination?: PaginationConfig;
  filters?: FilterConfig;
  sorting?: SortConfig;
  selection?: SelectionConfig;
}

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: ChangeIndicator;
  icon: React.ReactNode;
  color?: 'primary' | 'success' | 'warning' | 'danger';
  loading?: boolean;
}

interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'outline' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  pulse?: boolean;
}

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  color?: string;
  animated?: boolean;
}

// Feedback Components
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  overlay?: boolean;
}

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ErrorBoundaryProps {
  fallback?: React.ComponentType<{error: Error}>;
  onError?: (error: Error) => void;
  children: React.ReactNode;
}

interface ToastProps {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
  duration?: number;
  action?: ToastAction;
}
```

**Sistema de Cores Financeiro:**
```typescript
const colorSystem = {
  // Primary - Azul corporativo
  primary: {
    50: '#eff6ff',
    500: '#3b82f6',
    600: '#2563eb',
    900: '#1e3a8a'
  },
  
  // Success - Verde para aprovações/lucros
  success: {
    50: '#f0fdf4',
    500: '#22c55e',
    600: '#16a34a',
    900: '#14532d'
  },
  
  // Warning - Amarelo para pendências
  warning: {
    50: '#fffbeb',
    500: '#f59e0b',
    600: '#d97706',
    900: '#92400e'
  },
  
  // Danger - Vermelho para rejeitados/perdas
  danger: {
    50: '#fef2f2',
    500: '#ef4444',
    600: '#dc2626',
    900: '#991b1b'
  },
  
  // Neutral - Cinzas para textos e backgrounds
  neutral: {
    50: '#f9fafb',
    100: '#f3f4f6',
    500: '#6b7280',
    800: '#1f2937',
    900: '#111827'
  }
};
```

**Tipografia e Espaçamento:**
```typescript
const typography = {
  // Headings
  h1: 'text-3xl font-bold tracking-tight',
  h2: 'text-2xl font-semibold tracking-tight',
  h3: 'text-xl font-semibold',
  h4: 'text-lg font-medium',
  
  // Body text
  body: 'text-sm text-gray-700',
  caption: 'text-xs text-gray-500',
  
  // Special
  currency: 'font-mono text-right',
  code: 'font-mono text-sm bg-gray-100 px-1 rounded'
};

const spacing = {
  // Container spacing
  section: 'py-8 px-6',
  card: 'p-6',
  
  // Component spacing
  stack: 'space-y-4',
  inline: 'space-x-2',
  
  // Layout
  sidebar: 'w-64',
  header: 'h-16'
};
```

---

### 🔧 **TÓPICO 9: CONFIGURAÇÕES E PERFIL**

#### **Gestão de perfil e configurações do usuário**

**Endpoints:**
- `GET /api/v1/auth/me` - Perfil do usuário
- `PUT /api/v1/auth/me` - Atualizar perfil

**Funcionalidades:**
- Edição de dados pessoais com validação em tempo real
- Alteração de senha com critérios de segurança
- Preferências do sistema (tema, idioma, notificações)
- Histórico de login com geolocalização
- Configurações de notificação por email/SMS

**Interface de Configurações:**
```typescript
interface UserSettingsProps {
  user: User;
  onUpdate: (data: Partial<User>) => void;
  loading?: boolean;
}

// Seções de configuração:
- Perfil Pessoal
- Segurança e Senha
- Notificações
- Preferências de Interface
- Histórico de Atividades
```

---

### 🚨 **TÓPICO 10: TRATAMENTO DE ERROS E LOADING**

#### **Sistema robusto de feedback ao usuário**

**Estados de Loading Modernos:**
```typescript
// Skeleton loaders contextuais
interface SkeletonProps {
  variant: 'text' | 'circular' | 'rectangular' | 'card' | 'table';
  width?: string | number;
  height?: string | number;
  animation?: 'pulse' | 'wave';
}

// Loading states específicos
interface LoadingStates {
  dashboard: DashboardSkeleton;
  table: TableSkeleton;
  form: FormSkeleton;
  chart: ChartSkeleton;
}

// Spinners com contexto
interface SpinnerProps {
  size: 'sm' | 'md' | 'lg';
  overlay?: boolean;
  message?: string;
  progress?: number;
}
```

**Sistema de Tratamento de Erros:**
```typescript
interface APIError {
  message: string;
  code?: string;
  field?: string;
  details?: Record<string, string>;
  timestamp: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

// Tipos de erro e suas respostas
const errorHandling = {
  401: {
    action: 'redirect_to_login',
    message: 'Sessão expirada. Faça login novamente.'
  },
  403: {
    action: 'show_message',
    message: 'Você não tem permissão para acessar este recurso.'
  },
  404: {
    action: 'show_not_found',
    message: 'Recurso não encontrado.'
  },
  422: {
    action: 'show_validation_errors',
    message: 'Dados inválidos. Verifique os campos destacados.'
  },
  500: {
    action: 'show_generic_error',
    message: 'Erro interno do servidor. Tente novamente em alguns minutos.'
  },
  network: {
    action: 'show_network_error',
    message: 'Erro de conexão. Verifique sua internet.'
  }
};
```

**Feedback Visual Contextual:**
```typescript
// Toast notifications com ações
interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  dismissible?: boolean;
}

// Mensagens de sucesso específicas
const successMessages = {
  company_created: 'Empresa criada com sucesso!',
  employee_updated: 'Dados do funcionário atualizados.',
  cnab_uploaded: 'Arquivo CNAB processado com sucesso.',
  advance_approved: 'Adiantamento aprovado e processado.'
};

// Validações de formulário em tempo real
interface FieldValidation {
  field: string;
  rules: ValidationRule[];
  message: string;
  trigger: 'onChange' | 'onBlur' | 'onSubmit';
}
```

---

### 📱 **TÓPICO 11: RESPONSIVIDADE E MOBILE**

#### **Interface adaptável para diferentes dispositivos**

**Breakpoints Customizados:**
```typescript
const breakpoints = {
  mobile: '< 640px',    // Smartphones
  tablet: '640px - 1024px',  // Tablets
  desktop: '> 1024px',  // Desktop
  wide: '> 1440px'      // Telas largas
};
```

**Adaptações por Dispositivo:**
```typescript
// Mobile-first approach
interface ResponsiveProps {
  mobile?: React.ReactNode;
  tablet?: React.ReactNode;
  desktop?: React.ReactNode;
}

// Componentes adaptativos
interface AdaptiveLayoutProps {
  sidebar: {
    mobile: 'overlay' | 'bottom-tabs';
    tablet: 'collapsible';
    desktop: 'fixed';
  };
  
  tables: {
    mobile: 'cards' | 'horizontal-scroll';
    tablet: 'condensed';
    desktop: 'full';
  };
  
  forms: {
    mobile: 'single-column';
    tablet: 'two-column';
    desktop: 'multi-column';
  };
}
```

**Gestos e Interações Mobile:**
```typescript
// Touch gestures para mobile
interface TouchGestures {
  swipeToRefresh: boolean;
  pullToRefresh: boolean;
  swipeActions: SwipeAction[];
  pinchToZoom?: boolean;
}

// Navegação mobile otimizada
interface MobileNavigation {
  bottomTabs?: TabItem[];
  hamburgerMenu?: MenuItem[];
  fabActions?: FABAction[];
}
```

---

### 🔒 **TÓPICO 12: SEGURANÇA FRONTEND**

#### **Implementar boas práticas de segurança**

**Validações e Sanitização:**
```typescript
// Validação de CPF/CNPJ em tempo real
interface DocumentValidator {
  cpf: (value: string) => ValidationResult;
  cnpj: (value: string) => ValidationResult;
  sanitize: (input: string) => string;
}

// Mascaramento de dados sensíveis
interface DataMasking {
  cpf: (cpf: string) => string; // 123.456.789-**
  email: (email: string) => string; // user@***.com
  phone: (phone: string) => string; // (11) 9****-1234
}

// Rate limiting visual
interface RateLimitIndicator {
  remaining: number;
  resetTime: Date;
  showWarning: boolean;
}
```

**Proteções de Rota:**
```typescript
// Route guards baseados em role
interface RouteGuard {
  path: string;
  requiredRole: UserRole[];
  fallback: string;
  preload?: boolean;
}

// Token management
interface TokenManager {
  refresh: () => Promise<string>;
  validate: (token: string) => boolean;
  autoRefresh: boolean;
  onExpired: () => void;
}
```

---

### 🧪 **TÓPICO 13: TESTES E QUALIDADE**

#### **Estratégia de testes para garantir qualidade**

**Estrutura de Testes:**
```typescript
// Unit tests para utils e hooks
describe('Currency Utils', () => {
  test('should format Brazilian currency correctly', () => {
    expect(formatCurrency(1000)).toBe('R$ 1.000,00');
  });
});

// Integration tests para components
describe('DataTable Component', () => {
  test('should filter data correctly', async () => {
    render(<DataTable data={mockData} columns={mockColumns} />);
    // Test filtering logic
  });
});

// E2E tests para fluxos críticos
describe('Employee Management Flow', () => {
  test('should create employee successfully', async () => {
    // Complete user flow test
  });
});
```

**Ferramentas de Qualidade:**
```typescript
// Testing setup
const testingTools = {
  unit: 'Jest + Testing Library',
  integration: 'Testing Library + MSW',
  e2e: 'Playwright',
  visual: 'Chromatic',
  performance: 'Lighthouse CI'
};

// Quality gates
const qualityMetrics = {
  coverage: '>= 80%',
  performance: 'Lighthouse score >= 90',
  accessibility: 'WCAG AA compliant',
  bundle: 'First Load JS <= 250kb'
};
```

---

### 🚀 **TÓPICO 14: DEPLOYMENT E PERFORMANCE**

#### **Otimizações para produção**

**Performance Optimizations:**
```typescript
// Code splitting estratégico
const LazyDashboard = lazy(() => import('./pages/Dashboard'));
const LazyEmployees = lazy(() => import('./pages/Employees'));

// Data fetching otimizado
interface DataFetchingStrategy {
  dashboard: 'server-side';
  tables: 'client-side-paginated';
  reports: 'on-demand';
  realtime: 'websocket';
}

// Caching inteligente
interface CacheStrategy {
  api: 'React Query with stale-while-revalidate';
  static: 'Next.js ISR';
  images: 'Next.js Image Optimization';
  fonts: 'Self-hosted with preload';
}
```

**Build Optimizations:**
```typescript
// Bundle analysis
const bundleOptimizations = {
  treeshaking: true,
  codesplitting: 'route-based',
  compression: 'gzip + brotli',
  minification: 'swc',
  sourceMap: 'hidden-source-map'
};

// Environment setup
const environments = {
  development: {
    hmr: true,
    sourceMaps: true,
    debugging: true
  },
  staging: {
    minification: true,
    sourceMaps: false,
    analytics: true
  },
  production: {
    optimization: 'maximum',
    monitoring: true,
    errorTracking: true
  }
};
```

---

### 📋 **CHECKLIST DE IMPLEMENTAÇÃO**

#### **Ordem Sugerida de Desenvolvimento:**

**Fase 1 - Fundação (Semana 1-2):**
- [x] Setup do projeto Next.js + TypeScript + Tailwind
- [x] Configuração do design system com Shadcn/ui
- [x] Tipos TypeScript completos baseados no backend
- [x] Utilitários de formatação (CPF, CNPJ, moeda, datas)
- [x] Cliente API com autenticação JWT e tenant isolation
- [x] Stores Zustand (auth-store, ui-store)
- [x] Middleware de autenticação para proteção de rotas
- [x] Tela de login moderna (split-screen) com MCP
- [x] Layout base com sidebar responsiva e contextual
- [x] Header com breadcrumbs, busca e notificações
- [x] Dashboard básico por role (estrutura inicial)
- [x] Configuração ESLint permissiva para desenvolvimento
- [x] Projeto compilando e funcionando em desenvolvimento
- [x] Dados mocados completos para desenvolvimento
- [x] Sistema de login mocado funcional
- [x] Componente StatsCards com métricas por role
- [x] Componente RecentActivity com timeline
- [x] Dashboard contextual com dados reais e interativo
- [x] Integração com Chart.js preparada
- [ ] Componentes base (DataTable, Forms, Upload)
- [ ] Páginas de gestão específicas por role

**Fase 2 - CRUD Básico (Semana 3-4):**
- [ ] Gestão de Companies (Admin) com tabela avançada
- [ ] Gestão de Fundings (Admin + Funding) com permissões
- [ ] Gestão de Funcionários (Company) com validações
- [ ] Sistema de permissões por role implementado
- [ ] Formulários com validação em tempo real

**Fase 3 - Funcionalidades Avançadas (Semana 5-6):**
- [ ] Upload de CNAB com drag & drop e preview
- [ ] Visualização de Adiantamentos com timeline
- [ ] Relatórios contextuais com exportação
- [ ] Sistema de notificações em tempo real
- [ ] Filtros avançados e busca global

**Fase 4 - Polimento e Deploy (Semana 7-8):**
- [ ] Responsividade mobile completa
- [ ] Otimizações de performance (lazy loading, caching)
- [ ] Testes automatizados (unit, integration, e2e)
- [ ] Deploy com CI/CD pipeline
- [ ] Monitoramento e analytics

---

### ❓ **DÚVIDAS PARA ESCLARECIMENTO**

1. **Framework**: Confirma Next.js 14 com App Router?
2. **Design System**: Shadcn/ui + customizações ou biblioteca própria?
3. **Gráficos**: Que métricas são prioritárias nos dashboards?
4. **Notificações**: Precisa de WebSocket para tempo real?
5. **Multi-idioma**: Sistema precisa suportar PT/EN/ES?
6. **Tema**: Dark mode é necessário?
7. **PWA**: Funcionalidade offline é importante?
8. **Integrações**: Há outros sistemas externos além da API?
9. **Analytics**: Que métricas de uso são importantes?
10. **Mobile**: Prioridade para responsivo ou app nativo futuro?

---

### 🎯 **RESULTADO ESPERADO**

Um portal administrativo completo, moderno e seguro que permita:

**Para Admins (AxxisPay):**
- Dashboard global com métricas consolidadas
- Gestão completa de companies e fundings
- Relatórios avançados com filtros dinâmicos
- Sistema de alertas e monitoramento
- Interface intuitiva para troubleshooting

**Para Companies:**
- Dashboard contextual da própria empresa
- Gestão eficiente de funcionários
- Upload simplificado de CNAB com feedback visual
- Acompanhamento de adiantamentos em tempo real
- Relatórios internos com exportação

**Para Fundings:**
- Dashboard de performance de investimentos
- Análise de ROI por empresa financiada
- Métricas de risco e retorno
- Interface focada em dados financeiros

**Características Técnicas:**
- Interface moderna e responsiva
- Performance otimizada (< 3s loading)
- Acessibilidade WCAG AA
- Código maintível e escalável
- Testes automatizados (>80% coverage)
- Deploy automatizado com CI/CD

**Tecnologias Finais:**
Next.js 14, TypeScript, Tailwind CSS, Shadcn/ui, React Query, Zod, React Hook Form, Framer Motion, Chart.js, TanStack Table
