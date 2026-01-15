import { mock } from '../MockAdapter'
import { calendarData } from '../data/calendarData'

mock.onGet(/\/calendar/).reply(() => {
    return [200, calendarData]
})
