import ThemeConfigurator from '@/components/template/ThemeConfigurator'
import type { ThemeConfiguratorProps } from '@/components/template/ThemeConfigurator'
import AuthorityCheck from '@/components/shared/AuthorityCheck'
import { useSessionUser } from '@/store/authStore'

import { SUPER_ADMIN, ADMIN, MANAGER, HR, USER } from '@/constants/roles.constant'

export type SidePanelContentProps = ThemeConfiguratorProps

const SidePanelContent = (props: SidePanelContentProps) => {
    const userAuthority = useSessionUser((state) => state.user.authority) || []

    return (
        <AuthorityCheck
            userAuthority={userAuthority}
            authority={[SUPER_ADMIN, ADMIN, MANAGER, HR, USER]}
        >
            <ThemeConfigurator {...props} />
        </AuthorityCheck>
    )
}

export default SidePanelContent
