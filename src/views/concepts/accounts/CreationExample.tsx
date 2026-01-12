import AccountsSettingsShell from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicCreateForm from '@/components/shared/DynamicForm/DynamicForm'
import { FormFieldConfig } from '@/components/shared/DynamicForm/types'
import { z } from 'zod'

// Example Configuration for Create Organisation
const organisationConfig: FormFieldConfig[] = [
    {
        name: 'orgName',
        label: 'Organisation Name',
        type: 'text',
        placeholder: 'Enter organisation name',
        colSpan: 1,
    },
    {
        name: 'regNumber',
        label: 'Registration Number',
        type: 'text',
        placeholder: 'e.g. 12345678',
        colSpan: 1,
    },
    {
        name: 'industry',
        label: 'Industry',
        type: 'select',
        placeholder: 'Select industry',
        options: [
            { label: 'Technology', value: 'tech' },
            { label: 'Finance', value: 'finance' },
            { label: 'Healthcare', value: 'health' },
        ],
        colSpan: 1,
    },
    {
        name: 'employeeCount',
        label: 'Employee Count',
        type: 'number',
        placeholder: '0',
        colSpan: 1,
    },
    {
        name: 'supportEmail',
        label: 'Support Email',
        type: 'email',
        placeholder: 'support@company.com',
        colSpan: 2, // Full width
    },
]

// Validation Schema
const organisationSchema = z.object({
    orgName: z.string().min(1, 'Organisation Name is required'),
    regNumber: z.string().min(1, 'Registration Number is required'),
    industry: z.string().min(1, 'Please select an industry'),
    employeeCount: z.coerce.number().min(1, 'Must have at least 1 employee'),
    supportEmail: z.string().email('Invalid email address'),
})

const CreationExample = () => {
    const handleSubmit = (values: any) => {
        console.log('Form Submitted:', values)
        // Submit logic here
    }

    return (
        <AccountsSettingsShell title="Create Organisation">
            <div className="mt-4">
                <DynamicCreateForm
                    config={organisationConfig}
                    validationSchema={organisationSchema}
                    onSubmit={handleSubmit}
                    submitButtonLabel="Create Organisation"
                />
            </div>
        </AccountsSettingsShell>
    )
}

export default CreationExample
