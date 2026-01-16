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

const rawStrategy = import.meta.env.VITE_ACCESS_TOKEN_PERSIST_STRATEGY as string
const validStrategies = ['localStorage', 'sessionStorage', 'cookies']
const accessTokenPersistStrategy = validStrategies.includes(rawStrategy)
    ? (rawStrategy as 'localStorage' | 'sessionStorage' | 'cookies')
    : 'localStorage'

const appConfig: AppConfig = {
    apiPrefix,
    apiBaseUrl,
    authenticatedEntryPath: '/dashboards/ecommerce',
    unAuthenticatedEntryPath: '/sign-in',
    locale: 'en',
    accessTokenPersistStrategy,
    enableMock: import.meta.env.VITE_ENABLE_MOCK === 'true',
    activeNavTranslation: true,
}

export default appConfig
