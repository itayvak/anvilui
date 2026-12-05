import { useEffect, useRef, useState } from 'react'
import { Icon } from '../Icon/Icon'
import { IconButton } from '../IconButton/IconButton'
import { cx } from '../../utils'
import { spanOf, toIso, toSpan, type DateRange } from '../../datetime'
import { checkRangeValue } from '../../dev'
import './calendar.css'

export type CalendarProps = Omit<
    React.ComponentProps<'div'>,
    'defaultValue' | 'onChange'
> &
    (
        | {
              /** Pick a start and an end date instead of one date. @default false */
              range?: false
              /** The picked date as `"YYYY-MM-DD"` (like `<input type="date">`), or `null` for none. */
              value?: string | null
              /** Starting date when `value` isn't controlled. @default null */
              defaultValue?: string | null
              /** Called with the picked `"YYYY-MM-DD"`. */
              onValueChange?: (value: string) => void
          }
        | {
              /** Pick a start and an end date instead of one date. @default false */
              range: true
              /** The picked range as `{ start, end }` `"YYYY-MM-DD"` strings, or `null` for none. */
              value?: DateRange | null
              /** Starting range when `value` isn't controlled. @default null */
              defaultValue?: DateRange | null
              /** Called once both ends are picked, with `start` on or before `end`. */
              onValueChange?: (value: DateRange) => void
          }
    )

// 0 = Sunday. Intl.Locale's week info isn't in every browser yet.
function localeWeekStart(): number {
    try {
        const locale = new Intl.Locale(navigator.language) as Intl.Locale & {
            getWeekInfo?: () => { firstDay: number }
            weekInfo?: { firstDay: number }
        }
        const info = locale.getWeekInfo?.() ?? locale.weekInfo
        return info ? info.firstDay % 7 : 0
    } catch {
        return 0
    }
}

// Years listed in the year picker, widened to take in the shown year
const firstYear = 1900
const lastYear = 2100

/**
 * A month grid to pick a date, or with `range` a start and an end date. Arrow keys move by day and week, Page
 * Up/Down by month (with Shift, by year), Home/End to the ends of the week.
 * Clicking the month or year in the header lists them to jump to.
 * The first weekday and all names follow the user's locale. Values are
 * `"YYYY-MM-DD"` strings, not `Date` objects.
 *
 * @example
 * <Calendar value={date} onValueChange={setDate} />
 * <Calendar range value={trip} onValueChange={setTrip} />
 */
