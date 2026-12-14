import { MotionConfig } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { AchievementPopup } from './components/AchievementPopup'
import { BootScreen } from './components/BootScreen'
import { DayTimelineCard } from './components/DayTimelineCard'
import { APP_WINDOWS, DesktopIcons } from './components/DesktopIcons'
import { FocusTimerCard } from './components/FocusTimerCard'
import { GreetingCard } from './components/GreetingCard'
import { HabitStreaksCard } from './components/HabitStreaksCard'
import { getWindowPixelIcon } from './components/PixelIcons'
import { PixelWallpaper } from './components/PixelWallpaper'
import { RetroWindow } from './components/RetroWindow'
import { Taskbar } from './components/Taskbar'
import { TopTasksCard } from './components/TopTasksCard'
import { useDashboardStore } from './hooks/useDashboardStore'
import { playRetroClick } from './lib/sound'

export function App() {
  const {
    state,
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
  } = useDashboardStore()

  const [booting, setBooting] = useState(true)
  const [showAchievement, setShowAchievement] = useState(false)

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 768px)').matches
      : true,
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const update = () => setIsDesktop(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  const maxZ = Math.max(...Object.values(state.windows).map((w) => w.zIndex), 0)
  const populatedTasks = state.topTasks.filter((t) => t.text.trim().length > 0)
  const completedTasks = populatedTasks.filter((t) => t.completed).length
  const totalTasks = Math.max(populatedTasks.length, state.topTasks.length)
  const allThreeDone =
    completedTasks >= 3 && completedTasks === populatedTasks.length

  const prevAllDoneRef = useRef(allThreeDone)
  useEffect(() => {
    if (!prevAllDoneRef.current && allThreeDone) {
      setShowAchievement(true)
    }
    prevAllDoneRef.current = allThreeDone
  }, [allThreeDone])

  useEffect(() => {
    if (!showAchievement) return
    const timer = window.setTimeout(() => setShowAchievement(false), 4500)
    return () => window.clearTimeout(timer)
  }, [showAchievement])

  // Optional retro click sounds (muted by default)
  useEffect(() => {
    if (!state.prefs.soundEnabled) return
    const handlePointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button')) {
        playRetroClick()
      }
    }
    window.addEventListener('pointerdown', handlePointerDown, { passive: true })
    return () => window.removeEventListener('pointerdown', handlePointerDown)
  }, [state.prefs.soundEnabled])

  const windowMeta = Object.fromEntries(APP_WINDOWS.map((w) => [w.id, w])) as Record<
    (typeof APP_WINDOWS)[number]['id'],
    (typeof APP_WINDOWS)[number]
  >

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-svh w-full overflow-x-hidden pb-16">
        <PixelWallpaper />

        <main className="relative z-10 min-h-[calc(100svh-3.5rem)] w-full p-3 sm:p-4">
          <DesktopIcons windows={state.windows} onOpenWindow={focusWindow} />

          <div
            className={
              isDesktop
                ? 'relative min-h-[840px] w-full'
                : 'flex flex-col gap-4'
            }
          >
            <RetroWindow
              id="greeting"
              title={windowMeta.greeting.title}
              titleBarClass={windowMeta.greeting.titleBarClass}
              icon={getWindowPixelIcon('greeting', 'h-3.5 w-3.5')}
              layout={state.windows.greeting}
              isDesktop={isDesktop}
              isFocused={state.windows.greeting.zIndex === maxZ}
              desktopWidthClass="md:w-[880px]"
              onFocus={focusWindow}
              onMove={moveWindow}
              onMinimize={minimizeWindow}
              onClose={closeWindow}
            >
              <GreetingCard
                userName={state.userName}
                onUpdateName={setUserName}
                localDateKey={state.lastActiveDate}
              />
            </RetroWindow>

            <RetroWindow
              id="tasks"
              title={windowMeta.tasks.title}
              titleBarClass={windowMeta.tasks.titleBarClass}
              icon={getWindowPixelIcon('tasks', 'h-3.5 w-3.5')}
              layout={state.windows.tasks}
              isDesktop={isDesktop}
              isFocused={state.windows.tasks.zIndex === maxZ}
              desktopWidthClass="md:w-[430px]"
              onFocus={focusWindow}
              onMove={moveWindow}
              onMinimize={minimizeWindow}
              onClose={closeWindow}
            >
              <TopTasksCard
                tasks={state.topTasks}
                onUpdateText={updateTopTaskText}
                onToggle={toggleTopTask}
                onClear={clearTopTask}
                onAdd={() => addTopTask()}
              />
            </RetroWindow>

            <RetroWindow
              id="timeline"
              title={windowMeta.timeline.title}
              titleBarClass={windowMeta.timeline.titleBarClass}
              icon={getWindowPixelIcon('timeline', 'h-3.5 w-3.5')}
              layout={state.windows.timeline}
              isDesktop={isDesktop}
              isFocused={state.windows.timeline.zIndex === maxZ}
              desktopWidthClass="md:w-[430px]"
              onFocus={focusWindow}
              onMove={moveWindow}
              onMinimize={minimizeWindow}
              onClose={closeWindow}
            >
              <DayTimelineCard
                blocks={state.timeline}
                onAdd={addTimelineBlock}
                onToggle={toggleTimelineBlock}
                onRemove={removeTimelineBlock}
              />
            </RetroWindow>

            <RetroWindow
              id="habits"
              title={windowMeta.habits.title}
              titleBarClass={windowMeta.habits.titleBarClass}
              icon={getWindowPixelIcon('habits', 'h-3.5 w-3.5')}
              layout={state.windows.habits}
              isDesktop={isDesktop}
              isFocused={state.windows.habits.zIndex === maxZ}
              desktopWidthClass="md:w-[480px]"
              onFocus={focusWindow}
              onMove={moveWindow}
              onMinimize={minimizeWindow}
              onClose={closeWindow}
            >
              <HabitStreaksCard
                habits={state.habits}
                localDateKey={state.lastActiveDate}
                onToggleToday={toggleHabitToday}
                onAdd={addHabit}
                onRemove={removeHabit}
              />
            </RetroWindow>

            <RetroWindow
              id="focus"
              title={windowMeta.focus.title}
              titleBarClass={windowMeta.focus.titleBarClass}
              icon={getWindowPixelIcon('focus', 'h-3.5 w-3.5')}
              layout={state.windows.focus}
              isDesktop={isDesktop}
              isFocused={state.windows.focus.zIndex === maxZ}
              desktopWidthClass="md:w-[380px]"
              onFocus={focusWindow}
              onMove={moveWindow}
              onMinimize={minimizeWindow}
              onClose={closeWindow}
            >
              <FocusTimerCard
                mode={state.focus.mode}
                completedToday={state.focus.completedToday}
                onChangeMode={setFocusMode}
                onCompleteFocus={incrementFocusCompleted}
              />
            </RetroWindow>
          </div>
        </main>

        <Taskbar
          windows={state.windows}
          completedTasks={completedTasks}
          totalTasks={totalTasks}
          crtEnabled={state.prefs.crtEnabled}
          soundEnabled={state.prefs.soundEnabled}
          onOpenWindow={focusWindow}
          onToggleWindow={toggleTaskbarWindow}
          onResetLayout={resetWindowLayout}
          onToggleCrt={toggleCrt}
          onToggleSound={toggleSound}
        />

        <AchievementPopup
          visible={showAchievement}
          onClose={() => setShowAchievement(false)}
        />

        {state.prefs.crtEnabled && (
          <div
            aria-hidden="true"
            className="crt-scanlines pointer-events-none fixed inset-0 z-[60] opacity-25"
          />
        )}

        {booting && <BootScreen onComplete={() => setBooting(false)} />}
      </div>
    </MotionConfig>
  )
}

export default App
