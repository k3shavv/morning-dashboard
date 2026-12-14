export interface TopTask {
  id: string
  text: string
  completed: boolean
}

export interface TimelineBlock {
  id: string
  time: string // HH:mm (24h)
  title: string
  completed: boolean
}

export interface HabitItem {
  id: string
  name: string
  completedDates: string[] // local YYYY-MM-DD strings
}

export type FocusMode = 'focus' | 'shortBreak' | 'longBreak'

export interface FocusState {
  mode: FocusMode
  completedToday: number
}

export interface DashboardState {
  version: 1
  lastActiveDate: string // local YYYY-MM-DD
  userName: string
  topTasks: TopTask[]
  timeline: TimelineBlock[]
  habits: HabitItem[]
  focus: FocusState
}

const STORAGE_KEY = 'morning-dashboard:v1'

/**
 * Returns the local calendar date as YYYY-MM-DD (never UTC).
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function createEmptyTopTasks(): TopTask[] {
  return [
    { id: 'task-1', text: '', completed: false },
    { id: 'task-2', text: '', completed: false },
    { id: 'task-3', text: '', completed: false },
  ]
}

export function createDefaultState(todayKey: string = getLocalDateKey()): DashboardState {
  return {
    version: 1,
    lastActiveDate: todayKey,
    userName: '',
    topTasks: createEmptyTopTasks(),
    timeline: [
      { id: 'tl-1', time: '09:00', title: 'Morning planning & deep work', completed: false },
      { id: 'tl-2', time: '12:30', title: 'Lunch & short walk', completed: false },
      { id: 'tl-3', time: '15:00', title: 'Wrap up & review progress', completed: false },
    ],
    habits: [
      { id: 'hab-1', name: 'Hydrate 500ml', completedDates: [] },
      { id: 'hab-2', name: '10m movement', completedDates: [] },
      { id: 'hab-3', name: 'Read 15 pages', completedDates: [] },
    ],
    focus: {
      mode: 'focus',
      completedToday: 0,
    },
  }
}

/**
 * Resets daily-scoped data when the local calendar date changes,
 * while preserving persistent user settings and habit streak history.
 */
export function applyDailyReset(
  state: DashboardState,
  todayKey: string = getLocalDateKey(),
): DashboardState {
  if (state.lastActiveDate === todayKey) {
    return state
  }

  return {
    ...state,
    lastActiveDate: todayKey,
    topTasks: createEmptyTopTasks(),
    timeline: state.timeline.map((block) => ({ ...block, completed: false })),
    focus: {
      ...state.focus,
      completedToday: 0,
    },
  }
}

export function loadDashboardState(): DashboardState {
  const todayKey = getLocalDateKey()
  const fallback = createDefaultState(todayKey)

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback

    const parsed = JSON.parse(raw) as Partial<DashboardState> | null
    if (!parsed || parsed.version !== 1) return fallback

    const hydrated: DashboardState = {
      version: 1,
      lastActiveDate:
        typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : todayKey,
      userName: typeof parsed.userName === 'string' ? parsed.userName : '',
      topTasks: Array.isArray(parsed.topTasks) ? parsed.topTasks : fallback.topTasks,
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline : fallback.timeline,
      habits: Array.isArray(parsed.habits) ? parsed.habits : fallback.habits,
      focus:
        parsed.focus && typeof parsed.focus.completedToday === 'number'
          ? parsed.focus
          : fallback.focus,
    }

    return applyDailyReset(hydrated, todayKey)
  } catch {
    return fallback
  }
}

export function saveDashboardState(state: DashboardState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore quota or private-browsing storage errors gracefully.
  }
}
