/** Icons share one weight and one box. */
function Icon({ d }: { d: string }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

export const BackIcon = () => <Icon d="M14.5 5 7.5 12l7 7" />
export const NextIcon = () => <Icon d="M5 12h13M12.5 6l6 6-6 6" />
export const HearIcon = () => <Icon d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
export const BookIcon = () => <Icon d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 1.5 8.5 1.5s5-2 8.5-1.5V5C17 4.5 14 5 12 6.5v13" />
export const PencilIcon = () => <Icon d="M4.5 19.5l1-4.5L16.5 4l3.5 3.5L9 18.5ZM14 6.5l3.5 3.5" />
export const AgainIcon = () => <Icon d="M19 12a7 7 0 1 1-2.2-5.1M19 4v4h-4" />
/** Reading aloud to someone. No people: only animals live here. */
export const SpeechIcon = () => <Icon d="M5.5 5h13A1.5 1.5 0 0 1 20 6.5v8a1.5 1.5 0 0 1-1.5 1.5H12l-4.5 4v-4h-2A1.5 1.5 0 0 1 4 14.5v-8A1.5 1.5 0 0 1 5.5 5ZM8 9h8M8 12h5" />
/** Two arrows, one each way: change to another. */
export const SwitchIcon = () => <Icon d="M5 8.5h14M15.5 5 19 8.5 15.5 12M19 15.5H5M8.5 12 5 15.5 8.5 19" />
