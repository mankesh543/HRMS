import { useState } from 'react'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { FormItem, FormContainer } from '@/components/ui/Form'
import { toast, Notification } from '@/components/ui'
import { apiChangePassword } from '@/services/AuthService'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { PiLockDuotone } from 'react-icons/pi'
import PasswordInput from '@/components/shared/PasswordInput'

const validationSchema = z.object({
    oldPassword: z.string().min(1, 'Old password is required'),
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
})

type ValidationSchema = z.infer<typeof validationSchema>

const Settings = () => {
    const [loading, setLoading] = useState(false)

    const {
        handleSubmit,
        formState: { errors },
        control,
        reset,
    } = useForm<ValidationSchema>({
        resolver: zodResolver(validationSchema),
        defaultValues: {
            oldPassword: '',
            newPassword: '',
            confirmPassword: '',
        },
    })

    const onSubmit = async (data: ValidationSchema) => {
        setLoading(true)
        try {
            await apiChangePassword({
                oldPassword: data.oldPassword,
                newPassword: data.newPassword,
            })
            toast.push(
                <Notification title="Success" type="success">
                    Password changed successfully
                </Notification>
            )
            reset()
        } catch (error: any) {
            toast.push(
                <Notification title="Error" type="danger">
                    {error?.response?.data?.message || 'Failed to change password'}
                </Notification>
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
                <h3 className="font-bold">Account Settings</h3>
            </div>
            <Card>
                <div className="max-w-[600px]">
                    <div className="mb-6">
                        <h4>Change Password</h4>
                        <p>Change your account password to keep it secure.</p>
                    </div>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <FormContainer>
                            <FormItem
                                label="Old Password"
                                invalid={Boolean(errors.oldPassword)}
                                errorMessage={errors.oldPassword?.message}
                            >
                                <Controller
                                    name="oldPassword"
                                    control={control}
                                    render={({ field }) => (
                                        <PasswordInput
                                            {...field}
                                            placeholder="Enter old password"
                                        />
                                    )}
                                />
                            </FormItem>
                            <FormItem
                                label="New Password"
                                invalid={Boolean(errors.newPassword)}
                                errorMessage={errors.newPassword?.message}
                            >
                                <Controller
                                    name="newPassword"
                                    control={control}
                                    render={({ field }) => (
                                        <PasswordInput
                                            {...field}
                                            placeholder="Enter new password"
                                        />
                                    )}
                                />
                            </FormItem>
                            <FormItem
                                label="Confirm New Password"
                                invalid={Boolean(errors.confirmPassword)}
                                errorMessage={errors.confirmPassword?.message}
                            >
                                <Controller
                                    name="confirmPassword"
                                    control={control}
                                    render={({ field }) => (
                                        <PasswordInput
                                            {...field}
                                            placeholder="Confirm new password"
                                        />
                                    )}
                                />
                            </FormItem>
                            <div className="flex justify-end mt-4">
                                <Button
                                    loading={loading}
                                    variant="solid"
                                    type="submit"
                                    icon={<PiLockDuotone />}
                                >
                                    Change Password
                                </Button>
                            </div>
                        </FormContainer>
                    </form>
                </div>
            </Card>
        </div>
    )
}

export default Settings
