import Button from '@/components/ui/Button'

type OauthSignInProps = {
    setMessage?: (message: string) => void
    disableSubmit?: boolean
}

/**
 * 🚫 OAuth is intentionally disabled for Task Manager
 * Authentication is handled via:
 * Email + Password + OTP + IP (NestJS backend)
 */
const OauthSignIn = ({ setMessage }: OauthSignInProps) => {
    const handleDisabledClick = () => {
        setMessage?.(
            'Social login is disabled. Please use Email + Password login.',
        )
    }

    return (
        <div className="flex items-center gap-2 opacity-50">
            <Button
                className="flex-1"
                type="button"
                disabled
                onClick={handleDisabledClick}
            >
                <div className="flex items-center justify-center gap-2">
                    <img
                        className="h-[25px] w-[25px]"
                        src="/img/others/google.png"
                        alt="Google sign in disabled"
                    />
                    <span>Google</span>
                </div>
            </Button>

            <Button
                className="flex-1"
                type="button"
                disabled
                onClick={handleDisabledClick}
            >
                <div className="flex items-center justify-center gap-2">
                    <img
                        className="h-[25px] w-[25px]"
                        src="/img/others/github.png"
                        alt="Github sign in disabled"
                    />
                    <span>Github</span>
                </div>
            </Button>
        </div>
    )
}

export default OauthSignIn
