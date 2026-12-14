import { motion, MotionConfig, type Variants } from 'motion/react'
import { AmbientBackground } from './components/AmbientBackground'
import { DayTimelineCard } from './components/DayTimelineCard'
import { FocusTimerCard } from './components/FocusTimerCard'
import { GreetingCard } from './components/GreetingCard'
import { HabitStreaksCard } from './components/HabitStreaksCard'
import { TopTasksCard } from './components/TopTasksCard'
import { useDashboardStore } from './hooks/useDashboardStore'

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
}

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
  } = useDashboardStore()

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-svh w-full overflow-x-hidden text-slate-100">
        <AmbientBackground />

        <main className="relative z-10 mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-12"
          >
            <GreetingCard
              userName={state.userName}
              onUpdateName={setUserName}
              localDateKey={state.lastActiveDate}
            />
            <TopTasksCard
              tasks={state.topTasks}
              onUpdateText={updateTopTaskText}
              onToggle={toggleTopTask}
              onClear={clearTopTask}
              onAdd={() => addTopTask()}
            />
            <DayTimelineCard
              blocks={state.timeline}
              onAdd={addTimelineBlock}
              onToggle={toggleTimelineBlock}
              onRemove={removeTimelineBlock}
            />
            <HabitStreaksCard
              habits={state.habits}
              localDateKey={state.lastActiveDate}
              onToggleToday={toggleHabitToday}
              onAdd={addHabit}
              onRemove={removeHabit}
            />
            <FocusTimerCard
              mode={state.focus.mode}
              completedToday={state.focus.completedToday}
              onChangeMode={setFocusMode}
              onCompleteFocus={incrementFocusCompleted}
            />
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  )
}

export default App
