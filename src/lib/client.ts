import { USE_MOCK } from './config'

// Carregamento condicional sem importar o módulo mock em SSR quando não usado
let apiMod: any
if (USE_MOCK) {
	apiMod = await import('./mock-api')
} else {
	apiMod = await import('./api')
}

export const api = apiMod

// Exportar superfícies compatíveis (nomes usados pelas telas)
export const employeesAPI = apiMod.employeesAPI
export const companiesAPI = apiMod.companiesAPI
export const advancesAPI = apiMod.advancesAPI
export const fundingsAPI = apiMod.fundingsAPI
export const dashboardAPI = apiMod.dashboardAPI
export const dashboardCompanyAPI = apiMod.dashboardCompanyAPI
export const dashboardAdminAPI = apiMod.dashboardAdminAPI
export const dashboardFundingAPI = apiMod.dashboardFundingAPI
export const authAPI = apiMod.authAPI
export const fundingService = (apiMod as any).fundingService
export const cnabAPI = (apiMod as any).cnabAPI

// Cliente genérico (get/post/put/delete) caso necessário
export const http = USE_MOCK ? apiMod.mockAPI : (apiMod as any).realAPI 