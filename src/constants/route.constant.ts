/* ================= BASE PATHS ================= */

export const ROOT = '/'
export const DASHBOARDS_PREFIX_PATH = '/dashboards'
export const CONCEPTS_PREFIX_PATH = '/concepts'
export const AUTH_PREFIX_PATH = '/auth'
export const UI_COMPONENTS_PREFIX_PATH = '/ui-components'
export const PAGES_PREFIX_PATH = '/pages'
export const GUIDE_PREFIX_PATH = '/guide'

/* ================= TASK ROUTES ================= */
export const TASK_ROUTES = {
    create: `${DASHBOARDS_PREFIX_PATH}/project/tasks/create`,
    view: (id: string | number) => `${DASHBOARDS_PREFIX_PATH}/project/tasks/view/${id}`,
    edit: (id: string | number) => `${DASHBOARDS_PREFIX_PATH}/project/tasks/edit/${id}`,
}

/* ================= USER ROUTES ================= */
export const USER_ROUTES = {
    create: `${CONCEPTS_PREFIX_PATH}/users/create`,
    view: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/users/view/${id}`,
    edit: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/users/edit/${id}`,
}

/* ================= PROJECT ROUTES ================= */
export const PROJECT_ROUTES = {
    create: `${CONCEPTS_PREFIX_PATH}/projects/create`,
    view: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/projects/view/${id}`,
    edit: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/projects/edit/${id}`,
}

/* ================= GROUP ROUTES ================= */
export const GROUP_ROUTES = {
    create: `${CONCEPTS_PREFIX_PATH}/groups/create`,
    view: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/groups/view/${id}`,
    edit: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/groups/edit/${id}`,
}

/* ================= IP ADDRESS ROUTES ================= */
export const IP_ADDRESS_ROUTES = {
    create: `${CONCEPTS_PREFIX_PATH}/ip-addresses/create`,
    view: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/ip-addresses/view/${id}`,
    edit: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/ip-addresses/edit/${id}`,
}

/* ================= ORGANISATION ROUTES ================= */

// CLIENT GROUP
export const CLIENT_GROUP_ROUTES = {
    create: `${CONCEPTS_PREFIX_PATH}/organization/client-group/create`,
    view: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/organization/client-group/view/${id}`,
    edit: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/organization/client-group/edit/${id}`,
}

// CLIENT COMPANY
export const CLIENT_COMPANY_ROUTES = {
    create: `${CONCEPTS_PREFIX_PATH}/organization/client-company/create`,
    view: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/organization/client-company/view/${id}`,
    edit: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/organization/client-company/edit/${id}`,
}

// CLIENT LOCATION
export const CLIENT_LOCATION_ROUTES = {
    create: `${CONCEPTS_PREFIX_PATH}/organization/client-location/create`,
    view: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/organization/client-location/view/${id}`,
    edit: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/organization/client-location/edit/${id}`,
}

// CLIENT SUB LOCATION
export const CLIENT_SUB_LOCATION_ROUTES = {
    create: `${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/create`,
    view: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/view/${id}`,
    edit: (id: string | number) => `${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/edit/${id}`,
}
