import { useEffect, useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router'
import AuthContext, {
    AuthStep,
    SignInPayload,
    SignUpPayload,
    VerifyOtpPayload,
    AuthResponse,
} from './AuthContext'
import appConfig from '@/configs/app.config'
import { useSessionUser } from '@/store/authStore'
import {
    apiRegister,
    apiVerifyRegistrationOtp,
    apiLogin,
    apiVerifyLoginOtp,
    apiLogout,
    apiMe,
} from '@/services/AuthService'
import { REDIRECT_URL_KEY } from '@/constants/app.constant'
import sessionManager from '@/utils/sessionManager'
import type { ReactNode } from 'react'
import type { User } from '@/@types/auth'

type AuthProviderProps = {
    children: ReactNode
}

/**
 * 🔐 WhatsApp-Style Authentication Provider
 * 
 * KEY PRINCIPLES:
 * 1. Backend is the SINGLE source of truth
 * 2. No tokens stored in localStorage/sessionStorage/indexedDB
 * 3. Session managed via httpOnly cookie (sessionId) + header fallback for incognito
 * 4. Auth state derived ONLY from /auth/me API call
 * 5. Works in Incognito, survives hard refresh, browser restart
 * 6. Logout ONLY when user explicitly clicks logout
 */
function AuthProvider({ children }: AuthProviderProps) {
    const navigate = useNavigate();
    const authCheckComplete = useRef(false);

    // Zustand store - for UI convenience only, NOT source of truth
    const setUser = useSessionUser((state) => state.setUser);
    const setSessionSignedIn = useSessionUser((state) => state.setSessionSignedIn);

    // Local state - derived from backend
    const [authStep, setAuthStep] = useState<AuthStep>('LOGIN');
    const [authenticated, setAuthenticated] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);
    const [currentEmail, setCurrentEmail] = useState<string | null>(null);
    const [user, setLocalUser] = useState<User | null>(null);

    // Initialize session manager on mount
    useEffect(() => {
        sessionManager.init();
    }, []);

    /**
     * 🔐 CORE: Check session with backend on every app load
     * This is the WhatsApp-style pattern - backend decides auth status
     */
    const checkAuthStatus = useCallback(async () => {
        // Prevent multiple simultaneous checks
        if (authCheckComplete.current) return;
        
        try {
            const res = await apiMe();
            const { user: userData, sessionId } = res;

            if (!userData || !userData.authority || userData.authority.length === 0) {
                throw new Error('No valid user data');
            }

            // 🔐 Store sessionId in memory for header-based auth (incognito fallback)
            if (sessionId) {
                sessionManager.set(sessionId);
            }

            // Valid session - set authenticated
            setAuthenticated(true);
            setAuthStep('AUTHENTICATED');
            setLocalUser(userData);
            setUser(userData);
            setSessionSignedIn(true);
            authCheckComplete.current = true;

        } catch (error) {
            // Invalid/expired session - clear everything
            sessionManager.clear();
            setSessionSignedIn(false);
            setAuthenticated(false);
            setAuthStep('LOGIN');
            setLocalUser(null);
            authCheckComplete.current = true;
        } finally {
            setLoading(false);
        }
    }, [setUser, setSessionSignedIn]);

    // Check auth on mount - THE source of truth
    useEffect(() => {
        checkAuthStatus();
    }, [checkAuthStatus]);

    const redirectAfterLogin = () => {
        const search = window.location.search;
        const params = new URLSearchParams(search);
        const redirectUrl = params.get(REDIRECT_URL_KEY);
        navigate(redirectUrl ? redirectUrl : appConfig.authenticatedEntryPath);
    };

    /* ========================================================
       REGISTRATION FLOW (2-STEP)
    ======================================================== */

    const signUp = async (payload: SignUpPayload): Promise<AuthResponse> => {
        try {
            const resp = await apiRegister(payload);
            setCurrentEmail(payload.email);
            setAuthStep('OTP_REGISTRATION');
            return {
                success: true,
                message: resp.message || 'OTP sent to your email',
            };
        } catch (error: any) {
            return {
                success: false,
                message: error?.response?.data?.message || 'Unable to register',
            };
        }
    };

    const verifyRegistrationOtp = async (payload: VerifyOtpPayload): Promise<AuthResponse> => {
        if (!currentEmail) {
            return { success: false, message: 'Registration session expired' };
        }

        try {
            const resp = await apiVerifyRegistrationOtp({
                email: currentEmail,
                otp: payload.otp,
            });

            setAuthStep('LOGIN');
            setCurrentEmail(null);
            navigate('/sign-in');

            return {
                success: true,
                message: resp.message || 'Registration successful! Please login.',
            };
        } catch (error: any) {
            return {
                success: false,
                message: error?.response?.data?.message || 'Invalid OTP',
            };
        }
    };

    /* ========================================================
       LOGIN FLOW - WhatsApp Style
    ======================================================== */

    const signIn = async (payload: SignInPayload): Promise<AuthResponse> => {
        try {
            const resp = await apiLogin(payload);

            // Check if OTP was skipped (direct login) and user data received
            if (resp.user) {
                if (!resp.user.authority || resp.user.authority.length === 0) {
                    return {
                        success: false,
                        message: 'Access denied: No role assigned',
                    };
                }

                // 🔐 Store sessionId in memory for header-based auth (incognito fallback)
                if (resp.sessionId) {
                    sessionManager.set(resp.sessionId);
                }

                // Session cookie is set by backend, we just update UI state
                setAuthenticated(true);
                setAuthStep('AUTHENTICATED');
                setLocalUser(resp.user);
                setUser(resp.user);
                setSessionSignedIn(true);
                authCheckComplete.current = true;

                setTimeout(() => redirectAfterLogin(), 100);
                return { success: true };
            }

            // OTP is required - wait for second step
            setCurrentEmail(payload.email);
            setAuthStep('OTP_LOGIN');

            return {
                success: true,
                message: resp.message || 'OTP sent to your email',
            };
        } catch (error: any) {
            return {
                success: false,
                message: error?.response?.data?.message || 'Unable to sign in',
            };
        }
    };

    const verifyLoginOtp = async (payload: VerifyOtpPayload): Promise<AuthResponse> => {
        if (!currentEmail) {
            return { success: false, message: 'Login session expired' };
        }

        try {
            const resp = await apiVerifyLoginOtp({
                email: currentEmail,
                otp: payload.otp,
            });

            if (!resp.user?.authority || resp.user.authority.length === 0) {
                return {
                    success: false,
                    message: 'Access denied: No role assigned',
                };
            }

            // 🔐 Store sessionId in memory for header-based auth (incognito fallback)
            if (resp.sessionId) {
                sessionManager.set(resp.sessionId);
            }

            // Session cookie is set by backend, we just update UI state
            setAuthenticated(true);
            setAuthStep('AUTHENTICATED');
            setCurrentEmail(null);
            setLocalUser(resp.user);
            setUser(resp.user);
            setSessionSignedIn(true);
            authCheckComplete.current = true;

            redirectAfterLogin();
            return { success: true };
        } catch (error: any) {
            return {
                success: false,
                message: error?.response?.data?.message || 'Invalid OTP',
            };
        }
    };

    /* ========================================================
       LOGOUT - Only explicit action
    ======================================================== */

    const handleSignOut = async () => {
        try {
            await apiLogout();
        } finally {
            // 🔐 Clear session from memory
            sessionManager.clear();
            // Clear UI state
            setSessionSignedIn(false);
            setAuthenticated(false);
            setAuthStep('LOGIN');
            setCurrentEmail(null);
            setLocalUser(null);
            authCheckComplete.current = false;
            navigate('/');
        }
    };

    return (
        <AuthContext.Provider
            value={{
                authenticated,
                authStep,
                user,
                currentEmail,
                signUp,
                verifyRegistrationOtp,
                signIn,
                verifyLoginOtp,
                signOut: handleSignOut,
                loading,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider
