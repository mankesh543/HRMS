import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const ClientLocationFormPage = () => {
    const { id } = useParams<{ id?: string }>()   // ✅ mode hata diya
    const location = useLocation()                // ✅ add
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>(
        {}
    )

    // ✅ mode URL se detect
    const formMode: FormMode = location.pathname.includes('/edit/')
        ? 'edit'
        : location.pathname.includes('/view/')
            ? 'view'
            : 'create'

    const locationConfig = FORM_CONFIG_MAP.clientLocation

    /* ================= FETCH ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

        setLoading(true)

        setTimeout(() => {
            setDefaultValues({
                name: 'Noida Office',
                code: 'NOI-01',
                city: 'Noida',
                state: 'UP',
            })
            setLoading(false)
        }, 300)
    }, [formMode, id])

    /* ================= HANDLE COPY MODE ================= */

    useEffect(() => {
        if (formMode !== 'create') return
        const copyFrom = (location.state as any)?.copyFrom
        if (!copyFrom) return

        setDefaultValues({
            name: copyFrom.name || copyFrom.locationName || '',
            code: copyFrom.code || copyFrom.locationCode || '',
            company: copyFrom.company || copyFrom.companyName || '',
            address: copyFrom.address || '',
            status: 'active',
            note: copyFrom.note || copyFrom.remark || '',
        })
    }, [formMode, location.state])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (formMode === 'create') {
            console.log('Create client location', values)
        }

        if (formMode === 'edit' && id) {
            console.log('Update client location', id, values)
        }

        navigate('/concepts/organization/client-location')
    }

    /* ================= TITLE ================= */
    // ❗ title static
    const pageTitle = 'Client Location'

    return (
        <StandardFormLayout title={pageTitle} mode={formMode}>
            <DynamicForm
                config={locationConfig.fields}
                validationSchema={
                    formMode === 'view'
                        ? undefined
                        : locationConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit'
                        ? 'Save Changes'
                        : 'Create Client Location'
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ClientLocationFormPage
