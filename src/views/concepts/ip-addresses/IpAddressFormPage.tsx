import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

type FormMode = 'create' | 'view' | 'edit'

const IpAddressFormPage = () => {
    const { id } = useParams<{ id?: string }>()   // ✅ mode hata diya
    const location = useLocation()                // ✅ add
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, any>>({})

    // ✅ mode URL se detect
    const formMode: FormMode = location.pathname.includes('/edit/')
        ? 'edit'
        : location.pathname.includes('/view/')
        ? 'view'
        : 'create'

    const config = FORM_CONFIG_MAP.ipAddress

    /* ================= FETCH (VIEW / EDIT) ================= */

    useEffect(() => {
        if (formMode !== 'create' && id) {
            setLoading(true)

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

            navigate(`${CONCEPTS_PREFIX_PATH}/ip-addresses`)
        } finally {
            setLoading(false)
        }
    }

    /* ================= TITLE ================= */
    // ❗ title static
    const title = 'IP Address'

    return (
        <StandardFormLayout title={title} mode={formMode}>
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
