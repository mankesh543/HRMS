import Logo from '@/components/template/Logo'
import Alert from '@/components/ui/Alert'
import SignInForm from './components/SignInForm'
import OtpForm from './components/OtpForm'
import ActionLink from '@/components/shared/ActionLink'
import useTimeOutMessage from '@/utils/hooks/useTimeOutMessage'
import { useThemeStore } from '@/store/themeStore'
import useAuth from '@/auth/useAuth'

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
                        : 'Welcome back!'}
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
    return <SignInBase />
}

export default SignIn
