import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

type FormMode = 'create' | 'view' | 'edit'

const ClientCompanyFormPage = () => {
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

    const clientCompanyConfig = FORM_CONFIG_MAP.clientCompany

    /* ================= FETCH ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

        setLoading(true)

        setTimeout(() => {
            setDefaultValues({
                name: 'Acme Corp',
                code: 'ACM-001',
                city: 'Metropolis',
                state: 'NY',
            })
            setLoading(false)
        }, 300)
    }, [formMode, id])

    /* ================= HANDLE COPY MODE ================= */

    useEffect(() => {
        if (formMode !== 'create') return

        const copyFrom = (location.state as any)?.copyFrom
        if (!copyFrom) return

        console.log('[COPY_MODE] Client Company - Pre-filling form with:', copyFrom)

        setDefaultValues({
            name: copyFrom.name || copyFrom.companyName || '',
            code: copyFrom.code || copyFrom.companyCode || '',
            group: copyFrom.group || copyFrom.groupName || '',
            address: copyFrom.address || '',
            status: 'active',
            note: copyFrom.note || copyFrom.remark || '',
        })
    }, [formMode, location.state])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (formMode === 'create') {
            console.log('Create client company', values)
        }

        if (formMode === 'edit' && id) {
            console.log('Update client company', id, values)
        }

        // ✅ string interpolation fix
        navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-company`)
    }

    /* ================= TITLE ================= */
    // ❗ title static
    const pageTitle = 'Client Company'

    return (
        <StandardFormLayout title={pageTitle} mode={formMode}>
            <DynamicForm
                config={clientCompanyConfig.fields}
                validationSchema={
                    formMode === 'view'
                        ? undefined
                        : clientCompanyConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit'
                        ? 'Save Changes'
                        : 'Create Client Company'
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ClientCompanyFormPage
