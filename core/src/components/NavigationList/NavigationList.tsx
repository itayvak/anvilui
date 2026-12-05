import {
    Children,
    createContext,
    useContext,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentProps,
    type KeyboardEvent,
    type PointerEvent,
    type ReactNode,
} from 'react'
import type { MaterialSymbol } from 'material-symbols'
import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible'
import { useRender } from '@base-ui/react/use-render'
import { mergeProps } from '@base-ui/react/merge-props'
import { Icon } from '../Icon/Icon'
import { cx, withClass } from '../../utils'
import { checkName, checkProp, devError, UNNAMED_NAV } from '../../dev'
import './navigation-list.css'

/**
 * A column of navigation links, like a docs or app sidebar. Looks like an
 * expanded `NavigationRail`, with icons optional. Fill it with
 * `NavigationListItem`s, optionally grouped into collapsible
 * `NavigationListSection`s, and give it an `aria-label` (e.g. "Components").
 * It fills its parent's height and scrolls the links; `header` and `footer`
 * stay in view. With `resizable`, users can drag its edge to set its width.
 */
export type NavigationListProps = ComponentProps<'nav'> & {
    /** Stays at the top while the links scroll, e.g. a "New" button or a `Search`. */
    header?: ReactNode
    /** Stays at the bottom while the links scroll, e.g. a Settings item or the account. */
    footer?: ReactNode
    /**
     * Adds a handle on the inline-end edge that users drag, or move with the
     * arrow keys, to change the width. Double-click it to reset.
     * @default false
     */
    resizable?: boolean
    /** Width in px, with `resizable`. Pair with `onWidthChange`. */
    width?: number
    /** Starting width in px when `width` isn't controlled, and the double-click reset. @default 280 */
    defaultWidth?: number
    /** Narrowest the handle goes, in px. @default 200 */
    minWidth?: number
    /** Widest the handle goes, in px. @default 480 */
    maxWidth?: number
    /** Called with the new width in px while the user resizes. Save it to restore it on the next visit. */
    onWidthChange?: (width: number) => void
}

/**
 * A column of navigation links, text-only or with icons.
 *
 * @example
 * <NavigationList
 *     aria-label="Mail"
 *     header={<Button startIcon="edit">Compose</Button>}
 *     footer={<NavigationListItem icon="settings" label="Settings" href="/settings" />}
 * >
 *     <NavigationListItem icon="inbox" label="Inbox" href="/inbox" active />
 *     <NavigationListItem icon="send" label="Sent" href="/sent" />
 * </NavigationList>
 */
export function NavigationList({
    header,
    footer,
    resizable = false,
    width,
    defaultWidth: defaultWidthProp,
    minWidth = 200,
    maxWidth = 480,
    onWidthChange,
    className,
    style,
    children,
    ...props
}: NavigationListProps) {
    if (process.env.NODE_ENV !== 'production') {
        checkName(
            props,
            'NavigationList',
            '<NavigationList aria-label="Settings">...</NavigationList>',
            'navigation-list.md',
            UNNAMED_NAV
        )
        if (
            !resizable &&
            (width !== undefined ||
                defaultWidthProp !== undefined ||
                onWidthChange)
        ) {
            devError(
                '<NavigationList> got a width prop without `resizable`, so it is ignored. Without `resizable`, size it with `style` or a class.',
                '<NavigationList aria-label="Mail" resizable defaultWidth={280}>...</NavigationList>',
                'navigation-list.md'
            )
        }
    }
    const defaultWidth = defaultWidthProp ?? 280
    const autoId = useId()
    const id = props.id ?? autoId
    const [internalWidth, setInternalWidth] = useState(defaultWidth)
    const clamp = (w: number) =>
        Math.round(Math.min(maxWidth, Math.max(minWidth, w)))
    const current = clamp(width ?? internalWidth)
    const setWidth = (next: number) => {
        const w = clamp(next)
        if (w === current) return
        setInternalWidth(w)
        onWidthChange?.(w)
    }

    return (
        <nav
            {...props}
            id={resizable ? id : props.id}
            style={resizable ? { ...style, width: current } : style}
            className={cx(
                'avl-navigation-list',
                resizable && 'avl-navigation-list-resizable',
                className
            )}
        >
            {header != null && (
                <div className="avl-navigation-list-header">{header}</div>
            )}
            <div className="avl-navigation-list-body">{children}</div>
            {footer != null && (
                <div className="avl-navigation-list-footer">{footer}</div>
            )}
            {resizable && (
                <ResizeHandle
                    controls={id}
                    label={`Resize ${props['aria-label'] ?? 'navigation'}`}
                    width={current}
                    minWidth={minWidth}
                    maxWidth={maxWidth}
                    onResize={setWidth}
                    onReset={() => setWidth(defaultWidth)}
                />
            )}
        </nav>
    )
}

