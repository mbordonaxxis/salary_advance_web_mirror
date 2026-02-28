-- =============================================================================
-- SCRIPT 1: DIAGNOSTICO - Identificar registros sem conta BNS
-- Executar no banco: salary_advance_api (ads)
-- =============================================================================

-- Funcionarios ativos sem conta BNS
SELECT 
    e.id,
    e.name,
    e.cpf,
    e.email,
    e.phone,
    e.monthly_salary,
    e.employment_status,
    e.bns_user_id,
    e.mother_name,
    e.birth_date,
    e.company_id,
    c.name AS company_name
FROM employees e
LEFT JOIN companies c ON c.id = e.company_id
WHERE e.employment_status = 'active'
  AND (e.bns_user_id IS NULL OR e.bns_user_id = 0)
  AND e.deleted_at IS NULL
ORDER BY c.name, e.name;

-- Contagem de funcionarios ativos sem conta BNS
SELECT COUNT(*) AS total_employees_sem_bns
FROM employees
WHERE employment_status = 'active'
  AND (bns_user_id IS NULL OR bns_user_id = 0)
  AND deleted_at IS NULL;

-- Empresas sem conta BNS
SELECT 
    id,
    name,
    cnpj,
    email,
    phone,
    bns_company_id,
    status
FROM companies
WHERE bns_company_id IS NULL
  AND deleted_at IS NULL
ORDER BY name;

-- Contagem de empresas sem conta BNS
SELECT COUNT(*) AS total_companies_sem_bns
FROM companies
WHERE bns_company_id IS NULL
  AND deleted_at IS NULL;

-- Funcionarios ativos sem campos obrigatorios para BNS (mother_name ou phone)
SELECT 
    e.id,
    e.name,
    e.cpf,
    e.phone,
    e.mother_name,
    e.birth_date,
    CASE WHEN e.phone IS NULL OR e.phone = '' THEN 'SEM TELEFONE' ELSE 'OK' END AS phone_status,
    CASE WHEN e.mother_name IS NULL OR e.mother_name = '' THEN 'SEM NOME MAE' ELSE 'OK' END AS mother_name_status
FROM employees e
WHERE e.employment_status = 'active'
  AND (e.bns_user_id IS NULL OR e.bns_user_id = 0)
  AND e.deleted_at IS NULL
  AND (e.phone IS NULL OR e.phone = '' OR e.mother_name IS NULL OR e.mother_name = '')
ORDER BY e.name;
