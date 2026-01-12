import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type RouteParams = {
    id?: string
}

const IpAddressFormPage = () => {
    const { id } = useParams<RouteParams>()
    const location = useLocation()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, any>>({})

    /* ================= MODE ================= */

    const isCreate = location.pathname.includes('/create')
    const isView = location.pathname.includes('/view')
    const mode: 'create' | 'view' | 'edit' = isCreate
        ? 'create'
        : isView
        ? 'view'
        : 'edit'

    /* ================= CONFIG ================= */

    const config = FORM_CONFIG_MAP.ipAddress

    /* ================= FETCH (VIEW / EDIT) ================= */

    useEffect(() => {
        if (mode !== 'create' && id) {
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
    }, [mode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = async (values: any) => {
        setLoading(true)

        try {
            if (mode === 'create') {
                console.log('CREATE IP ADDRESS', values)
            }

            if (mode === 'edit' && id) {
                console.log('UPDATE IP ADDRESS', id, values)
            }

            navigate('/concepts/ip-addresses')
        } finally {
            setLoading(false)
        }
    }

    /* ================= TITLE ================= */

    const title =
        mode === 'create'
            ? 'Add IP Address'
            : mode === 'view'
            ? 'View IP Address'
            : 'Edit IP Address'

    /* ================= RENDER ================= */

    return (
        <StandardFormLayout title={title}>
            <DynamicForm
                config={config.fields}
                validationSchema={
                    mode === 'view' ? undefined : config.validationSchema
                }
                defaultValues={defaultValues}
                loading={loading}
                mode={mode}
                submitButtonLabel={
                    mode === 'edit' ? 'Save Changes' : 'Add IP Address'
                }
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default IpAddressFormPage
