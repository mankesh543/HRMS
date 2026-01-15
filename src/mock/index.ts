import { mock } from './MockAdapter'
import './fakeApi/commonFakeApi'
import './fakeApi/dashboardFakeApi'
import './fakeApi/chatFakeApi'
import './fakeApi/mailFakeApi'
import './fakeApi/calendarFakeApi'
import './fakeApi/fileFakeApi'
import './fakeApi/logFakeApi'
import './fakeApi/aiFakeApi'
import './fakeApi/helpCenterFakeApi'
import './fakeApi/projectsFakeApi'

// Core Auth & Entities (Logic inside files handles VITE_ENABLE_MOCK)
import './fakeApi/authFakeApi'
import './fakeApi/customersFakeApi'
import './fakeApi/productsFakeApi'
import './fakeApi/ordersFakeApi'
import './fakeApi/accountsFakeApi'
import './fakeApi/clientGroupFakeApi'

mock.onAny().passThrough()
