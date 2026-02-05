import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import Logo from '@/components/template/Logo'
import Alert from '@/components/ui/Alert'
import SignInForm from './components/SignInForm'
import OtpForm from './components/OtpForm'
import ActionLink from '@/components/shared/ActionLink'
import Loading from '@/components/shared/Loading'
import useTimeOutMessage from '@/utils/hooks/useTimeOutMessage'
import { useThemeStore } from '@/store/themeStore'
import useAuth from '@/auth/useAuth'
import { apiSetupStatus } from '@/services/AuthService'

type SignInProps = {

    forgetPasswordUrl?: string
    disableSubmit?: boolean
}

export const SignInBase = ({

    forgetPasswordUrl = '/forgot-password',
    disableSubmit,
}: SignInProps) => {
    const [message, setMessage] = useTimeOutMessage()
    const mode = useThemeStore((state) => state.mode)

    const { authStep } = useAuth()

    return (
        <>
            <div className="mb-8 flex justify-center">
                <img
                    src="/investationTeam.png"
                    alt="Investation Team"
                    className="mx-auto max-h-[150px] w-auto object-contain"
                />
            </div>

            <div className="mb-10 text-center">
                <h2 className="mb-2">
                    {authStep === 'OTP_LOGIN'
                        ? 'Verify OTP'
                        : ''}
                </h2>
                <p className="font-semibold heading-text">
                    {authStep === 'OTP_LOGIN'
                        ? 'Please enter the OTP sent to you'
                        : 'Please enter your credentials to sign in!'}
                </p>
            </div>

            {message && (
                <Alert showIcon className="mb-4" type="danger">
                    <span className="break-all">{message}</span>
                </Alert>
            )}

            {/* STEP 1: PASSWORD */}
            {authStep === 'LOGIN' && (
                <SignInForm
                    disableSubmit={disableSubmit}
                    setMessage={setMessage}
                    passwordHint={
                        <div className="mb-7 mt-2">
                            <ActionLink
                                to={forgetPasswordUrl}
                                className="font-semibold heading-text mt-2 underline"
                                themeColor={false}
                            >
                                Forgot password
                            </ActionLink>
                        </div>
                    }
                />
            )}

            {/* STEP 2: OTP */}
            {authStep === 'OTP_LOGIN' && (
                <OtpForm
                    disableSubmit={disableSubmit}
                    setMessage={setMessage}
                />
            )}


        </>
    )
}

const SignIn = () => {
    const navigate = useNavigate()
    const [checkingSetup, setCheckingSetup] = useState(true)

    useEffect(() => {
        let active = true

        const checkSetup = async () => {
            try {
                const status = await apiSetupStatus()
                if (!active) return
                if (!status.systemInitialized && !status.adminExists) {
                    navigate('/admin-setup', { replace: true })
                    return
                }
            } catch (error) {
                // Allow normal sign in if setup status fails
            } finally {
                if (active) {
                    setCheckingSetup(false)
                }
            }
        }

        checkSetup()

        return () => {
            active = false
        }
    }, [navigate])

    if (checkingSetup) {
        return <Loading loading={true} className="min-h-[320px]" />
    }

    return <SignInBase />
}

export default SignIn

