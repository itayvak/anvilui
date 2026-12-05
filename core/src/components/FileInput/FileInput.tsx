import {
    useContext,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type CSSProperties,
    type DragEvent,
    type ReactNode,
} from 'react'
import { Input as BaseInput } from '@base-ui/react/input'
import type { MaterialSymbol } from 'material-symbols'
import { Icon } from '../Icon/Icon'
import { IconButton } from '../IconButton/IconButton'
import { Chip, InputChip } from '../Chip/Chip'
import {
    Popover,
    PopoverPopup,
    PopoverTitle,
    PopoverTrigger,
} from '../Popover/Popover'
import { AnvilContext } from '../AnvilRoot/AnvilContext'
import { cx, mergeRefs } from '../../utils'
import { checkProp, checkRoot, OUTSIDE_ROOT } from '../../dev'
import './file-input.css'

export type FileInputProps = Omit<
    BaseInput.Props,
    | 'value'
    | 'defaultValue'
    | 'onValueChange'
    | 'type'
    | 'size'
    | 'className'
    | 'style'
    | 'placeholder'
    | 'children'
    | 'onDrop'
> & {
    /** The picked files. Controlled; pair with `onValueChange`. */
    value?: File[]
    /** Starting files when `value` isn't controlled. @default [] */
    defaultValue?: File[]
    /** Called with the whole new list whenever files are picked, dropped or removed. */
    onValueChange?: (files: File[]) => void
    /**
     * Text of the prompt that opens the picker, which also names the input
     * for screen readers. By default it changes once there are files:
     * 'Choose a file or drag it here' → 'Replace file' (with `multiple`,
     * 'Choose files or drag them here' → 'Add more files').
     */
    label?: ReactNode
    /**
     * `normal` is a tall drop zone that shows files as cards, with image
     * thumbnails; `small` is one row, as tall as an `Input`, that shows
     * them as chips. @default 'normal'
     */
    size?: 'small' | 'normal'
    /** Accessible name of each file's remove button. @default (file) => `Remove ${file.name}` */
    getRemoveLabel?: (file: File) => string
    /**
     * How many files the field shows. Past this, the rest collapse into a
     * "+N" button that opens a scrollable list of every file. `Infinity`
     * shows them all. @default 3
     */
    maxShown?: number
    /**
     * Names the "+N" button (see `maxShown`) and titles the full list it
     * opens.
     * @default (count) => `${count} files`
     */
    getCountLabel?: (count: number) => string
    /** Applied to the outer wrapper, so width and margins work as expected. */
    className?: string
    /** Applied to the outer wrapper, with `className`. */
    style?: CSSProperties
}

/**
 * A field for files: click it to browse, or drag files onto it. The picked
 * files show inside it, each with a remove button. A real
 * `<input type="file">` holds them, so `name`, `required`, `accept`,
 * `multiple`, `FormData` and `Field` all work as with a native file input.
 * With `multiple`, each pick adds to the list instead of replacing it.
 *
 * @example
 * const [files, setFiles] = useState<File[]>([])
 * <FileInput multiple accept="image/*" value={files} onValueChange={setFiles} />
 */
