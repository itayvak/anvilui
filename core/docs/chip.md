# Chip, FilterChip, InputChip

Compact elements for actions, filters and entered values.

```ts
import { Chip, FilterChip, InputChip } from 'anvilui'
import type { ChipProps, FilterChipProps, InputChipProps } from 'anvilui'
```

| Component | Is | Own props |
| --- | --- | --- |
| `Chip` | a button (suggestion / quick action) | `startIcon?: MaterialSymbol`; Base UI Button props |
| `FilterChip` | an on/off toggle with a checkmark | `pressed` / `defaultPressed` / `onPressedChange(pressed, details)`; Base UI Toggle props |
| `InputChip` | a value (`<span>`), removable or static | `onRemove?: () => void` (omit for a static chip), `removeLabel?: string` (default `'Remove'`), `startIcon?`, `disabled?` |

All three take `size?: 'small' | 'normal'` (default `'normal'`): 28 or 32px tall. Chips have no `color` or `fillType` props.

```tsx
import { useState } from 'react'
import { Chip, FilterChip, InputChip } from 'anvilui'

export function Example() {
    const [vegan, setVegan] = useState(false)
    const [tags, setTags] = useState(['react', 'design'])
    return (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Chip startIcon="event" onClick={() => console.log('added')}>
                Add to calendar
            </Chip>
            <FilterChip size="small" pressed={vegan} onPressedChange={setVegan}>
                Vegan
            </FilterChip>
            {tags.map((tag) => (
                <InputChip
                    key={tag}
                    removeLabel={`Remove ${tag}`}
                    onRemove={() => setTags(tags.filter((t) => t !== tag))}
                >
                    {tag}
                </InputChip>
            ))}
            <InputChip startIcon="label">Draft</InputChip>
        </div>
    )
}
```

- `InputChip` animates out, then calls `onRemove`. Remove the item from your state there; if you keep it, the chip reappears.
- `InputChip` without `onRemove` has no remove button and isn't interactive: use it for read-only tags and status labels. Don't use `Chip` for that, it's always a button.
- Lay chips out in a flex row with `gap`.
