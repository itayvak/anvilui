# FileInput

A field for files: click it (or Tab to it and press Enter/Space) to open the file picker, or drag files onto it. Picked files show inside the field, each with a remove button: as cards (with a thumbnail for images) in the `normal` size, as chips in the `small` one. Past `maxShown` files (3 by default), the rest collapse into a "+N" button that opens the full list in a scrollable popup. **The value is a `File[]`**, and a real `<input type="file">` holds the same files, so `name`, `required`, `accept`, `multiple`, `FormData` and `Field` work as with a native file input.

```ts
import { FileInput } from 'anvilui'
import type { FileInputProps } from 'anvilui'
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` / `defaultValue` | `File[]` | `[]` | The picked files. |
| `onValueChange` | `(files: File[]) => void` | | The whole new list, after a pick, a drop or a remove. |
| `multiple` | `boolean` | `false` | Allow several files. **Each pick or drop adds to the list** (duplicates skipped) instead of replacing it. Without it, a new file replaces the old one. |
| `accept` | `string` | | Like the native attribute: `"image/*"`, `".pdf,.docx"`, `"image/png"`. Also filters dropped files, which the browser doesn't. |
| `label` | `ReactNode` | `'Choose a file or drag it here'`, then `'Replace file'` once there is one (with `multiple`: `'Choose files or drag them here'`, then `'Add more files'`) | Text of the prompt that opens the picker; also the input's accessible name. A `label` you pass stays the same with or without files. |
| `size` | `'small' \| 'normal'` | `'normal'` | `normal` is a tall drop zone; its files show as cards in a grid, with the prompt shrinking to a row under them. `small` is one row, as tall as an `Input`, with the files as chips before the prompt. |
| `getRemoveLabel` | `(file: File) => string` | ``(f) => `Remove ${f.name}` `` | Accessible name of each remove button (for translations). |
| `maxShown` | `number` | `3` | How many files the field shows. Past this, the rest collapse into a "+N" button that opens a scrollable popup with every file (each removable). `Infinity` shows them all. |
| `getCountLabel` | `(count: number) => string` | ``(n) => `${n} files` `` | Names the "+N" button and titles the popup. |
| `name`, `required`, `disabled`, `onChange`, `id` | | | On the `<input type="file">`. `onChange` gets the native event. |
| `className`, `style` | | | On the wrapper; `ref` goes on the `<input>`. |

Full width by default; narrow it with `style={{ width: 360 }}`. No `maxSize` / `maxFiles` / `onDrop` / upload progress: check sizes in `onValueChange` (see below), and upload the files yourself.

```tsx
import { useState } from 'react'
import { Button, FileInput } from 'anvilui'

export function Example() {
    const [photos, setPhotos] = useState<File[]>([])
    return (
        <div style={{ display: 'grid', gap: 16, maxWidth: 400 }}>
            <FileInput
                multiple
                accept="image/*"
                label="Add photos"
                value={photos}
                onValueChange={setPhotos}
            />
            <Button
                disabled={!photos.length}
                onClick={() => {
                    const body = new FormData()
                    photos.forEach((photo) => body.append('photos', photo))
                    fetch('/api/photos', { method: 'POST', body })
                }}
            >
                Upload {photos.length || ''}
            </Button>
        </div>
    )
}
```

## In a form

With `name` (on the FileInput or its `Field`), `new FormData(form)` includes the files, removes included. `required` blocks submit until there's a file. A native `<form action>` submit needs `encType="multipart/form-data"` to send file contents.

```tsx
import { Button, Field, FieldDescription, FieldError, FileInput } from 'anvilui'

export function Example() {
    return (
        <form
            style={{ display: 'grid', gap: 16, maxWidth: 400 }}
            onSubmit={(event) => {
                event.preventDefault()
                const data = new FormData(event.currentTarget)
                const files = data.getAll('attachments') as File[]
                console.log(files.map((f) => f.name))
            }}
        >
            <Field name="attachments">
                <FileInput multiple accept=".pdf,.docx" required />
                <FieldDescription>PDF or Word documents.</FieldDescription>
                <FieldError match="valueMissing">
                    Attach at least one document.
                </FieldError>
            </Field>
            <Button type="submit">Send</Button>
        </form>
    )
}
```

## Size limits and other checks

A Field's `validate` gets the input's text value (`"C:\fakepath\name.pdf"`), not the files. Check files in `onValueChange`, and show the error with `<Field invalid>`:

```tsx
import { useState } from 'react'
import { Field, FieldError, FileInput } from 'anvilui'

const MAX = 5_000_000

export function Example() {
    const [files, setFiles] = useState<File[]>([])
    const tooBig = files.filter((f) => f.size > MAX)
    return (
        <Field invalid={tooBig.length > 0} style={{ maxWidth: 400 }}>
            <FileInput multiple value={files} onValueChange={setFiles} />
            <FieldError match>
                {tooBig.map((f) => f.name).join(', ')} over 5 MB. Remove{' '}
                {tooBig.length > 1 ? 'them' : 'it'} to continue.
            </FieldError>
        </Field>
    )
}
```

Notes:

- `onValueChange` gets `File[]`, never an event or a `FileList`. To clear it, set `value` to `[]`.
- Image files get a thumbnail on their card (`size="normal"`); other files get an icon for their type.
- Removing a file moves focus to the next file's remove button, or back to the picker.
