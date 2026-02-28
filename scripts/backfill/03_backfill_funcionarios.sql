-- =============================================================================
-- SCRIPT 3: BACKFILL FUNCIONARIOS - Criar contas BNS para funcionarios ativos
-- =============================================================================
-- INSTRUCOES:
-- 1. Primeiro execute o script 01_diagnostico.sql no banco ADS para identificar
--    os funcionarios ativos sem conta BNS
-- 2. Verifique se todos tem mother_name e phone preenchidos (obrigatorio no BNS)
-- 3. Para CADA funcionario encontrado, execute os blocos abaixo no banco BNS
-- 4. Depois atualize o banco ADS com o bns_user_id e dados bancarios
-- =============================================================================

-- =============================================================================
-- PARTE A: Executar no banco axxis-bns-api (BNS)
-- Substitua os valores {{...}} pelos dados reais do funcionario
-- =============================================================================

BEGIN;

-- 1. Inserir o usuario
INSERT INTO users (
    person_type,
    full_name,
    cpf,
    birth_date,
    gender,
    mother_name,
    mobile_phone,
    email,
    password_hash,
    failed_login_attempts,
    pix_portability_active,
    created_at,
    updated_at
) VALUES (
    'NATURAL_PERSON',
    '{{NAME}}',
    '{{CPF}}',
    '{{BIRTH_DATE}}'::date,
    COALESCE('{{GENDER}}', 'OUTRO'),
    '{{MOTHER_NAME}}',
    '{{PHONE}}',
    '{{EMAIL}}',
    '$2a$10$placeholder000000000000000000000000000000000000000000',
    0,
    false,
    NOW(),
    NOW()
) RETURNING id;
-- Anote o ID retornado, sera o {{USER_ID}}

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
    {{USER_ID}},
    NULL,
    LPAD(FLOOR(RANDOM() * 900000 + 100000)::TEXT, 6, '0'),
    '0001',
    'CONTA_PRINCIPAL',
    0.00,
    0.00,
    0.00,
    'ACTIVE',
    LPAD(FLOOR(RANDOM() * 900000 + 100000)::TEXT, 6, '0'),
    false,
    0,
    NOW(),
    NOW()
) RETURNING id, account_number, agency;
-- Anote o account id, account_number e agency retornados

-- 3. Inserir informacoes financeiras
INSERT INTO financial_info (
    user_id,
    occupation,
    estimated_monthly_income,
    created_at,
    updated_at
) VALUES (
    {{USER_ID}},
    'ASSALARIADO',
    {{MONTHLY_SALARY}},
    NOW(),
    NOW()
);

-- 4. Inserir endereco (dados minimos)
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
    {{USER_ID}},
    NULL,
    COALESCE('{{ZIP_CODE}}', '00000-000'),
    COALESCE('{{STREET}}', 'Nao informado'),
    COALESCE('{{NUMBER}}', 'S/N'),
    COALESCE('{{COMPLEMENT}}', ''),
    COALESCE('{{DISTRICT}}', 'Nao informado'),
    COALESCE('{{CITY}}', 'Nao informado'),
    COALESCE('{{STATE}}', 'SP'),
    NOW(),
    NOW()
);

-- 5. Inserir chave PIX EVP (aleatoria)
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
    'NATURAL_PERSON',
    '{{CPF}}',
    '{{NAME}}',
    NOW(),
    NOW(),
    {{ACCOUNT_ID}}
);

COMMIT;

-- =============================================================================
-- PARTE B: Executar no banco salary_advance_api (ADS)
-- Apos obter o USER_ID, ACCOUNT_NUMBER e AGENCY gerados na Parte A
-- =============================================================================

-- UPDATE employees
-- SET bns_user_id = {{USER_ID}},
--     bank_code = '0001',
--     bank_agency = '{{AGENCY}}',
--     bank_account = '{{ACCOUNT_NUMBER}}',
--     updated_at = NOW()
-- WHERE id = '{{EMPLOYEE_UUID_ADS}}'
--   AND (bns_user_id IS NULL OR bns_user_id = 0);


-- =============================================================================
-- TEMPLATE COMPLETO PARA UM FUNCIONARIO (copie e substitua os valores)
-- =============================================================================
-- Dados necessarios do banco ADS (script 01):
--   {{EMPLOYEE_UUID_ADS}} = UUID do funcionario no salary_advance_api
--   {{NAME}}              = Nome completo
--   {{CPF}}               = CPF sem formatacao (11 digitos)
--   {{EMAIL}}             = Email
--   {{PHONE}}             = Telefone
--   {{BIRTH_DATE}}        = Data nascimento (YYYY-MM-DD)
--   {{MOTHER_NAME}}       = Nome da mae (OBRIGATORIO)
--   {{GENDER}}            = MASCULINO, FEMININO ou OUTRO
--   {{MONTHLY_SALARY}}    = Salario mensal (numero decimal, ex: 3500.00)
--   {{ZIP_CODE}}          = CEP (se disponivel)
--   {{STREET}}            = Logradouro (se disponivel)
--   {{NUMBER}}            = Numero (se disponivel)
--   {{COMPLEMENT}}        = Complemento (se disponivel)
--   {{DISTRICT}}          = Bairro (se disponivel)
--   {{CITY}}              = Cidade (se disponivel)
--   {{STATE}}             = UF 2 letras (se disponivel)
--
-- Dados gerados pelo script (Parte A):
--   {{USER_ID}}           = ID auto-increment do user criado
--   {{ACCOUNT_ID}}        = ID auto-increment da account criada
--   {{ACCOUNT_NUMBER}}    = Numero da conta gerado (6 digitos)
--   {{AGENCY}}            = Agencia (sempre 0001)


-- =============================================================================
-- SCRIPT AUTOMATIZADO (alternativa para processar todos de uma vez)
-- Executar no banco BNS, requer acesso ao banco ADS via dblink ou execucao manual
-- =============================================================================

-- Para gerar os comandos automaticamente a partir do banco ADS:
-- Execute esta query no banco ADS e copie o resultado para executar no banco BNS

-- SELECT
--     'INSERT INTO users (person_type, full_name, cpf, birth_date, gender, mother_name, mobile_phone, email, password_hash, failed_login_attempts, pix_portability_active, created_at, updated_at) VALUES (''NATURAL_PERSON'', ''' ||
--     REPLACE(e.name, '''', '''''') || ''', ''' ||
--     REPLACE(e.cpf, '.', '') || ''', ''' ||
--     TO_CHAR(e.birth_date, 'YYYY-MM-DD') || '''::date, ''' ||
--     COALESCE(e.gender, 'OUTRO') || ''', ''' ||
--     COALESCE(REPLACE(e.mother_name, '''', ''''''), 'Nao informado') || ''', ''' ||
--     COALESCE(e.phone, '') || ''', ''' ||
--     e.email || ''', ''$2a$10$placeholder000000000000000000000000000000000000000000'', 0, false, NOW(), NOW()) RETURNING id; -- EMPLOYEE_ADS_ID: ' || e.id
-- AS sql_insert
-- FROM employees e
-- WHERE e.employment_status = 'active'
--   AND (e.bns_user_id IS NULL OR e.bns_user_id = 0)
--   AND e.deleted_at IS NULL
--   AND e.mother_name IS NOT NULL
--   AND e.mother_name != ''
--   AND e.phone IS NOT NULL
--   AND e.phone != ''
-- ORDER BY e.name;