export function FileInput({
    value: valueProp,
    defaultValue = [],
    onValueChange,
    label,
    size = 'normal',
    getRemoveLabel = (file) => `Remove ${file.name}`,
    getCountLabel = (count) => `${count} files`,
    maxShown = 3,
    multiple,
    accept,
    disabled,
    onChange,
    className,
    style,
    ref,
    ...props
}: FileInputProps) {
    const avl = useContext(AnvilContext)
    if (process.env.NODE_ENV !== 'production') {
        checkRoot(avl !== null, 'FileInput', OUTSIDE_ROOT)
        checkProp(
            props,
            'onDrop',
            'FileInput',
            'Picked and dropped files both arrive in `onValueChange`, as the whole list.',
            '<FileInput value={files} onValueChange={setFiles} />',
            'file-input.md'
        )
    }
    const [internal, setInternal] = useState(defaultValue)
    const files = valueProp ?? internal
    const filled = files.length > 0
    // Past maxShown, the rest are behind a "+N" button that opens them all
    const overflow = files.length > maxShown
    const shown = overflow ? files.slice(0, Math.max(0, maxShown)) : files
    const [allOpen, setAllOpen] = useState(false)
    const [dragging, setDragging] = useState(false)
    // A Field's `disabled` reaches only the <input>, so read it back from there
    const [fieldDisabled, setFieldDisabled] = useState(false)
    const off = disabled || fieldDisabled
    const inputRef = useRef<HTMLInputElement>(null)
    const listRef = useRef<HTMLUListElement>(null)
    const allListRef = useRef<HTMLUListElement>(null)
    const applying = useRef(false)
    const focusAfterRemove = useRef<number | null>(null)

    const commit = (next: File[]) => {
        setInternal(next)
        onValueChange?.(next)
    }

    // Puts the files in the native input and fires its change event, so
    // forms, Field validation and `onChange` see them as if they were picked
    const apply = (next: File[]) => {
        const input = inputRef.current
        const list = toFileList(next)
        if (!input || !list) return commit(next)
        input.files = list
        applying.current = true
        try {
            input.dispatchEvent(new Event('change', { bubbles: true }))
        } finally {
            applying.current = false
        }
    }

    // Keep the native input holding exactly `files`: after a pick that was
    // appended, or a controlled `value` set from outside
    useLayoutEffect(() => {
        const input = inputRef.current
        if (!input) return
        if (!sameFiles(input.files, files)) {
            const list = toFileList(files)
            if (list) input.files = list
        }
        setFieldDisabled(input.disabled)
    })

    // After a remove, focus the next file's remove button, or the picker
    useLayoutEffect(() => {
        const index = focusAfterRemove.current
        if (index == null) return
        focusAfterRemove.current = null
        // In the full list if it's still open, otherwise in the field
        const list = allListRef.current?.isConnected
            ? allListRef.current
            : listRef.current
        const buttons = list?.querySelectorAll<HTMLElement>(
            '.avl-file-input-remove, .avl-input-chip-remove'
        )
        const next = buttons?.[Math.min(index, buttons.length - 1)]
        ;(next ?? inputRef.current)?.focus()
    }, [files])

    const add = (added: File[]) =>
        multiple ? merge(files, added) : added.slice(0, 1)

    const remove = (file: File) => {
        focusAfterRemove.current = files.indexOf(file)
        apply(files.filter((f) => f !== file))
    }

    const card = (file: File, key: string) => (
        <li key={key} className="avl-file-input-card">
            <FilePreview file={file} />
            <span className="avl-file-input-card-text">
                <span className="avl-file-input-card-name" title={file.name}>
                    {file.name}
                </span>
                <span className="avl-file-input-card-size">
                    {formatSize(file.size)}
                </span>
            </span>
            <IconButton
                icon="close"
                size="small"
                fillType="text"
                color="container"
                className="avl-file-input-remove"
                aria-label={getRemoveLabel(file)}
                disabled={off}
                onClick={() => remove(file)}
            />
        </li>
    )

    const onDragOver = (e: DragEvent) => {
        if (off || !e.dataTransfer.types.includes('Files')) return
        // Without this the browser opens the dropped file instead
        e.preventDefault()
        e.dataTransfer.dropEffect = 'copy'
        setDragging(true)
    }

    return (
        <div
            style={style}
            className={cx(
                'avl-file-input',
                `avl-file-input-size-${size}`,
                className
            )}
            data-filled={filled || undefined}
            data-dragging={dragging || undefined}
            data-disabled={off || undefined}
            onDragEnter={onDragOver}
            onDragOver={onDragOver}
            onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node))
                    setDragging(false)
            }}
            onDrop={(e) => {
                if (off || !e.dataTransfer.types.includes('Files')) return
                e.preventDefault()
                setDragging(false)
                // The browser's picker filters by `accept`; a drop doesn't
                const dropped = Array.from(e.dataTransfer.files).filter(
                    (file) => accepts(file, accept)
                )
                if (dropped.length) apply(add(dropped))
            }}
            // A click on the empty space around the files opens the picker
            // too. Keyboard users reach it through the input in the prompt.
            onClick={(e) => {
                if (
                    e.target === e.currentTarget ||
                    e.target === listRef.current
                )
                    inputRef.current?.click()
            }}
        >
            {filled && (
                <ul ref={listRef} className="avl-file-input-list">
                    {shown.map((file, i) =>
                        size === 'small' ? (
                            <li
                                key={`${fileKey(file)}:${i}`}
                                className="avl-file-input-chip-item"
                            >
                                <InputChip
                                    size="small"
                                    startIcon={fileIcon(file)}
                                    removeLabel={getRemoveLabel(file)}
                                    disabled={off}
                                    onRemove={() => remove(file)}
                                    title={file.name}
                                >
                                    <span className="avl-file-input-chip-name">
                                        {file.name}
                                    </span>
                                </InputChip>
                            </li>
                        ) : (
                            card(file, `${fileKey(file)}:${i}`)
                        )
                    )}
                    {overflow && (
                        <li className="avl-file-input-more-item">
                            <Popover
                                open={allOpen && overflow}
                                onOpenChange={setAllOpen}
                            >
                                <PopoverTrigger
                                    disabled={off}
                                    aria-label={getCountLabel(files.length)}
                                    className="avl-file-input-more"
                                    render={
                                        size === 'small' ? (
                                            <Chip size="small" />
                                        ) : undefined
                                    }
                                >
                                    +{files.length - shown.length}
                                </PopoverTrigger>
                                <PopoverPopup
                                    align="end"
                                    className="avl-file-input-popup"
                                >
                                    {/* Names the popup; not a heading, since
                                        its level depends on the page */}
                                    <PopoverTitle
                                        render={<div />}
                                        className="avl-file-input-popup-title"
                                    >
                                        {getCountLabel(files.length)}
                                    </PopoverTitle>
                                    <ul
                                        ref={allListRef}
                                        className="avl-file-input-popup-list"
                                    >
                                        {files.map((file, i) =>
                                            card(file, `${fileKey(file)}:${i}`)
                                        )}
                                    </ul>
                                </PopoverPopup>
                            </Popover>
                        </li>
                    )}
                </ul>
            )}
            <label className="avl-file-input-prompt">
                <BaseInput
                    {...props}
                    ref={mergeRefs(inputRef, ref)}
                    type="file"
                    multiple={multiple}
                    accept={accept}
                    disabled={disabled}
                    className="avl-file-input-control"
                    onChange={(e) => {
                        const picked = Array.from(e.currentTarget.files ?? [])
                        if (applying.current) commit(picked)
                        else if (picked.length) commit(add(picked))
                        // Some browsers empty the input when the picker is
                        // canceled: put the files back
                        else if (files.length)
                            queueMicrotask(() => apply(files))
                        onChange?.(e)
                    }}
                />
                <span className="avl-file-input-icon">
                    <Icon
                        name={filled ? (multiple ? 'add' : 'sync') : 'upload'}
                    />
                </span>
                <span className="avl-file-input-label">
                    {label ?? defaultLabel(filled, multiple)}
                </span>
            </label>
        </div>
    )
}

