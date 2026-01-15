import Logo from '@/components/template/Logo'
import Alert from '@/components/ui/Alert'
import SignUpForm from './components/SignUpForm'
import ActionLink from '@/components/shared/ActionLink'
import useTimeOutMessage from '@/utils/hooks/useTimeOutMessage'
import { useThemeStore } from '@/store/themeStore'
import useAuth from '@/auth/useAuth'
import OtpForm from '@/views/auth/SignIn/components/OtpForm' // Reusing the unified OTP form

type SignUpProps = {
    disableSubmit?: boolean
    signInUrl?: string
}

export const SignUpBase = ({
    signInUrl = '/sign-in',
    disableSubmit,
}: SignUpProps) => {
    const [message, setMessage] = useTimeOutMessage()

    const mode = useThemeStore((state) => state.mode)

    const { authStep } = useAuth()

    return (
        <>
            <div className="mb-8">
                <Logo
                    type="streamline"
                    mode={mode}
                    imgClass="mx-auto"
                    logoWidth={60}
                />
            </div>
            <div className="mb-8">
                <h3 className="mb-1">
                    {authStep === 'OTP_REGISTRATION' ? 'Verify OTP' : 'Sign Up'}
                </h3>
                <p className="font-semibold heading-text">
                    {authStep === 'OTP_REGISTRATION'
                        ? 'Please enter the OTP sent to your email/phone'
                        : 'And lets get started with your free trial'}
                </p>
            </div>
            {message && (
                <Alert showIcon className="mb-4" type="danger">
                    <span className="break-all">{message}</span>
                </Alert>
            )}

            {authStep === 'LOGIN' && (
                <SignUpForm disableSubmit={disableSubmit} setMessage={setMessage} />
            )}

            {authStep === 'OTP_REGISTRATION' && (
                <OtpForm disableSubmit={disableSubmit} setMessage={setMessage} />
            )}

            {authStep === 'LOGIN' && (
                <div>
                    <div className="mt-6 text-center">
                        <span>Already have an account? </span>
                        <ActionLink
                            to={signInUrl}
                            className="heading-text font-bold"
                            themeColor={false}
                        >
                            Sign in
                        </ActionLink>
                    </div>
                </div>
            )}
        </>
    )
}

const SignUp = () => {
    return <SignUpBase />
}

export default SignUp
