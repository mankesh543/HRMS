import { useState } from 'react'
import Button from '@/components/ui/Button'
import Dialog from '@/components/ui/Dialog'
import NewProjectForm from './NewProjectForm'
import { useProjectListStore } from '../store/projectListStore'
import { apiGetProjectMembers } from '@/services/ProjectService'
import useSWR from 'swr'
import type { GetProjectMembersResponse } from '../types'
import GlobalForm from '@/components/ui/Form/GlobalNewForm'
import { PROJECT_FIELDS } from '@/configs/formFields.config'

const ProjectListHeader = () => {
    const [dialogOpen, setDialogOpen] = useState(false)

    const { setMembers } = useProjectListStore()

    useSWR(
        ['/api/projects/members'],
        () => apiGetProjectMembers<GetProjectMembersResponse>(),
        {
            revalidateOnFocus: false,
            revalidateIfStale: false,
            revalidateOnReconnect: false,
            onSuccess: (data) => {
                const members = data?.allMembers.map((item) => ({
                    value: item.id,
                    label: item.name,
                    img: item.img,
                }))
                setMembers(members)
            },
        },
    )

    return (
        <>
            <div className="flex items-center justify-between gap-4">
                <h3>Projects</h3>
                <div>
                    <Button variant="solid" onClick={() => setDialogOpen(true)}>
                        Create project
                    </Button>
                </div>
            </div>
            <Dialog isOpen={dialogOpen} onClose={() => setDialogOpen(false)}>
                <h4>Add new project</h4>
                <div className="my-4 max-h-[70vh] overflow-y-auto px-6 py-4">
                    {/* <NewProjectForm onClose={() => setDialogOpen(false)} /> */}
                    <GlobalForm
                        fields={PROJECT_FIELDS}
                        onSubmit={(data) => {
                            console.log(data)
                        }}
                    />
                </div>
            </Dialog>
        </>
    )
}

export default ProjectListHeader
