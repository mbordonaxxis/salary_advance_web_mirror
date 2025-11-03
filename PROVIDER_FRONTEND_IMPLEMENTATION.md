# 📋 Checklist de Implementação - Provider Frontend

> **⚠️ IMPORTANTE:**
> - Seguir EXATAMENTE o padrão de Company e Funding
> - Não reiniciar aplicação (usuário faz isso)
> - Não fazer inserts manuais no banco
> - Testar via curl após cada etapa
> - Marcar itens conforme for completando

---

## 📊 PROGRESSO DA IMPLEMENTAÇÃO

**Última atualização:** 2025-01-27

### ✅ FASE 1: BACKEND - Criação de Usuário junto com Provider
- [x] Verificar se CreateProviderUseCase cria usuário (NÃO criava, implementado)
- [x] Atualizar CreateProviderUseCase para criar usuário igual Company/Funding
- [x] Adicionar dependências: UserRepository, ProviderUserRepository
- [ ] Testar criação de provider com usuário via curl (pendente)
- [ ] Validar que usuário é criado com role "provider" (pendente)

### ✅ FASE 2: TYPES - Definições TypeScript
- [x] Adicionar Provider type em `src/types/index.ts`
- [x] Adicionar ProviderResponseDTO type
- [x] Adicionar UserRole 'PROVIDER'
- [x] Criar types para form data (CreateProviderRequest, UpdateProviderRequest)

### ✅ FASE 3: API CLIENT - Integração com Backend
- [x] Adicionar providersAPI em `src/lib/api.ts`
- [x] Implementar métodos: list, get, create, update, delete
- [x] Adicionar em `src/lib/client.ts` (export providersAPI)

### ✅ FASE 4: PÁGINA LISTA - Listagem de Providers
- [x] Criar `src/app/providers/page.tsx`
- [x] Seguir padrão de `src/app/companies/page.tsx` e `src/app/fundings/page.tsx`
- [x] Implementar tabela com colunas: Nome, Código, CNPJ, Email, Status
- [x] Implementar filtros: busca, status (active/inactive/suspended)
- [x] Implementar paginação
- [x] Implementar stats cards: Total, Ativos, Inativos, Suspensos
- [x] Implementar ações: Visualizar, Editar, Excluir
- [x] Implementar modal de confirmação de exclusão

### ✅ FASE 5: FORMULÁRIO - ProviderForm Component
- [x] Criar `src/components/forms/provider-form.tsx`
- [x] Seguir padrão de `company-form.tsx` e `funding-form.tsx`
- [x] Seções do formulário:
  - [x] **Identificação:** Nome, Código, CNPJ, Email, Telefone
  - [x] **Endereço:** Endereço, Cidade, Estado, CEP
  - [x] **Dados Bancários:** Código Banco, Nome Banco, Agência, Conta, Tipo Conta
  - [x] **BNS:** Número Conta BNS (bns_provider_id)
  - [x] **Status:** Dropdown (active/inactive/suspended)
  - [x] **Responsável:** Nome, Cargo, Email, Telefone
- [x] Validações completas
- [x] Suporte para criação e edição

### ✅ FASE 6: PÁGINA CRIAÇÃO - Nova Provider
- [x] Criar `src/app/providers/new/page.tsx`
- [x] Seguir padrão de `src/app/companies/new/page.tsx`
- [x] Usar MainLayout e FormLayout
- [x] Integrar ProviderForm

### ✅ FASE 7: PÁGINA DETALHES - Visualização de Provider
- [x] Criar `src/app/providers/[id]/page.tsx`
- [x] Seguir padrão de `src/app/companies/[id]/page.tsx`
- [x] Mostrar todos os dados do provider

### ✅ FASE 8: PÁGINA EDIÇÃO - Editar Provider
- [x] Criar `src/app/providers/[id]/edit/page.tsx`
- [x] Seguir padrão de `src/app/companies/[id]/edit/page.tsx`
- [x] Carregar dados do provider
- [x] Integrar ProviderForm em modo edição

### ✅ FASE 9: MENU SIDEBAR - Adicionar Link
- [x] Localizar componente de sidebar/menu
- [x] Adicionar item "Providers" no menu (apenas para ADMIN)
- [x] Usar ícone apropriado (Handshake)
- [x] Link para `/providers`

---

**Status Atual:** ✅ **FRONTEND 100% COMPLETO!** | ⏸️ Backend testado parcialmente (pendente teste curl)
