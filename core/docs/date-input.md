# DateInput

A text field for a date, typed in the user's locale format or picked from a calendar popup. **The value is a `"YYYY-MM-DD"` string, not a `Date`.** With `range`, it takes a start and an end date.

```ts
import { DateInput } from 'anvilui'
import type { DateInputProps, DateRange } from 'anvilui'
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` / `defaultValue` | `string \| null` | `null` | `"YYYY-MM-DD"`. |
| `onValueChange` | `(value: string \| null) => void` | | `null` when cleared. |
| `range` | `boolean` | `false` | Pick a start and an end date. `value` / `defaultValue` become `DateRange \| null` (`{ start, end }`, both `"YYYY-MM-DD"`, `start` ≤ `end`), and `onValueChange` gets one once both ends are set. |
| `label` | `ReactNode` | | Either this or `aria-label`. |
| `size` | `'small' \| 'normal'` | `'normal'` | |
| `name` | `string` | | Submits `"YYYY-MM-DD"` with the form (also when the name comes from a `Field`). A range submits `"YYYY-MM-DD/YYYY-MM-DD"`. |
| `className`, `style` | | | On the wrapper; `ref` and other props go on the `<input>`. |
| `disabled`, `required`, `id`, `onBlur` | | | On the `<input>`. |

No `min` / `max` / disabled dates. In the popup, clicking the month or year opens a list to jump to (see [Calendar](calendar.md)).

```tsx
import { useState } from 'react'
import { DateInput } from 'anvilui'

export function Example() {
    const [start, setStart] = useState<string | null>('2026-11-06')
    return (
        <form>
            <DateInput
                label="Start date"
                value={start}
                onValueChange={setStart}
                name="start"
            />
            {/* Submits start=2026-11-06, not the text shown in the field */}
        </form>
    )
}
```

## Range

One field holds both dates ("11/06/2026 – 11/10/2026"). In the calendar, the first click sets the start and the second the end, in either order; the popup closes after the second. Typed text needs both dates, with anything between them.

```tsx
import { useState } from 'react'
import { DateInput } from 'anvilui'
import type { DateRange } from 'anvilui'

export function Example() {
    const [trip, setTrip] = useState<DateRange | null>({
        start: '2026-11-06',
        end: '2026-11-10',
    })
    return (
        <form>
            <DateInput
                range
                label="Trip"
                value={trip}
                onValueChange={setTrip}
                name="trip"
            />
            {/* Submits trip=2026-11-06/2026-11-10 */}
        </form>
    )
}
```

Not `[start, end]` or `{ from, to }`. Server side, `String(formData.get('trip')).split('/')` gives the two dates.

Convert: `new Date(value + 'T00:00')` for a local `Date`; back with `date.toISOString().slice(0, 10)` (UTC) or format it yourself.