/**
 * The WAI-ARIA window splitter: a focusable separator whose value is the
 * list's width. Drag it, or use the arrow keys (Home and End for the
 * limits). Base UI has no splitter to wrap.
 */
function ResizeHandle({
    controls,
    label,
    width,
    minWidth,
    maxWidth,
    onResize,
    onReset,
}: {
    controls: string
    label: string
    width: number
    minWidth: number
    maxWidth: number
    onResize: (width: number) => void
    onReset: () => void
}) {
    const drag = useRef<{ x: number; width: number; dir: number } | null>(null)
    const [dragging, setDragging] = useState(false)

    // In right-to-left pages the end edge is on the left, so moving left grows
    const direction = (el: Element) =>
        getComputedStyle(el).direction === 'rtl' ? -1 : 1

    const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return
        // No text selection while dragging
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = {
            x: e.clientX,
            width,
            dir: direction(e.currentTarget),
        }
        setDragging(true)
    }
    const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
        const start = drag.current
        if (start) onResize(start.width + (e.clientX - start.x) * start.dir)
    }
    const endDrag = () => {
        drag.current = null
        setDragging(false)
    }
    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        const step = 16 * direction(e.currentTarget)
        const next = {
            ArrowRight: width + step,
            ArrowLeft: width - step,
            Home: minWidth,
            End: maxWidth,
        }[e.key]
        if (next === undefined) return
        e.preventDefault()
        onResize(next)
    }

    return (
        <div
            role="separator"
            aria-orientation="vertical"
            aria-label={label}
            aria-controls={controls}
            aria-valuenow={width}
            aria-valuemin={minWidth}
            aria-valuemax={maxWidth}
            tabIndex={0}
            data-dragging={dragging || undefined}
            className="avl-navigation-list-resize-handle"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={onKeyDown}
            onDoubleClick={onReset}
        />
    )
}

export type NavigationListSectionProps = Omit<
    BaseCollapsible.Root.Props,
    'children'
> & {
    /** Visible title of the section's toggle button, also its accessible name. */
    label: string
    /** The section's `NavigationListItem`s. */
    children?: ReactNode
    /** Whether the section starts open, when `open` isn't controlled. @default true */
    defaultOpen?: boolean
    /**
     * A small button at the end of the title row, e.g. "New project": an
     * `IconButton` or a `MenuTrigger`. Shown on hover or keyboard focus.
     */
    action?: ReactNode
}

/**
 * A titled group of `NavigationListItem`s that collapses when its title is
 * clicked. Holds its own open state (`open` / `defaultOpen` / `onOpenChange`),
 * and opens by itself when an item inside becomes `active`.
 *
 * @example
 * <NavigationList aria-label="Docs">
 *     <NavigationListSection label="Components">
 *         <NavigationListItem label="Button" href="/docs/button" />
 *         <NavigationListItem label="Card" href="/docs/card" />
 *     </NavigationListSection>
 * </NavigationList>
 */
