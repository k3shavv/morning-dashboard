import { useCallback, useEffect, useState } from 'react'
import {
  applyDailyReset,
  createDefaultWindows,
  getLocalDateKey,
  loadDashboardState,
  saveDashboardState,
  type DashboardState,
  type FocusMode,
  type WindowId,
} from '../lib/storage'

export function useDashboardStore() {
  const [state, setState] = useState<DashboardState>(() => loadDashboardState())

  useEffect(() => {
    saveDashboardState(state)
  }, [state])

  // Check for local-date rollover when tab regains focus or crosses midnight.
  useEffect(() => {
    const checkRollover = () => {
      const todayKey = getLocalDateKey()
      setState((prev) => applyDailyReset(prev, todayKey))
    }

    const interval = window.setInterval(checkRollover, 30_000)
    window.addEventListener('focus', checkRollover)
    document.addEventListener('visibilitychange', checkRollover)

    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', checkRollover)
      document.removeEventListener('visibilitychange', checkRollover)
    }
  }, [])

  const setUserName = useCallback((userName: string) => {
    setState((prev) => ({ ...prev, userName }))
  }, [])

  const updateTopTaskText = useCallback((id: string, text: string) => {
    setState((prev) => ({
      ...prev,
      topTasks: prev.topTasks.map((task) =>
        task.id === id
          ? {
              ...task,
              text,
              completed: text.trim().length === 0 ? false : task.completed,
            }
          : task,
      ),
    }))
  }, [])

  const toggleTopTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      topTasks: prev.topTasks.map((task) =>
        task.id === id && task.text.trim().length > 0
          ? { ...task, completed: !task.completed }
          : task,
      ),
    }))
  }, [])

  const clearTopTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      topTasks: prev.topTasks.filter((task) => task.id !== id),
    }))
  }, [])

  const addTopTask = useCallback((text: string = '') => {
    setState((prev) => ({
      ...prev,
      topTasks: [
        ...prev.topTasks,
        {
          id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          text: text.trim(),
          completed: false,
        },
      ],
    }))
  }, [])

  const addTimelineBlock = useCallback((time: string, title: string) => {
    const trimmed = title.trim()
    if (!trimmed || !time) return
    setState((prev) => {
      const next = [
        ...prev.timeline,
        {
          id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          time,
          title: trimmed,
          completed: false,
        },
      ].sort((a, b) => a.time.localeCompare(b.time))
      return { ...prev, timeline: next }
    })
  }, [])

  const toggleTimelineBlock = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      timeline: prev.timeline.map((block) =>
        block.id === id ? { ...block, completed: !block.completed } : block,
      ),
    }))
  }, [])

  const removeTimelineBlock = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      timeline: prev.timeline.filter((block) => block.id !== id),
    }))
  }, [])

  const toggleHabitToday = useCallback((id: string) => {
    const todayKey = getLocalDateKey()
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((habit) => {
        if (habit.id !== id) return habit
        const exists = habit.completedDates.includes(todayKey)
        const nextDates = exists
          ? habit.completedDates.filter((d) => d !== todayKey)
          : [...habit.completedDates, todayKey]
        return { ...habit, completedDates: nextDates }
      }),
    }))
  }, [])

  const addHabit = useCallback((name: string) => {
    const trimmed = name.trim()
    if (!trimmed) return
    setState((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        {
          id: `hab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: trimmed,
          completedDates: [],
        },
      ],
    }))
  }, [])

  const removeHabit = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((habit) => habit.id !== id),
    }))
  }, [])

  const setFocusMode = useCallback((mode: FocusMode) => {
    setState((prev) => ({
      ...prev,
      focus: { ...prev.focus, mode },
    }))
  }, [])

  const incrementFocusCompleted = useCallback(() => {
    setState((prev) => ({
      ...prev,
      focus: {
        ...prev.focus,
        completedToday: prev.focus.completedToday + 1,
      },
    }))
  }, [])

  const focusWindow = useCallback((id: WindowId) => {
    setState((prev) => {
      const maxZ = Math.max(
        ...Object.values(prev.windows).map((w) => w.zIndex),
        0,
      )
      const target = prev.windows[id]
      if (!target.closed && !target.minimized && target.zIndex === maxZ) {
        return prev
      }
      return {
        ...prev,
        windows: {
          ...prev.windows,
          [id]: {
            ...target,
            closed: false,
            minimized: false,
            zIndex: maxZ + 1,
          },
        },
      }
    })
  }, [])

  const moveWindow = useCallback((id: WindowId, x: number, y: number) => {
    setState((prev) => ({
      ...prev,
      windows: {
        ...prev.windows,
        [id]: {
          ...prev.windows[id],
          x: Math.round(x),
          y: Math.round(y),
        },
      },
    }))
  }, [])

  const minimizeWindow = useCallback((id: WindowId) => {
    setState((prev) => ({
      ...prev,
      windows: {
        ...prev.windows,
        [id]: {
          ...prev.windows[id],
          minimized: true,
        },
      },
    }))
  }, [])

  const closeWindow = useCallback((id: WindowId) => {
    setState((prev) => ({
      ...prev,
      windows: {
        ...prev.windows,
        [id]: {
          ...prev.windows[id],
          closed: true,
        },
      },
    }))
  }, [])

  const toggleTaskbarWindow = useCallback((id: WindowId) => {
    setState((prev) => {
      const target = prev.windows[id]
      const maxZ = Math.max(
        ...Object.values(prev.windows).map((w) => w.zIndex),
        0,
      )
      const isFrontmost = !target.closed && !target.minimized && target.zIndex === maxZ
      if (isFrontmost) {
        return {
          ...prev,
          windows: {
            ...prev.windows,
            [id]: { ...target, minimized: true },
          },
        }
      }
      return {
        ...prev,
        windows: {
          ...prev.windows,
          [id]: {
            ...target,
            closed: false,
            minimized: false,
            zIndex: maxZ + 1,
          },
        },
      }
    })
  }, [])

  const resetWindowLayout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      windows: createDefaultWindows(),
    }))
  }, [])

  const toggleCrt = useCallback(() => {
    setState((prev) => ({
      ...prev,
      prefs: { ...prev.prefs, crtEnabled: !prev.prefs.crtEnabled },
    }))
  }, [])

  const toggleSound = useCallback(() => {
    setState((prev) => ({
      ...prev,
      prefs: { ...prev.prefs, soundEnabled: !prev.prefs.soundEnabled },
    }))
  }, [])

  return {
    state,
    setState,
    setUserName,
    updateTopTaskText,
    toggleTopTask,
    clearTopTask,
    addTopTask,
    addTimelineBlock,
    toggleTimelineBlock,
    removeTimelineBlock,
    toggleHabitToday,
    addHabit,
    removeHabit,
    setFocusMode,
    incrementFocusCompleted,
    focusWindow,
    moveWindow,
    minimizeWindow,
    closeWindow,
    toggleTaskbarWindow,
    resetWindowLayout,
    toggleCrt,
    toggleSound,
  }
}
