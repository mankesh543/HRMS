import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

type FormMode = 'create' | 'view' | 'edit'

const ClientCompanyFormPage = () => {
    const { mode, id } = useParams<{
        mode: FormMode
        id?: string
    }>()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>(
        {}
    )

    const formMode: FormMode = mode ?? 'create'
    const clientCompanyConfig = FORM_CONFIG_MAP.clientCompany

    /* ================= FETCH ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

        setLoading(true)

        // TODO: replace with API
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

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (formMode === 'create') {
            console.log('Create client company', values)
        }

        if (formMode === 'edit' && id) {
            console.log('Update client company', id, values)
        }

        navigate('${CONCEPTS_PREFIX_PATH}/organization/client-company')
    }

    const pageTitle = "Client Company"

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
