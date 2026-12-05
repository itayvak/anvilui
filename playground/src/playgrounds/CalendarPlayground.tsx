import { useState } from 'react'
import { Button, Calendar, Typography, type DateRange } from 'anvilui'
import { Row, Section, Stack } from '../ui'

export function CalendarPlayground() {
    const [value, setValue] = useState<string | null>('2026-02-28')
    const [range, setRange] = useState<DateRange | null>({
        start: '2026-02-24',
        end: '2026-03-03',
    })

    return (
        <>
            <Section title="Uncontrolled">
                <Calendar aria-label="Pick a date" />
            </Section>
            <Section title="Controlled">
                <Row>
                    <Calendar
                        value={value}
                        onValueChange={setValue}
                        aria-label="Pick a date"
                    />
                    <Stack>
                        <Typography type="caption">
                            value: {value ?? 'null'}
                        </Typography>
                        <Button
                            fillType="outlined"
                            onClick={() => setValue(null)}
                        >
                            Clear
                        </Button>
                    </Stack>
                </Row>
            </Section>
            <Section title="Range">
                <Row>
                    <Calendar
                        range
                        value={range}
                        onValueChange={setRange}
                        aria-label="Pick dates"
                    />
                    <Stack>
                        <Typography type="caption">
                            value:{' '}
                            {range ? `${range.start} → ${range.end}` : 'null'}
                        </Typography>
                        <Button
                            fillType="outlined"
                            onClick={() => setRange(null)}
                        >
                            Clear
                        </Button>
                    </Stack>
                </Row>
            </Section>
        </>
    )
}
