import { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'

type FormMode = 'create' | 'view' | 'edit'

const TeamPendingTaskFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const location = useLocation()
    const navigate = useNavigate()

    /* ================= MODE DETECTION ================= */

    const formMode: FormMode = location.pathname.includes('/edit/')
        ? 'edit'
        : location.pathname.includes('/view/')
            ? 'view'
            : 'create'

    /* ================= STATE ================= */

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>(
        {}
    )

    const taskConfig = FORM_CONFIG_MAP.task

    /* ================= FETCH ================= */

    /* ================= IMPORT UTILS ================= */
    // Ideally this import should be at the top, but for replace logic simplicity:
    // (See step description - I will add import at top in a separate operation if needed, or assume I can't easily. 
    // Actually, I should just modify the effect here and add the import in a separate tool call if replace_file_content doesn't support adding imports easily without replacing whole file.
    // Wait, replacing lines 1-54 is huge. I'll just rewrite the useEffect block and manualy add the import at the top in a separate block if I can, or just replace the whole file content block I requested.)

    // Let's assume I can add the logic here and I will add the import in the next step or this one if I target the top. 
    // I'll target the useEffect and then add the import at the top.

    useEffect(() => {
        const loadInitialData = async () => {
            if (formMode !== 'create' && id) {
                // VIEW/EDIT MODE
                setLoading(true)
                // TODO: fetch real data
                setTimeout(() => {
                    setDefaultValues({
                        taskNo: 'T-110011',
                        taskTitle: 'Initial Task Setup',
                        createdBy: 'Admin',
                        assignedTo: 'User A',
                        workingBy: 'User B',
                        priority: 'medium',
                        taskStatus: 'open',
                        project: 'HRMS',
                        additionalNote: 'Initial task note',
                        remark: '',
                    })
                    setLoading(false)
                }, 300)
                return
            }

            if (formMode === 'create') {
                // CREATE MODE - Check for shared files
                try {
                    const { getSharedFiles, clearSharedFiles } = await import('@/utils/pwa-utils');
                    const files = await getSharedFiles();

                    if (files && files.length > 0) {
                        console.log('Found shared files for PWA:', files);
                        // Pre-fill the attachment field
                        setDefaultValues((prev) => ({
                            ...prev,
                            attachment: files, // DynamicForm 'file-paste' usually expects File[] or similar
                            taskTitle: files[0].name.split('.')[0], // Auto-fill title from filename context
                            additionalNote: `Shared from external app: ${files.length} file(s)`
                        }));

                        // Clear them so they don't persist forever
                        await clearSharedFiles();
                    }
                } catch (err) {
                    console.error('Error loading shared files:', err);
                }
            }
        };

        loadInitialData();
    }, [formMode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (formMode === 'create') {
            console.log('Create task', values)
        }

        if (formMode === 'edit' && id) {
            console.log('Update task', id, values)
        }

        navigate(`${DASHBOARDS_PREFIX_PATH}/project`)
    }

    /* ================= TITLE ================= */

    const pageTitle =
        formMode === 'create'
            ? 'Team Pending Task'
            : formMode === 'edit'
                ? 'Team Pending Task'
                : 'Team Pending Task'

    /* ================= DEBUG (optional, 1 console) */
    console.log({
        path: location.pathname,
        id,
        formMode,
    })

    /* ================= BACK / CANCEL ================= */

    const handleBack = () => {
        // If we came from a PWA share (implied if we are in create mode and just landed here), 
        // we should probably go to the list view instead of history.back() which might not exist or be the empty tab.
        // For safety, let's always go to the list view in this specific form when cancelling.
        navigate(`${DASHBOARDS_PREFIX_PATH}/project/tasks/team-pending`)
    }

    /* ================= RENDER ================= */

    return (
        <StandardFormLayout
            title={pageTitle}
            mode={formMode}
            onBack={handleBack}
        >
            <DynamicForm
                config={taskConfig.fields}
                validationSchema={
                    formMode === 'view'
                        ? undefined
                        : taskConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit'
                        ? 'Save Changes'
                        : formMode === 'create'
                            ? 'Create Task'
                            : undefined
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
                onCancel={handleBack}
            />
        </StandardFormLayout>
    )
}

export default TeamPendingTaskFormPage
