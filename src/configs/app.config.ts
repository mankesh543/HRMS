export type AppConfig = {
    apiPrefix: string
    authenticatedEntryPath: string
    unAuthenticatedEntryPath: string
    locale: string
    accessTokenPersistStrategy: 'localStorage' | 'sessionStorage' | 'cookies'
    enableMock: boolean
    activeNavTranslation: boolean
}

const appConfig: AppConfig = {
    apiPrefix: import.meta.env.VITE_API_BASE_URL + '/api/v1' || 'http://localhost:3000/api/v1',
    authenticatedEntryPath: '/dashboards/ecommerce',
    unAuthenticatedEntryPath: '/sign-in',
    locale: 'en',
    accessTokenPersistStrategy: (import.meta.env.VITE_ACCESS_TOKEN_PERSIST_STRATEGY as 'localStorage' | 'sessionStorage' | 'cookies') || 'localStorage',
    enableMock: true, // Enabled for Hybrid mode (Mock Dashboards + Real Auth)
    activeNavTranslation: true,
}

export default appConfig
