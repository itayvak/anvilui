import { useState } from 'react'
import {
    Chip,
    FilterChip,
    InputChip,
    Switch,
    Typography,
    useSnackbar,
} from 'anvilui'
import { Row, Section, Labeled, SelectControl } from '../ui'

const filterLabels = ['Small', 'Medium', 'Large', 'Extra large']
const chipSizes = ['normal', 'small'] as const

export function ChipPlayground() {
    const snackbar = useSnackbar()
    const [disabled, setDisabled] = useState(false)
    const [size, setSize] = useState<(typeof chipSizes)[number]>('normal')
    const [selected, setSelected] = useState<string[]>(['Medium'])
    const [people, setPeople] = useState(['Alice', 'Bob', 'Charlie'])

    return (
        <>
            <Section title="Chip (assist, suggestion)">
                <Row>
                    <SelectControl
                        label="size"
                        value={size}
                        options={chipSizes}
                        onChange={setSize}
                    />
                    <Labeled label="disabled">
                        <Switch
                            checked={disabled}
                            onCheckedChange={setDisabled}
                        />
                    </Labeled>
                </Row>
                <Row>
                    <Chip
                        size={size}
                        disabled={disabled}
                        startIcon="event"
                        onClick={() => snackbar.show({ message: 'Added' })}
                    >
                        Add to calendar
                    </Chip>
                    <Chip
                        size={size}
                        disabled={disabled}
                        startIcon="directions"
                    >
                        Directions
                    </Chip>
                    <Chip size={size} disabled={disabled}>
                        Sounds good!
                    </Chip>
                </Row>
            </Section>
            <Section title="FilterChip">
                <Row>
                    {filterLabels.map((label) => (
                        <FilterChip
                            key={label}
                            size={size}
                            disabled={disabled}
                            pressed={selected.includes(label)}
                            onPressedChange={(on) =>
                                setSelected((s) =>
                                    on
                                        ? [...s, label]
                                        : s.filter((x) => x !== label)
                                )
                            }
                        >
                            {label}
                        </FilterChip>
                    ))}
                </Row>
                <Typography>selected: {selected.join(', ')}</Typography>
            </Section>
            <Section title="InputChip">
                <Row>
                    {people.map((name) => (
                        <InputChip
                            key={name}
                            size={size}
                            disabled={disabled}
                            startIcon="person"
                            removeLabel={`Remove ${name}`}
                            onRemove={() =>
                                setPeople((p) => p.filter((x) => x !== name))
                            }
                        >
                            {name}
                        </InputChip>
                    ))}
                    {people.length === 0 && (
                        <Chip
                            size={size}
                            onClick={() =>
                                setPeople(['Alice', 'Bob', 'Charlie'])
                            }
                        >
                            Reset
                        </Chip>
                    )}
                </Row>
            </Section>
            <Section title="InputChip (static, no onRemove)">
                <Row>
                    <InputChip size={size} disabled={disabled}>
                        Draft
                    </InputChip>
                    <InputChip
                        size={size}
                        disabled={disabled}
                        startIcon="label"
                    >
                        design
                    </InputChip>
                    <InputChip
                        size={size}
                        disabled={disabled}
                        startIcon="schedule"
                    >
                        A much longer static label
                    </InputChip>
                </Row>
            </Section>
        </>
    )
}
