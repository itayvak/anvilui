import { useState } from 'react'
import {
    Button,
    Field,
    FieldDescription,
    FieldError,
    FileInput,
    Switch,
    Typography,
} from 'anvilui'
import {
    Labeled,
    RangeControl,
    Row,
    Section,
    SelectControl,
    Stack,
} from '../ui'

export function FileInputPlayground() {
    const [size, setSize] = useState<'normal' | 'small'>('normal')
    const [disabled, setDisabled] = useState(false)
    const [maxShown, setMaxShown] = useState(3)
    const [files, setFiles] = useState<File[]>([])
    const [submitted, setSubmitted] = useState('')

    return (
        <>
            <Section title="Click to browse, or drag files onto the zone">
                <Row>
                    <SelectControl
                        label="size"
                        value={size}
                        options={['normal', 'small']}
                        onChange={setSize}
                    />
                    <RangeControl
                        label="maxShown"
                        value={maxShown}
                        min={0}
                        max={8}
                        onChange={setMaxShown}
                    />
                    <Labeled label="disabled">
                        <Switch
                            checked={disabled}
                            onCheckedChange={setDisabled}
                        />
                    </Labeled>
                </Row>
                <Row>
                    <Stack style={{ width: 360 }}>
                        <Typography type="caption">One file</Typography>
                        <FileInput size={size} disabled={disabled} />
                    </Stack>
                    <Stack style={{ width: 360 }}>
                        <Typography type="caption">
                            multiple, images only
                        </Typography>
                        <FileInput
                            size={size}
                            disabled={disabled}
                            multiple
                            maxShown={maxShown}
                            accept="image/*"
                            label="Add photos"
                        />
                    </Stack>
                    <Stack style={{ width: 360 }}>
                        <Typography type="caption">Invalid</Typography>
                        <FileInput
                            size={size}
                            disabled={disabled}
                            aria-invalid
                            label="A very long label that has to wrap onto a second line inside the zone"
                        />
                    </Stack>
                </Row>
            </Section>

            <Section title="Controlled">
                <Row>
                    <Stack style={{ width: 360 }}>
                        <FileInput
                            size={size}
                            disabled={disabled}
                            multiple
                            maxShown={maxShown}
                            value={files}
                            onValueChange={setFiles}
                        />
                        <Row>
                            <Typography type="caption">
                                {files.length} file(s):{' '}
                                {files.map((f) => f.name).join(', ')}
                            </Typography>
                            <Button
                                size="small"
                                fillType="text"
                                disabled={!files.length}
                                onClick={() => setFiles([])}
                            >
                                Clear
                            </Button>
                        </Row>
                    </Stack>
                </Row>
            </Section>

            <Section title="In a Field and a form">
                <form
                    style={{ width: 360 }}
                    onSubmit={(e) => {
                        e.preventDefault()
                        const data = new FormData(e.currentTarget)
                        setSubmitted(
                            data
                                .getAll('attachments')
                                .map((f) => (f as File).name)
                                .join(', ')
                        )
                    }}
                >
                    <Stack>
                        <Field name="attachments" disabled={disabled}>
                            <FileInput
                                size={size}
                                multiple
                                maxShown={maxShown}
                                accept=".pdf,.doc,.docx"
                                required
                            />
                            <FieldDescription>
                                PDF or Word documents.
                            </FieldDescription>
                            <FieldError match="valueMissing">
                                Attach at least one document.
                            </FieldError>
                        </Field>
                        <Button type="submit">Submit</Button>
                        <Typography type="caption">
                            submitted: {submitted}
                        </Typography>
                    </Stack>
                </form>
            </Section>
        </>
    )
}
