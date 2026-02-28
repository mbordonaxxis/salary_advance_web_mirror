-- =============================================================================
-- SCRIPT 2: BACKFILL EMPRESAS - Criar contas BNS para empresas existentes
-- =============================================================================
-- INSTRUCOES:
-- 1. Primeiro execute o script 01_diagnostico.sql no banco ADS para identificar
--    as empresas sem conta BNS e obter os dados necessarios
-- 2. Para CADA empresa encontrada, execute os blocos abaixo no banco BNS
-- 3. Depois atualize o banco ADS com o bns_company_id gerado
-- =============================================================================

-- =============================================================================
-- PARTE A: Executar no banco axxis-bns-api (BNS)
-- Substitua os valores {{...}} pelos dados reais da empresa
-- =============================================================================

BEGIN;

-- 1. Inserir a legal entity
INSERT INTO legal_entities (
    company_name,
    trade_name,
    cnpj,
    legal_nature,
    foundation_date,
    business_activity,
    email,
    phone,
    website,
    annual_revenue,
    employee_count,
    is_active,
    password_hash,
    failed_login_attempts,
    created_at,
    updated_at
) VALUES (
    '{{COMPANY_NAME}}',
    '{{TRADE_NAME}}',
    '{{CNPJ}}',
    COALESCE('{{LEGAL_NATURE}}', 'LTDA'),
    COALESCE('{{FOUNDATION_DATE}}'::date, '2020-01-01'),
    COALESCE('{{BUSINESS_ACTIVITY}}', 'SERVICOS'),
    '{{EMAIL}}',
    '{{PHONE}}',
    NULL,
    0,
    0,
    true,
    '',
    0,
    NOW(),
    NOW()
) RETURNING id;
-- Anote o ID retornado, sera o {{LEGAL_ENTITY_ID}}

-- 2. Inserir a conta bancaria
INSERT INTO accounts (
    user_id,
    legal_entity_id,
    account_number,
    agency,
    purpose,
    balance,
    hold,
    frozen_balance,
    status,
    activation_pin,
    skip_pix_step1_duplicate_check,
    cash_in_limit,
    created_at,
    updated_at
) VALUES (
    NULL,
    {{LEGAL_ENTITY_ID}},
    LPAD(FLOOR(RANDOM() * 900000 + 100000)::TEXT, 6, '0'),
    '0001',
    'CONTA_PRINCIPAL',
    0.00,
    0.00,
    0.00,
    'ACTIVE',
    LPAD(FLOOR(RANDOM() * 900000 + 100000)::TEXT, 6, '0'),
    true,
    0,
    NOW(),
    NOW()
) RETURNING id, account_number, agency;
-- Anote o account id, account_number e agency retornados

-- 3. Inserir endereco (se tiver dados)
INSERT INTO addresses (
    user_id,
    legal_entity_id,
    postal_code,
    street,
    number,
    complement,
    neighborhood,
    city,
    state,
    created_at,
    updated_at
) VALUES (
    NULL,
    {{LEGAL_ENTITY_ID}},
    COALESCE('{{ZIP_CODE}}', '00000-000'),
    COALESCE('{{ADDRESS}}', 'Endereco nao informado'),
    '',
    '',
    '',
    COALESCE('{{CITY}}', 'Nao informado'),
    COALESCE('{{STATE}}', 'SP'),
    NOW(),
    NOW()
);

-- 4. Inserir chave PIX EVP (aleatoria)
INSERT INTO pix_keys (
    key,
    key_type,
    psp_identification,
    status,
    validation_token,
    is_validated,
    clearing_delay_milliseconds,
    account_branch,
    account_number,
    account_type,
    account_opening_date,
    owner_person_type,
    owner_tax_id_number,
    owner_name,
    created_at,
    updated_at,
    account_id
) VALUES (
    UPPER(
        SUBSTR(MD5(RANDOM()::TEXT), 1, 8) ||
        SUBSTR(MD5(RANDOM()::TEXT), 1, 8) ||
        SUBSTR(MD5(RANDOM()::TEXT), 1, 8) ||
        SUBSTR(MD5(RANDOM()::TEXT), 1, 8)
    ),
    'EVP',
    '40557732',
    'ACTIVE',
    SUBSTR(MD5(RANDOM()::TEXT || NOW()::TEXT), 1, 46),
    false,
    0,
    '0001',
    '{{ACCOUNT_NUMBER}}',
    'CACC',
    NOW(),
    'LEGAL_PERSON',
    '{{CNPJ}}',
    '{{COMPANY_NAME}}',
    NOW(),
    NOW(),
    {{ACCOUNT_ID}}
);

COMMIT;

-- =============================================================================
-- PARTE B: Executar no banco salary_advance_api (ADS)
-- Apos obter o LEGAL_ENTITY_ID gerado na Parte A
-- =============================================================================

-- UPDATE companies
-- SET bns_company_id = '{{LEGAL_ENTITY_ID}}',
--     updated_at = NOW()
-- WHERE id = '{{COMPANY_UUID_ADS}}'
--   AND bns_company_id IS NULL;


-- =============================================================================
-- TEMPLATE COMPLETO PARA UMA EMPRESA (copie e substitua os valores)
-- =============================================================================
-- Dados necessarios do banco ADS (script 01):
--   {{COMPANY_UUID_ADS}}  = UUID da empresa no salary_advance_api
--   {{COMPANY_NAME}}      = Nome da empresa
--   {{TRADE_NAME}}        = Nome fantasia (ou mesmo nome)
--   {{CNPJ}}              = CNPJ sem formatacao
--   {{EMAIL}}             = Email da empresa
--   {{PHONE}}             = Telefone
--   {{ADDRESS}}           = Endereco
--   {{CITY}}              = Cidade
--   {{STATE}}             = UF (2 letras)
--   {{ZIP_CODE}}          = CEP
--   {{LEGAL_NATURE}}      = LTDA, EIRELI, SA, ME, EPP, etc.
--   {{FOUNDATION_DATE}}   = Data de fundacao (YYYY-MM-DD)
--   {{BUSINESS_ACTIVITY}} = COMERCIO, INDUSTRIA, SERVICOS, TECNOLOGIA, etc.
--
-- Dados gerados pelo script (Parte A):
--   {{LEGAL_ENTITY_ID}}   = ID auto-increment da legal_entity criada
--   {{ACCOUNT_ID}}        = ID auto-increment da account criada
--   {{ACCOUNT_NUMBER}}    = Numero da conta gerado (6 digitos)
