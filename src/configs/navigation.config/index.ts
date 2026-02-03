import dashboardsNavigationConfig from './dashboards.navigation.config'
import workspaceNavigationConfig from './workspace.navigation.config'
import authNavigationConfig from './auth.navigation.config'
import othersNavigationConfig from './others.navigation.config'
import type { NavigationTree } from '@/@types/navigation'

const navigationConfig: NavigationTree[] = [
    ...dashboardsNavigationConfig,
    ...workspaceNavigationConfig,
    ...authNavigationConfig,
    ...othersNavigationConfig,
]

export default navigationConfig
