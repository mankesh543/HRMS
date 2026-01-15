import { mock } from '../MockAdapter'
import {
    eCommerceData,
    projectData,
    analyticsData,
    marketingData,
} from '../data/dashboardData'

mock.onGet(/\/dashboard\/ecommerce/).reply(() => {
    return [200, eCommerceData]
})

mock.onGet(/\/dashboard\/project/).reply(() => {
    const resp = {
        ...projectData,
    }

    return [200, resp]
})

mock.onGet(/\/dashboard\/analytic/).reply(() => {
    const resp = { ...analyticsData }

    return [200, resp]
})

mock.onGet(/\/dashboard\/marketing/).reply(() => {
    return [200, marketingData]
})
