import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { projectColumns } from './column'

const ProjectList = () => {
    return (
        <ReusableTable
            title="Projects"
            columns={projectColumns}
        />
    )
}

export default ProjectList
