import { USE_MOCK } from './config'
import * as mock from './mock-api'
import * as real from './api'

export const api = USE_MOCK ? mock : real

// Exportar superfícies compatíveis (nomes usados pelas telas)
export const employeesAPI = api.employeesAPI
export const companiesAPI = api.companiesAPI
export const advancesAPI = api.advancesAPI
export const fundingsAPI = api.fundingsAPI
export const dashboardAPI = api.dashboardAPI
export const authAPI = api.authAPI
export const fundingService = (api as any).fundingService
export const cnabAPI = (api as any).cnabAPI

// Cliente genérico (get/post/put/delete) caso necessário
export const http = USE_MOCK ? mock.mockAPI : (real as any).realAPI 