export function NavigationListSection({
    label,
    open,
    defaultOpen = true,
    onOpenChange,
    action,
    className,
    children,
    ...props
}: NavigationListSectionProps) {
    if (process.env.NODE_ENV !== 'production' && !label) {
        checkProp(
            props,
            'title',
            'NavigationListSection',
            'The section title is `label`; `title` is the native tooltip attribute.',
            '<NavigationListSection label="Guides">...</NavigationListSection>',
            'navigation-list.md'
        )
    }
    const state = useOpenState(open, defaultOpen, onOpenChange)
    const trigger = (
        <BaseCollapsible.Trigger className="avl-navigation-list-section-trigger">
            <span className="avl-navigation-list-section-label">{label}</span>
            <Icon name="keyboard_arrow_down" />
        </BaseCollapsible.Trigger>
    )
    return (
        <BaseCollapsible.Root
            {...props}
            open={state.open}
            onOpenChange={state.onOpenChange}
            className={withClass('avl-navigation-list-section', className)}
        >
            {action != null ? <Row action={action}>{trigger}</Row> : trigger}
            {/* Closed links stay in the DOM, so find-in-page can reveal them */}
            <BaseCollapsible.Panel
                hiddenUntilFound
                className="avl-navigation-list-section-panel"
            >
                <div className="avl-navigation-list-section-content">
                    <RevealContext.Provider value={state.reveal}>
                        {children}
                    </RevealContext.Provider>
                </div>
            </BaseCollapsible.Panel>
        </BaseCollapsible.Root>
    )
}

// A link by default. Pass `render` to use a router link instead, e.g.
// render={<Link to="/photos" />}.
export type NavigationListItemProps = Omit<
    useRender.ComponentProps<'a'>,
    'children'
> & {
    /** Visible text, also the link's accessible name. */
    label: string
    /** Material Symbol before the label. Filled when `active`. */
    icon?: MaterialSymbol
    /**
     * Before the label, in place of `icon`: an `Avatar size="small"`, a
     * colored dot, an emoji.
     */
    start?: ReactNode
    /**
     * The current page. Sets aria-current="page", and opens the sections and
     * items it's nested in.
     */
    active?: boolean
    /**
     * After the label, at the far end: a count as text (`end="12"`, read as
     * part of the link's name) or a `<Badge>`.
     */
    end?: ReactNode
    /**
     * A small button beside the link, e.g. a "More" menu: an `IconButton` or
     * a `MenuTrigger`. Shown on hover or keyboard focus, in place of `end`.
     * It can't go inside the link, so it's a sibling laid over its end.
     */
    action?: ReactNode
    /**
     * Nested `NavigationListItem`s, shown indented under this one. A chevron
     * button beside the link shows and hides them. The text is `label`, not
     * children.
     */
    children?: ReactNode
    /** Whether the nested items are shown. Pair with `onOpenChange`. */
    open?: boolean
    /** Whether the nested items start shown, when `open` isn't controlled. @default false */
    defaultOpen?: boolean
    /** Called when the chevron shows or hides the nested items. */
    onOpenChange?: BaseCollapsible.Root.Props['onOpenChange']
}

/**
 * One link: an `<a>` by default (give it `href`), or a router link via
 * `render`. The text is `label`. Nest more items inside it for a tree.
 *
 * @example
 * <NavigationListItem icon="folder" label="Design" href="/design">
 *     <NavigationListItem label="Icons" href="/design/icons" />
 * </NavigationListItem>
 */
