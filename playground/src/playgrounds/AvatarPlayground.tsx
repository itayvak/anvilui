import { useState } from 'react'
import { Avatar, Typography } from 'anvilui'
import { Row, Section, SelectControl } from '../ui'

const sizes = ['small', 'normal', 'big'] as const
const colors = [
    'primary',
    'tonal',
    'success',
    'warning',
    'error',
    'container',
    'surface',
] as const
const fills = ['filled', 'outlined', 'text'] as const

export function AvatarPlayground() {
    const [size, setSize] = useState<(typeof sizes)[number]>('normal')
    const [color, setColor] = useState<(typeof colors)[number]>('primary')
    const [fill, setFill] = useState<(typeof fills)[number]>('filled')
    const [clicks, setClicks] = useState(0)

    return (
        <>
            <Section title="Kinds">
                <Row>
                    <SelectControl
                        label="size"
                        value={size}
                        options={sizes}
                        onChange={setSize}
                    />
                    <SelectControl
                        label="color"
                        value={color}
                        options={colors}
                        onChange={setColor}
                    />
                    <SelectControl
                        label="fillType"
                        value={fill}
                        options={fills}
                        onChange={setFill}
                    />
                </Row>
                <Row>
                    <Avatar
                        size={size}
                        color={color}
                        fillType={fill}
                        name="Ada Lovelace"
                        src="https://i.pravatar.cc/150?img=47"
                    />
                    <Avatar
                        size={size}
                        color={color}
                        fillType={fill}
                        name="Ada Lovelace"
                    />
                    <Avatar
                        size={size}
                        color={color}
                        fillType={fill}
                        name="Plato"
                    />
                    <Avatar size={size} color={color} fillType={fill} />
                    <Avatar
                        size={size}
                        color={color}
                        fillType={fill}
                        icon="groups"
                    />
                    <Avatar size={size} color={color} fillType={fill}>
                        +3
                    </Avatar>
                </Row>
                <Typography type="caption">
                    image, initials, one name, default icon, custom icon, custom
                    content
                </Typography>
            </Section>
            <Section title="Clickable">
                <Row>
                    <Avatar
                        clickable
                        size={size}
                        color={color}
                        fillType={fill}
                        name="Ada Lovelace"
                        src="https://i.pravatar.cc/150?img=47"
                        onClick={() => setClicks((n) => n + 1)}
                    />
                    <Avatar
                        clickable
                        size={size}
                        color={color}
                        fillType={fill}
                        name="Grace Hopper"
                        onClick={() => setClicks((n) => n + 1)}
                    />
                    <Avatar
                        clickable
                        disabled
                        size={size}
                        color={color}
                        fillType={fill}
                        name="Alan Turing"
                    />
                </Row>
                <Typography type="caption">
                    Clicked {clicks} times. The last one is disabled.
                </Typography>
            </Section>
            <Section title="Broken image falls back">
                <Row>
                    <Avatar
                        size={size}
                        name="Grace Hopper"
                        src="https://example.invalid/missing.png"
                    />
                    <Avatar
                        size={size}
                        src="https://example.invalid/missing.png"
                    />
                </Row>
            </Section>
        </>
    )
}
