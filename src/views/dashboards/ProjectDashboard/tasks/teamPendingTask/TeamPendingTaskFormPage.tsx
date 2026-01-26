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

    /* ================= INSTANT HYDRATION ================= */
    useEffect(() => {
        const rowData = (location.state as any)?.rowData
        if (rowData && (formMode === 'edit' || formMode === 'view')) {
            console.log('[INSTANT_LOAD] Task - Hydrating from state:', rowData)
            setDefaultValues({
                taskNo: rowData.taskNo || '',
                taskTitle: rowData.taskTitle || '',
                createdBy: rowData.createdBy || '',
                assignedTo: rowData.assignedTo || '',
                workingBy: rowData.workingBy || '',
                priority: rowData.priority || 'medium',
                taskStatus: rowData.taskStatus || 'open',
                project: rowData.project || '',
                additionalNote: rowData.additionalNote || '',
                remark: rowData.remark || '',
            })
        }
    }, [location.state, formMode])

    /* ================= FETCH ================= */

    useEffect(() => {
        const loadInitialData = async () => {
            if (formMode !== 'create' && id) {
                // VIEW/EDIT MODE

                // Skip fetch if we already have data
                if ((location.state as any)?.rowData) return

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
    }, [formMode, id, location.state])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (formMode === 'create') {
            console.log('Create task', values)
        }

        if (formMode === 'edit' && id) {
            console.log('Update task', id, values)
        }

        // Handle PWA share fallback or use history back
        const params = new URLSearchParams(location.search)
        if (params.get('origin') === 'shared') {
            navigate(`${DASHBOARDS_PREFIX_PATH}/task-board/tasks/team-pending`)
        } else {
            navigate(-1)
        }
    }

    /* ================= TITLE ================= */

    const pageTitle = 'Team Pending Task'

    /* ================= BACK / CANCEL ================= */

    const handleBack = () => {
        const params = new URLSearchParams(location.search)
        if (params.get('origin') === 'shared') {
            navigate(`${DASHBOARDS_PREFIX_PATH}/task-board/tasks/team-pending`)
        } else {
            navigate(-1)
        }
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
