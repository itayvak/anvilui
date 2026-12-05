# Calendar

A month grid to pick a date, or with `range` a start and an end date. **Values are `"YYYY-MM-DD"` strings.** Locale-aware (first weekday, names). Clicking the month or year in the header opens a list of months or years to jump to.

```ts
import { Calendar } from 'anvilui'
import type { CalendarProps, DateRange } from 'anvilui'
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` / `defaultValue` | `string \| null` | `null` | The grid shows this date's month, and moves when `value` changes. |
| `onValueChange` | `(value: string) => void` | | |
| `range` | `boolean` | `false` | Pick a start and an end date: the first click sets one end, the second the other. `value` / `defaultValue` become `DateRange \| null` (`{ start, end }`, `start` ≤ `end`), and `onValueChange` gets one after the second click. |
| other | `<div>` props | | |

No `min` / `max` or disabled dates. For a field with a popup calendar, use [DateInput](date-input.md).

```tsx
import { useState } from 'react'
import { Calendar } from 'anvilui'

export function Example() {
    const [date, setDate] = useState<string | null>(null)
    return <Calendar value={date} onValueChange={setDate} />
}
```

```tsx
import { useState } from 'react'
import { Calendar } from 'anvilui'
import type { DateRange } from 'anvilui'

export function Example() {
    const [stay, setStay] = useState<DateRange | null>(null)
    return <Calendar range value={stay} onValueChange={setStay} />
}
```
