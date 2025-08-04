# 💰 Salary Advance Web - Sistema de Adiantamento Salarial

Sistema web de gestão de adiantamentos salariais desenvolvido com Next.js 15, TypeScript e Tailwind CSS.

## ✨ Configuração Atual: 100% Dados Mocados

Este projeto está configurado para funcionar completamente com **dados mocados**, perfeito para apresentações e demonstrações sem necessidade de backend.

## 🔐 Credenciais de Teste

### 👑 Administrador
- **Email:** admin@axxispay.com  
- **Senha:** admin123
- **Perfil:** Acesso completo ao sistema

### 🏢 Empresa  
- **Email:** maria@empresa.com
- **Senha:** company123
- **Perfil:** Gestão de funcionários e adiantamentos

### 💰 Funding
- **Email:** carlos@funding.com  
- **Senha:** funding123
- **Perfil:** Análise de investimentos e performance

## 🚀 Como Executar

```bash
# Clone o repositório
git clone <repository-url>

# Instale as dependências
npm install

# Execute o servidor de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) e use as credenciais acima.

## 🎯 Funcionalidades

- ✅ **Login Multi-Perfil** - 3 tipos de usuário com interfaces específicas
- ✅ **Dashboard Interativo** - Métricas e gráficos em tempo real
- ✅ **Gestão de Empresas** - CRUD completo com dados realistas
- ✅ **Gestão de Funcionários** - Cadastro e controle de empregados
- ✅ **Controle de Adiantamentos** - Fluxo completo de aprovação
- ✅ **Análise de Performance** - Relatórios e indicadores
- ✅ **Interface Responsiva** - Funciona em desktop e mobile

## 🛠️ Tecnologias

- **Next.js 15** - Framework React com App Router
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização utilitária
- **Zustand** - Gerenciamento de estado
- **Radix UI** - Componentes acessíveis
- **React Hook Form** - Formulários validados
- **Recharts** - Gráficos e visualizações

## 📁 Estrutura do Projeto

```
src/
├── app/                # Páginas e rotas (App Router)
├── components/         # Componentes React reutilizáveis
│   ├── ui/            # Componentes base da interface
│   ├── forms/         # Formulários específicos
│   └── layout/        # Componentes de layout
├── lib/               # Utilitários e configurações
│   ├── api.ts         # Cliente API (agora 100% mock)
│   ├── mock-api.ts    # Implementação da API mocada
│   └── mock-data.ts   # Dados de teste
├── stores/            # Estados globais (Zustand)
└── types/             # Definições TypeScript
```

## 📊 Dados Disponíveis

- **8 Empresas** cadastradas com dados completos
- **20+ Funcionários** com diferentes perfis
- **50+ Adiantamentos** em diversos status
- **6 Fundings** com métricas de performance
- **Dashboards** específicos para cada tipo de usuário

## 🎨 Interface

### Dashboard Administrativo
- Visão geral de todo o sistema
- Métricas consolidadas
- Gráficos de performance
- Controle total das operações

### Dashboard Empresarial
- Gestão de funcionários
- Controle de adiantamentos
- Relatórios específicos da empresa
- Análise financeira

### Dashboard Funding
- Performance de investimentos
- Análise de risco
- ROI e métricas financeiras
- Acompanhamento de portfólio

## 🔧 Scripts Disponíveis

- `npm run dev` - Servidor de desenvolvimento
- `npm run build` - Build de produção
- `npm run start` - Servidor de produção
- `npm run lint` - Verificação de código

## 📱 Responsivo

A interface se adapta perfeitamente a:
- 💻 Desktop (1024px+)
- 📱 Tablet (768px - 1023px)
- 📱 Mobile (até 767px)

## 🎯 Perfeito Para

- ✅ **Apresentações** - Dados consistentes e realistas
- ✅ **Demonstrações** - Funcionalidade completa sem backend
- ✅ **Testes de UX** - Interface totalmente funcional
- ✅ **Desenvolvimento** - Ambiente isolado e controlado

---

**Desenvolvido com ❤️ para demonstrações perfeitas!**

Ver também: [CREDENCIAIS_TESTE.md](./CREDENCIAIS_TESTE.md) para informações detalhadas sobre usuários de teste.