// An image's thumbnail, or an icon for its type
function FilePreview({ file }: { file: File }) {
    const [url, setUrl] = useState<string | null>(null)
    useEffect(() => {
        if (!file.type.startsWith('image/')) return
        const objectUrl = URL.createObjectURL(file)
        setUrl(objectUrl)
        return () => {
            URL.revokeObjectURL(objectUrl)
            setUrl(null)
        }
    }, [file])
    return (
        <span className="avl-file-input-card-preview">
            {url ? <img src={url} alt="" /> : <Icon name={fileIcon(file)} />}
        </span>
    )
}

function defaultLabel(filled: boolean, multiple: boolean | undefined) {
    if (filled) return multiple ? 'Add more files' : 'Replace file'
    return multiple
        ? 'Choose files or drag them here'
        : 'Choose a file or drag it here'
}

const fileKey = (f: File) => `${f.name}:${f.size}:${f.lastModified}`

// Adds files to the list, skipping ones already in it
function merge(current: File[], added: File[]) {
    const seen = new Set(current.map(fileKey))
    return [...current, ...added.filter((f) => !seen.has(fileKey(f)))]
}

function sameFiles(list: FileList | null, files: File[]) {
    const current = list ? Array.from(list) : []
    return (
        current.length === files.length &&
        current.every((f, i) => f === files[i])
    )
}

// A FileList can only be built through DataTransfer
function toFileList(files: File[]) {
    if (typeof DataTransfer === 'undefined') return null
    const transfer = new DataTransfer()
    for (const file of files) transfer.items.add(file)
    return transfer.files
}

// The same rules as the `accept` attribute: ".pdf", "image/png", "image/*"
function accepts(file: File, accept: string | undefined) {
    const rules = (accept ?? '')
        .split(',')
        .map((rule) => rule.trim().toLowerCase())
        .filter(Boolean)
    if (!rules.length) return true
    const name = file.name.toLowerCase()
    const type = file.type.toLowerCase()
    return rules.some((rule) =>
        rule.startsWith('.')
            ? name.endsWith(rule)
            : rule.endsWith('/*')
              ? type.startsWith(rule.slice(0, -1))
              : type === rule
    )
}

function fileIcon(file: File): MaterialSymbol {
    if (file.type.startsWith('image/')) return 'image'
    if (file.type.startsWith('video/')) return 'movie'
    if (file.type.startsWith('audio/')) return 'music_note'
    if (file.type === 'application/pdf') return 'picture_as_pdf'
    return 'draft'
}

const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte'] as const

// "512 B", "1.2 MB", in the user's locale
function formatSize(bytes: number) {
    let value = bytes
    let unit = 0
    while (value >= 1000 && unit < units.length - 1) {
        value /= 1000
        unit++
    }
    return new Intl.NumberFormat(undefined, {
        style: 'unit',
        unit: units[unit],
        unitDisplay: 'short',
        maximumFractionDigits: unit === 0 ? 0 : 1,
    }).format(value)
}
