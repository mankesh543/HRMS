export type AppConfig = {
    apiPrefix: string
    apiBaseUrl: string
    authenticatedEntryPath: string
    unAuthenticatedEntryPath: string
    locale: string
    accessTokenPersistStrategy: 'localStorage' | 'sessionStorage' | 'cookies'
    enableMock: boolean
    activeNavTranslation: boolean
}

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL as string) || ''
const apiPrefix = '/api/v1'

// Clean trailing slash and check if prefix already exists
let apiBaseUrl = rawBaseUrl.replace(/\/+$/, '')
if (apiBaseUrl && apiBaseUrl.endsWith(apiPrefix)) {
    apiBaseUrl = apiBaseUrl.replace(apiPrefix, '')
}

const appConfig: AppConfig = {
    apiPrefix,
    apiBaseUrl,
    authenticatedEntryPath: '/dashboards/ecommerce',
    unAuthenticatedEntryPath: '/sign-in',
    locale: 'en',
    accessTokenPersistStrategy: (import.meta.env.VITE_ACCESS_TOKEN_PERSIST_STRATEGY as 'localStorage' | 'sessionStorage' | 'cookies') || 'localStorage',
    enableMock: import.meta.env.VITE_ENABLE_MOCK === 'true', // Enabled by environment variable
    activeNavTranslation: true,
}

export default appConfig
