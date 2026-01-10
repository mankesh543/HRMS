import EntityList from '@/components/shared/EntityList/EntityList'
import { projectColumns } from './column'

const ProjectList = () => {
    return (
        <EntityList
            title="Projects"
            columns={projectColumns}
        />
    )
}

export default ProjectList
