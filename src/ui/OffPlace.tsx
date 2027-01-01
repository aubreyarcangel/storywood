interface Props {
  /** The letters that come off, to make room for them. Left out where that would give the answer away. */
  room?: string | undefined
  /** The letters that came off, which now lie here. */
  holds?: string | undefined
  /** In the lesson, where the next thing to do is always lit. */
  next?: boolean
}

/**
 * The empty place under the board where a letter goes when it is taken off, the way the empty place on the board shows where one goes in.
 * A tile dragged off can be let go anywhere, and a tap sends it here too.
 */
export function OffPlace({ room, holds, next = false }: Props) {
  return (
    <span className="off-place reading" data-off data-next={next || undefined} data-filled={holds !== undefined || undefined} aria-hidden="true">
      {holds ?? (room && <span className="room">{room}</span>)}
    </span>
  )
}
