import { mock } from '../MockAdapter'
import { signInUserData } from '../data/authData'
import appConfig from '@/configs/app.config'

if (appConfig.enableMock) {
    // Mock Register Step 1
    mock.onPost(/\/auth\/register/).reply((config) => {
        const { email } = JSON.parse(config.data as string)
        return [200, { message: 'OTP sent (Mock)', email }]
    })

    // Mock Register Step 2 (Verify OTP)
    mock.onPost(/\/auth\/verify-otp/).reply(() => {
        return [200, { message: 'User registered successfully (Mock)', userId: 'mock-user-id' }]
    })

    // Mock Login Step 1
    mock.onPost(/\/auth\/login/).reply((config) => {
        const data = JSON.parse(config.data as string) as {
            email: string
            password: string
        }

        const { email, password } = data

        const user = signInUserData.find(
            (user) => user.email === email && user.password === password,
        )

        if (user) {
            return [200, { message: 'OTP sent (Mock)', email }]
        }

        return [401, { message: 'Invalid email or password!' }]
    })

    // Mock Login Step 2 (Verify OTP)
    mock.onPost(/\/auth\/verify-login/).reply((config) => {
        const data = JSON.parse(config.data as string) as {
            email: string
            otp: string
        }

        const { email } = data
        const user = signInUserData.find((u) => u.email === email)

        if (user) {
            return [
                200,
                {
                    accessToken: 'mock-access-token',
                    refreshToken: 'mock-refresh-token',
                    sessionId: 'mock-session-id',
                    user: {
                        id: user.id,
                        email: user.email,
                        firstName: user.accountUserName || 'Admin',
                        lastName: '',
                        role: user.authority.includes('admin') ? 'ADMIN' : 'USER',
                    },
                },
            ]
        }

        return [400, { message: 'Invalid OTP' }]
    })

    // Mock Profile (Restore session on refresh)
    mock.onGet(/\/auth\/profile/).reply(() => {
        const user = signInUserData[0]
        return [
            200,
            {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.accountUserName || 'Admin',
                    lastName: '',
                    role: user.authority.includes('admin') ? 'ADMIN' : 'USER',
                },
            },
        ]
    })

    mock.onPost(/\/auth\/reset-password/).reply(() => {
        return [200, true]
    })

    mock.onPost(/\/auth\/forgot-password/).reply(() => {
        return [200, true]
    })

    mock.onPost(/\/auth\/logout/).reply(() => {
        return [200, true]
    })
}
