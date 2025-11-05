import * as real from './api'
import * as mock from './mock-api'
import { USE_MOCK } from './config'

const mod = USE_MOCK ? mock : real

export const api = mod
export const employeesAPI = mod.employeesAPI
export const companiesAPI = mod.companiesAPI
export const advancesAPI = mod.advancesAPI
export const fundingsAPI = mod.fundingsAPI
export const providersAPI = mod.providersAPI
export const fundingUsersAPI = mod.fundingUsersAPI
export const providerUsersAPI = mod.providerUsersAPI
export const dashboardAPI = (mod as any).dashboardAPI
export const dashboardCompanyAPI = (mod as any).dashboardCompanyAPI
export const dashboardAdminAPI = (mod as any).dashboardAdminAPI
export const dashboardFundingAPI = (mod as any).dashboardFundingAPI
export const authAPI = mod.authAPI
export const fundingService = (mod as any).fundingService
export const cnabAPI = (mod as any).cnabAPI
export const http = (USE_MOCK ? (mock as any).mockAPI : (real as any).realAPI) 