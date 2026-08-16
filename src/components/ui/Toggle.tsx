interface ToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
  /** Accessible name for the switch (e.g. "Dark Mode"). */
  label?: string
}

/**
 * ON/OFF switch. Shows its current state both visually (knob position) and
 * as text ("ON"/"OFF") so the state is unambiguous.
 */
export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-9 w-[4.5rem] shrink-0 items-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 ${
        checked
          ? 'border-orange-600 bg-orange-600'
          : 'border-gray-300 bg-gray-200 dark:border-gray-700 dark:bg-gray-800'
      }`}
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full bg-white text-[10px] font-bold shadow transition-transform ${
          checked ? 'translate-x-9 text-orange-600' : 'translate-x-1 text-gray-500'
        }`}
      >
        {checked ? 'ON' : 'OFF'}
      </span>
    </button>
  )
}
