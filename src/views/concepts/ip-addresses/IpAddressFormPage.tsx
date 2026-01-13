import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

type RouteParams = {
    id?: string
}

const IpAddressFormPage = () => {
    const { mode, id } = useParams<{ mode: FormMode; id?: string }>()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, any>>({})

    const formMode: FormMode = mode ?? 'create'
    const config = FORM_CONFIG_MAP.ipAddress

    /* ================= FETCH (VIEW / EDIT) ================= */

    useEffect(() => {
        if (formMode !== 'create' && id) {
            setLoading(true)

            // 🔴 Replace with real API
            setTimeout(() => {
                setDefaultValues({
                    ip: '192.168.1.1',
                    name: 'Office IP',
                    sublocation: 'Delhi',
                    status: 'active',
                    note: 'Main office network',
                })
                setLoading(false)
            }, 400)
        }
    }, [formMode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = async (values: any) => {
        setLoading(true)

        try {
            if (formMode === 'create') {
                console.log('CREATE IP ADDRESS', values)
            }

            if (formMode === 'edit' && id) {
                console.log('UPDATE IP ADDRESS', id, values)
            }

            navigate('/concepts/ip-addresses')
        } finally {
            setLoading(false)
        }
    }

    /* ================= TITLE ================= */

    const title =
        formMode === 'create'
            ? 'Add IP Address'
            : formMode === 'view'
                ? 'View IP Address'
                : 'Edit IP Address'

    /* ================= RENDER ================= */

    return (
        <StandardFormLayout title={title}>
            <DynamicForm
                config={config.fields}
                validationSchema={
                    formMode === 'view' ? undefined : config.validationSchema
                }
                defaultValues={defaultValues}
                loading={loading}
                mode={formMode}
                submitButtonLabel={
                    formMode === 'edit' ? 'Save Changes' : 'Add IP Address'
                }
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default IpAddressFormPage