export function Calendar({
    range = false,
    value: valueProp,
    defaultValue = null,
    onValueChange,
    className,
    ...props
}: CalendarProps) {
    if (process.env.NODE_ENV !== 'production' && range) {
        checkRangeValue(valueProp ?? defaultValue, 'Calendar', 'calendar.md')
    }
    const [internal, setInternal] = useState<string | DateRange | null>(
        defaultValue
    )
    const selection = toSpan(valueProp !== undefined ? valueProp : internal)
    // In a range, the first day picked, until the second one is
    const [anchor, setAnchor] = useState<Date | null>(null)
    const [hovered, setHovered] = useState<Date | null>(null)
    const [focused, setFocused] = useState(() => {
        const now = new Date()
        return (
            selection?.start ??
            new Date(now.getFullYear(), now.getMonth(), now.getDate())
        )
    })
    // A new value from outside (controlled, or picked) shows its month,
    // unless the focused day is already one of its ends
    const selectionKey =
        selection && `${toIso(selection.start)}/${toIso(selection.end)}`
    const [shownSelection, setShownSelection] = useState(selectionKey)
    if (selectionKey !== shownSelection) {
        setShownSelection(selectionKey)
        setAnchor(null)
        const at = toIso(focused)
        if (
            selection &&
            at !== toIso(selection.start) &&
            at !== toIso(selection.end)
        )
            setFocused(selection.start)
    }
    const [weekStart] = useState(localeWeekStart)
    // The day grid, or a list of months or years to jump to
    const [view, setView] = useState<'day' | 'month' | 'year'>('day')
    const dayRef = useRef<HTMLButtonElement>(null)
    const listRef = useRef<HTMLDivElement>(null)
    const moveFocus = useRef(false)
    const year = focused.getFullYear()
    const month = focused.getMonth()

    // Keyboard moves take focus along; the arrow buttons leave it where it is
    useEffect(() => {
        if (moveFocus.current) dayRef.current?.focus()
        moveFocus.current = false
    }, [focused, view])

    // An opened list starts at the shown month or year, centered
    useEffect(() => {
        const list = listRef.current
        const current = list?.querySelector<HTMLElement>('[tabindex="0"]')
        if (!list || !current) return
        list.scrollTop =
            current.offsetTop - (list.clientHeight - current.offsetHeight) / 2
        current.focus({ preventScroll: true })
    }, [view])

    const go = (d: Date, focus = true) => {
        moveFocus.current = focus
        setFocused(d)
    }

    // Same day in another month, or its last day if that's shorter
    const shiftMonths = (n: number, focus = false) => {
        const first = new Date(year, month + n, 1)
        const last = new Date(first.getFullYear(), first.getMonth() + 1, 0)
        go(
            new Date(
                first.getFullYear(),
                first.getMonth(),
                Math.min(focused.getDate(), last.getDate())
            ),
            focus
        )
    }

    const toggleView = (next: 'month' | 'year') =>
        setView((v) => (v === next ? 'day' : next))

    // Picking from a list goes back to the grid, with focus on the day
    const pick = (y: number, m: number) => {
        const last = new Date(y, m + 1, 0).getDate()
        moveFocus.current = true
        setFocused(new Date(y, m, Math.min(focused.getDate(), last)))
        setView('day')
    }

    const select = (d: Date) => {
        setFocused(d)
        if (range && !anchor) {
            setAnchor(d)
            return
        }
        const span = anchor ? spanOf(anchor, d) : null
        const next = span
            ? { start: toIso(span.start), end: toIso(span.end) }
            : toIso(d)
        setAnchor(null)
        setInternal(next)
        ;(onValueChange as ((v: string | DateRange) => void) | undefined)?.(
            next
        )
    }

    const today = toIso(new Date())
    const focusedIso = toIso(focused)
    // While picking a range, show it running to the hovered or focused day
    const shown = anchor ? spanOf(anchor, hovered ?? focused) : selection
    const shownStart = shown && toIso(shown.start)
    const shownEnd = shown && toIso(shown.end)
    const isBand = range && shownStart !== shownEnd

    const offset = (new Date(year, month, 1).getDay() - weekStart + 7) % 7
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells: (Date | null)[] = [
        ...Array<null>(offset).fill(null),
        ...Array.from(
            { length: daysInMonth },
            (_, i) => new Date(year, month, i + 1)
        ),
    ]
    while (cells.length % 7) cells.push(null)
    const weeks = Array.from({ length: cells.length / 7 }, (_, i) =>
        cells.slice(i * 7, i * 7 + 7)
    )

    // 1 Jan 2023 was a Sunday
    const weekdays = Array.from(
        { length: 7 },
        (_, i) => new Date(2023, 0, 1 + ((weekStart + i) % 7))
    )
    const weekdayShort = new Intl.DateTimeFormat(undefined, {
        weekday: 'narrow',
    })
    const weekdayLong = new Intl.DateTimeFormat(undefined, { weekday: 'long' })
    const dayName = new Intl.DateTimeFormat(undefined, { dateStyle: 'full' })
    const monthName = new Intl.DateTimeFormat(undefined, { month: 'short' })
    const monthLong = new Intl.DateTimeFormat(undefined, { month: 'long' })
    const monthYear = new Intl.DateTimeFormat(undefined, {
        month: 'long',
        year: 'numeric',
    })

    const onKeyDown = (e: React.KeyboardEvent) => {
        const steps: Record<string, number> = {
            ArrowLeft: -1,
            ArrowRight: 1,
            ArrowUp: -7,
            ArrowDown: 7,
        }
        const day = focused.getDate()
        const intoWeek = (focused.getDay() - weekStart + 7) % 7
        if (e.key in steps) go(new Date(year, month, day + steps[e.key]))
        else if (e.key === 'PageUp') shiftMonths(e.shiftKey ? -12 : -1, true)
        else if (e.key === 'PageDown') shiftMonths(e.shiftKey ? 12 : 1, true)
        else if (e.key === 'Home') go(new Date(year, month, day - intoWeek))
        else if (e.key === 'End') go(new Date(year, month, day + 6 - intoWeek))
        else return
        e.preventDefault()
    }

    // Arrow keys and Home/End move between the list's options
    const onListKeyDown = (e: React.KeyboardEvent) => {
        const options = [
            ...(listRef.current?.querySelectorAll<HTMLElement>(
                '.avl-calendar-option'
            ) ?? []),
        ]
        const at = options.indexOf(document.activeElement as HTMLElement)
        const to =
            e.key === 'ArrowDown'
                ? at + 1
                : e.key === 'ArrowUp'
                  ? at - 1
                  : e.key === 'Home'
                    ? 0
                    : e.key === 'End'
                      ? options.length - 1
                      : null
        if (to == null) return
        e.preventDefault()
        options[Math.max(0, Math.min(to, options.length - 1))]?.focus()
    }

    const listOptions =
        view === 'month'
            ? Array.from({ length: 12 }, (_, m) => ({
                  key: m,
                  label: monthLong.format(new Date(2000, m, 1)),
                  current: m === month,
                  onClick: () => pick(year, m),
              }))
            : Array.from(
                  {
                      length:
                          Math.max(lastYear, year) -
                          Math.min(firstYear, year) +
                          1,
                  },
                  (_, i) => {
                      const y = Math.min(firstYear, year) + i
                      return {
                          key: y,
                          label: String(y),
                          current: y === year,
                          onClick: () => pick(y, month),
                      }
                  }
              )

    return (
        <div
            {...props}
            data-view={view}
            className={cx('avl-calendar', className)}
        >
            <div className="avl-calendar-header">
                <div className="avl-calendar-nav">
                    <IconButton
                        icon="chevron_left"
                        fillType="text"
                        color="container"
                        aria-label="Previous month"
                        onClick={() => shiftMonths(-1)}
                    />
                    <button
                        type="button"
                        className="avl-calendar-nav-label"
                        aria-label={`${monthLong.format(focused)}, choose month`}
                        aria-expanded={view === 'month'}
                        onClick={() => toggleView('month')}
                    >
                        <span aria-live="polite">
                            {monthName.format(focused)}
                        </span>
                        <Icon name="arrow_drop_down" />
                    </button>
                    <IconButton
                        icon="chevron_right"
                        fillType="text"
                        color="container"
                        aria-label="Next month"
                        onClick={() => shiftMonths(1)}
                    />
                </div>
                <div className="avl-calendar-nav">
                    <IconButton
                        icon="chevron_left"
                        fillType="text"
                        color="container"
                        aria-label="Previous year"
                        onClick={() => shiftMonths(-12)}
                    />
                    <button
                        type="button"
                        className="avl-calendar-nav-label"
                        aria-label={`${year}, choose year`}
                        aria-expanded={view === 'year'}
                        onClick={() => toggleView('year')}
                    >
                        <span aria-live="polite">{year}</span>
                        <Icon name="arrow_drop_down" />
                    </button>
                    <IconButton
                        icon="chevron_right"
                        fillType="text"
                        color="container"
                        aria-label="Next year"
                        onClick={() => shiftMonths(12)}
                    />
                </div>
            </div>
            <div className="avl-calendar-body">
                <table
                    className="avl-calendar-grid"
                    role="grid"
                    aria-label={monthYear.format(focused)}
                    aria-multiselectable={range || undefined}
                    onKeyDown={onKeyDown}
                    onPointerLeave={() => setHovered(null)}
                >
                    <thead>
                        <tr>
                            {weekdays.map((d) => (
                                <th
                                    key={d.getDay()}
                                    scope="col"
                                    abbr={weekdayLong.format(d)}
                                    className="avl-calendar-weekday"
                                >
                                    {weekdayShort.format(d)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {weeks.map((week, w) => (
                            <tr key={w}>
                                {week.map((d, i) => {
                                    if (!d) return <td key={i} />
                                    const iso = toIso(d)
                                    const isFocused = iso === focusedIso
                                    // ISO dates sort as strings
                                    const inShown =
                                        shownStart != null &&
                                        shownEnd != null &&
                                        iso >= shownStart &&
                                        iso <= shownEnd
                                    const isEnd =
                                        iso === shownStart || iso === shownEnd
                                    return (
                                        <td
                                            key={i}
                                            role="gridcell"
                                            aria-selected={inShown}
                                            data-range={
                                                isBand && inShown
                                                    ? iso === shownStart
                                                        ? 'start'
                                                        : iso === shownEnd
                                                          ? 'end'
                                                          : 'middle'
                                                    : undefined
                                            }
                                        >
                                            <button
                                                ref={
                                                    isFocused
                                                        ? dayRef
                                                        : undefined
                                                }
                                                type="button"
                                                className="avl-calendar-day"
                                                tabIndex={isFocused ? 0 : -1}
                                                aria-label={dayName.format(d)}
                                                aria-current={
                                                    iso === today
                                                        ? 'date'
                                                        : undefined
                                                }
                                                data-selected={
                                                    isEnd || undefined
                                                }
                                                onClick={() => select(d)}
                                                onPointerEnter={
                                                    anchor
                                                        ? () => setHovered(d)
                                                        : undefined
                                                }
                                            >
                                                {d.getDate()}
                                            </button>
                                        </td>
                                    )
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
                {view !== 'day' && (
                    <div
                        ref={listRef}
                        className="avl-calendar-list"
                        role="group"
                        aria-label={view === 'month' ? 'Months' : 'Years'}
                        onKeyDown={onListKeyDown}
                    >
                        {listOptions.map((o) => (
                            <button
                                key={o.key}
                                type="button"
                                className="avl-calendar-option"
                                tabIndex={o.current ? 0 : -1}
                                aria-pressed={o.current}
                                onClick={o.onClick}
                            >
                                <span className="avl-calendar-option-check">
                                    {o.current && <Icon name="check" />}
                                </span>
                                {o.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
