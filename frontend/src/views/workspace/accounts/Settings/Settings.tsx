import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { profileFormConfig } from '@/configs/formFieldsSchema.config'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast, Notification } from '@/components/ui'
import { apiChangePassword, apiMe, apiUpdateProfile } from '@/services/AuthService'
import PasswordInput from '@/components/shared/PasswordInput'
import Button from '@/components/ui/Button'
import { FormItem, FormContainer } from '@/components/ui/Form'
import type { ShellView, ShellMenuItem } from '@/components/layouts/StandardFormLayout/ShellMenu'
import Avatar from '@/components/ui/Avatar'
import Upload from '@/components/ui/Upload'
import { HiOutlineUser } from 'react-icons/hi'
import { useSessionUser } from '@/store/authStore'
import { TbUserSquare } from 'react-icons/tb'
import { PiLockDuotone } from 'react-icons/pi'

const passwordValidationSchema = z.object({
    oldPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number')
        .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
})

type PasswordValidationSchema = z.infer<typeof passwordValidationSchema>

const settingsSideNavItems: ShellMenuItem[] = [
    { label: 'Profile', value: 'profile', icon: <TbUserSquare /> },
    { label: 'Security', value: 'security', icon: <PiLockDuotone /> },
]

const Settings = () => {
    const location = useLocation()
    const { user, setUser } = useSessionUser()
    const [activeView, setActiveView] = useState<ShellView>(
        location.state?.activeView || 'profile'
    )
    const [loading, setLoading] = useState(false)
    const [profileData, setProfileData] = useState<any>(null)
    const [avatarUrl, setAvatarUrl] = useState<string>(user.avatar || '')

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const resp = await apiMe()
                setProfileData({
                    teamName: resp.user?.userName || '', // userName is mapped from teamName
                    email: resp.user?.email || '',
                    phone: resp.user?.phone || '',
                    address: resp.user?.address || '',
                    city: resp.user?.city || '',
                    postcode: resp.user?.postcode || '',
                    country: resp.user?.country || '',
                })
                if (resp.user?.avatar) {
                    setAvatarUrl(resp.user.avatar)
                }
            } catch (e) {
                console.error('Failed to fetch profile', e)
            }
        }
        fetchProfile()
    }, [])

    const {
        handleSubmit: handlePasswordSubmit,
        formState: { errors: passwordErrors },
        control: passwordControl,
        reset: resetPassword,
    } = useForm<PasswordValidationSchema>({
        resolver: zodResolver(passwordValidationSchema),
        defaultValues: {
            oldPassword: '',
            newPassword: '',
            confirmPassword: '',
        },
    })

    const onPasswordSubmit = async (data: PasswordValidationSchema) => {
        setLoading(true)
        try {
            await apiChangePassword({
                oldPassword: data.oldPassword,
                newPassword: data.newPassword,
            })
            toast.push(
                <Notification title="Password Updated" type="success">
                    Your password has been changed successfully.
                </Notification>
            )
            resetPassword()
        } catch (error: any) {
            const message = error?.response?.data?.message || 'We could not update your password. Please try again later.'
            toast.push(
                <Notification title="Update Failed" type="danger">
                    {message}
                </Notification>
            )
        } finally {
            setLoading(false)
        }
    }

    const onProfileSubmit = async (values: any) => {
        setLoading(true)
        try {
            const payload = {
                teamName: values.teamName || profileData?.teamName,
                phone: values.phone,
                address: values.address,
                city: values.city,
                postcode: values.postcode,
                country: values.country,
            }

            const resp = await apiUpdateProfile(payload)
            const updatedUser = resp.data?.user || resp.user

            if (updatedUser) {
                setUser({ ...user, ...updatedUser, userName: (updatedUser.teamName || updatedUser.userName || '').trim() })

                // Update local form state too
                setProfileData({
                    teamName: updatedUser.teamName || updatedUser.userName,
                    email: updatedUser.email,
                    phone: updatedUser.phone,
                    address: updatedUser.address,
                    city: updatedUser.city,
                    postcode: updatedUser.postcode,
                    country: updatedUser.country,
                })

                toast.push(
                    <Notification title="Profile Updated" type="success">
                        Your personal information has been saved.
                    </Notification>
                )
            }
        } catch (error: any) {
            const message = error?.response?.data?.message || 'We could not save your profile changes. Please try again later.'
            toast.push(
                <Notification title="Save Failed" type="danger">
                    {message}
                </Notification>
            )
        } finally {
            setLoading(false)
        }
    }

    const handleFileUpload = async (files: File[]) => {
        if (files.length > 0) {
            const file = files[0]
            const reader = new FileReader()
            reader.onloadend = async () => {
                const b64 = reader.result as string
                try {
                    setLoading(true)
                    const resp = await apiUpdateProfile({ avatar: b64 })
                    const updatedUser = resp.data?.user || resp.user

                    if (updatedUser?.avatar) {
                        setAvatarUrl(updatedUser.avatar)
                        setUser({ ...user, avatar: updatedUser.avatar })
                    }

                    toast.push(
                        <Notification title="Profile Picture Updated" type="success">
                            Your profile image has been updated.
                        </Notification>
                    )
                } catch (error: any) {
                    toast.push(
                        <Notification title="Upload Failed" type="danger">
                            Failed to save the image. Please try a smaller file.
                        </Notification>
                    )
                } finally {
                    setLoading(false)
                }
            }
            reader.readAsDataURL(file)
        }
    }

    const handleRemoveAvatar = async () => {
        try {
            setLoading(true)
            await apiUpdateProfile({ avatar: '' })
            setAvatarUrl('')
            setUser({ ...user, avatar: '' })
            toast.push(
                <Notification title="Image Removed" type="success">
                    Your profile image has been removed.
                </Notification>
            )
        } catch (error) {
            toast.push(
                <Notification title="Action Failed" type="danger">
                    Failed to remove the image.
                </Notification>
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <StandardFormLayout
            activeView={activeView}
            onViewChange={(view) => setActiveView(view)}
            sideNavItems={settingsSideNavItems}
        >
            {activeView === 'profile' && (
                <div className="flex flex-col gap-6">
                    <div>
                        <h3 className="text-xl font-bold">Personal information</h3>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center sm:items-center gap-6">
                        <div className="relative">
                            <Avatar
                                size={100}
                                shape="circle"
                                src={avatarUrl}
                                icon={<HiOutlineUser />}
                                className="border-4 border-white shadow-md"
                            />
                        </div>
                        <div className="flex flex-col items-center sm:items-start gap-3">
                            <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                                <Upload 
                                    showList={false} 
                                    accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
                                    onChange={handleFileUpload}
                                >
                                    <Button size="sm" variant="solid">
                                        + Upload Image
                                    </Button>
                                </Upload>
                                <Button
                                    size="sm"
                                    variant="plain"
                                    onClick={handleRemoveAvatar}
                                >
                                    Remove
                                </Button>
                            </div>
                            <p className="text-xs text-gray-400">
                                Recommended: Square JPG, PNG or GIF. Max 2MB.
                            </p>
                        </div>
                    </div>

                    <DynamicForm
                        config={profileFormConfig.fields}
                        defaultValues={profileData}
                        validationSchema={profileFormConfig.validationSchema}
                        submitButtonLabel="Save"
                        onSubmit={onProfileSubmit}
                    />
                </div>
            )}

            {activeView === 'security' && (
                <div className="flex flex-col gap-6">
                    <div>
                        <h3 className="text-xl font-bold">Password</h3>
                        <p className="text-gray-500 mt-1 max-w-[800px]">
                            Remember, your password is your digital key to your account. Keep it safe, keep it secure!
                        </p>
                    </div>
                    <form onSubmit={handlePasswordSubmit(onPasswordSubmit)}>
                        <FormContainer>
                            <FormItem
                                label="Current password"
                                invalid={Boolean(passwordErrors.oldPassword)}
                                errorMessage={passwordErrors.oldPassword?.message}
                            >
                                <Controller
                                    name="oldPassword"
                                    control={passwordControl}
                                    render={({ field }) => (
                                        <PasswordInput
                                            {...field}
                                            placeholder="••••••••"
                                        />
                                    )}
                                />
                            </FormItem>
                            <FormItem
                                label="New password"
                                invalid={Boolean(passwordErrors.newPassword)}
                                errorMessage={passwordErrors.newPassword?.message}
                            >
                                <Controller
                                    name="newPassword"
                                    control={passwordControl}
                                    render={({ field }) => (
                                        <PasswordInput
                                            {...field}
                                            placeholder="••••••••"
                                        />
                                    )}
                                />
                            </FormItem>
                            <FormItem
                                label="Confirm new password"
                                invalid={Boolean(passwordErrors.confirmPassword)}
                                errorMessage={passwordErrors.confirmPassword?.message}
                            >
                                <Controller
                                    name="confirmPassword"
                                    control={passwordControl}
                                    render={({ field }) => (
                                        <PasswordInput
                                            {...field}
                                            placeholder="••••••••"
                                        />
                                    )}
                                />
                            </FormItem>
                            <div className="flex justify-end mt-6">
                                <Button
                                    loading={loading}
                                    variant="solid"
                                    type="submit"
                                >
                                    Update
                                </Button>
                            </div>
                        </FormContainer>
                    </form>
                </div>
            )}
        </StandardFormLayout>
    )
}

export default Settings