export function NavigationListItem({
    label,
    icon,
    start,
    active = false,
    end,
    action,
    children,
    open,
    defaultOpen = false,
    onOpenChange,
    render,
    className,
    ...props
}: NavigationListItemProps) {
    if (process.env.NODE_ENV !== 'production') {
        if (icon && start != null) {
            devError(
                `<NavigationListItem label="${label}"> has both \`icon\` and \`start\`. Only \`start\` is shown.`,
                `<NavigationListItem icon="inbox" label="Inbox" />\n<NavigationListItem start={<Avatar name="Ada" size="small" />} label="Ada" />`,
                'navigation-list.md'
            )
        }
        if (typeof children === 'string' || typeof children === 'number') {
            devError(
                `<NavigationListItem> got text as children. Its text is \`label\`; children are nested items.`,
                `<NavigationListItem label="${children}" href="..." />`,
                'navigation-list.md'
            )
        }
    }
    const state = useOpenState(open, defaultOpen, onOpenChange)
    const revealParents = useContext(RevealContext)
    // Only when `active` turns on, so the user can still close its parents
    // afterwards. A layout effect, so a reload shows them open from the start.
    useLayoutEffect(() => {
        if (active) revealParents?.()
    }, [active])

    const link = useRender({
        defaultTagName: 'a',
        render,
        state: { active },
        props: mergeProps<'a'>(
            {
                className: cx('avl-navigation-list-item', className),
                'aria-current': active ? 'page' : undefined,
                children: (
                    <>
                        {start != null ? (
                            <span className="avl-navigation-list-item-start">
                                {start}
                            </span>
                        ) : (
                            icon && <Icon name={icon} />
                        )}
                        <span className="avl-navigation-list-item-label">
                            {label}
                        </span>
                        {end != null && (
                            <span className="avl-navigation-list-item-end">
                                {end}
                            </span>
                        )}
                    </>
                ),
            },
            props
        ),
    })

    const nested = Children.toArray(children).length > 0
    if (!nested) {
        return action != null ? <Row action={action}>{link}</Row> : link
    }
    return (
        <BaseCollapsible.Root
            open={state.open}
            onOpenChange={state.onOpenChange}
            className="avl-navigation-list-branch"
        >
            <Row
                action={action}
                toggle={
                    <BaseCollapsible.Trigger
                        className="avl-navigation-list-item-toggle"
                        aria-label={`Links under ${label}`}
                    >
                        <Icon name="keyboard_arrow_down" />
                    </BaseCollapsible.Trigger>
                }
            >
                {link}
            </Row>
            <BaseCollapsible.Panel
                hiddenUntilFound
                className="avl-navigation-list-item-panel"
            >
                <div className="avl-navigation-list-item-children">
                    <RevealContext.Provider value={state.reveal}>
                        {children}
                    </RevealContext.Provider>
                </div>
            </BaseCollapsible.Panel>
        </BaseCollapsible.Root>
    )
}

// Called by an item when it becomes active, to open every section and item
// it's nested in. Each level opens itself, then calls the one above.
const RevealContext = createContext<(() => void) | null>(null)

/** Open state for a section or a nested item, which `reveal` can open. */
function useOpenState(
    open: boolean | undefined,
    defaultOpen: boolean,
    onOpenChange: BaseCollapsible.Root.Props['onOpenChange']
) {
    const revealParents = useContext(RevealContext)
    const [internal, setInternal] = useState(defaultOpen)
    return {
        open: open ?? internal,
        onOpenChange: ((next, details) => {
            setInternal(next)
            onOpenChange?.(next, details)
        }) satisfies BaseCollapsible.Root.Props['onOpenChange'],
        // A controlled `open` is the consumer's to change
        reveal: () => {
            if (open === undefined) setInternal(true)
            revealParents?.()
        },
    }
}

/**
 * Lays buttons over the end of a link or section title, as its siblings,
 * since they can't nest inside it: the `action` (shown on hover or focus)
 * and an item's expand `toggle` (always shown).
 */
function Row({
    action,
    toggle,
    children,
}: {
    action?: ReactNode
    toggle?: ReactNode
    children: ReactNode
}) {
    return (
        <div
            className={cx(
                'avl-navigation-list-row',
                action != null && 'avl-navigation-list-row-action',
                toggle != null && 'avl-navigation-list-row-toggle'
            )}
        >
            {children}
            <div className="avl-navigation-list-row-end">
                {action != null && (
                    <div className="avl-navigation-list-action">{action}</div>
                )}
                {toggle}
            </div>
        </div>
    )
}
