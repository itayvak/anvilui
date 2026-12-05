# NavigationList

A column of navigation links, like a docs, settings or app sidebar. Text-only by default; items can take an icon or avatar, a count or badge at the end, an action button, and nested items. It fills its parent's height and scrolls the links, with an optional `header` and `footer` that stay in view, and can be made resizable. Group links into collapsible sections with `NavigationListSection`.

```ts
import { NavigationList, NavigationListSection, NavigationListItem } from 'anvilui'
```

| Part | Renders | Props |
| --- | --- | --- |
| `NavigationList` | `<nav>` | `aria-label`, `header` / `footer: ReactNode` (stay in view while the links scroll), `resizable`, `width` / `defaultWidth` (280) / `onWidthChange`, `minWidth` (200), `maxWidth` (480) |
| `NavigationListSection` | `<div>` with a toggle `<button>` | `label: string` (required; the button's text), `open` / `defaultOpen` (default `true`) / `onOpenChange`, `disabled`, `action: ReactNode` |
| `NavigationListItem` | `<a>` | `label: string` (required; not children), `icon` (optional; filled when active), `start: ReactNode` (in place of `icon`, e.g. an `Avatar`), `end: ReactNode` (count or `<Badge>`), `action: ReactNode`, `children` (nested items, not text), `open` / `defaultOpen` (default `false`) / `onOpenChange` (nested items shown), `active`, `href`, `render` |

```tsx
import { NavigationList, NavigationListItem } from 'anvilui'

export function SettingsNav({ section }: { section: string }) {
    return (
        <NavigationList aria-label="Settings">
            <NavigationListItem
                label="Profile"
                href="#profile"
                active={section === 'profile'}
            />
            <NavigationListItem
                label="Notifications"
                href="#notifications"
                active={section === 'notifications'}
            />
            <NavigationListItem
                label="Billing"
                href="#billing"
                active={section === 'billing'}
            />
        </NavigationList>
    )
}
```

For in-page switching without URLs: `render={<button type="button" onClick={() => setSection('billing')} />}`.

## Icons, avatars and badges

Pass `icon` (a Material Symbol name) to show it before the label. It's outlined, and filled on the active item. Give every item in a list an icon or none, so the labels line up.

For anything else before the label, use `start` instead of `icon`: `start={<Avatar name="Ada Lovelace" size="small" />}` for a person, or a colored dot for a label. It's decorative, so the link's name stays `label`. Don't pass both `icon` and `start`.

`end` goes after the label, at the far side. Plain text like `end="12"` is small and quiet, and screen readers read it as part of the link ("Inbox 12"). For a colored pill, pass a `<Badge>`. `Badge` is hidden from screen readers, so put the count in the item's `aria-label`, starting with the label.

```tsx
import { Badge, NavigationList, NavigationListItem } from 'anvilui'

export function MailNav() {
    return (
        <NavigationList aria-label="Mail">
            <NavigationListItem icon="inbox" label="Inbox" href="#inbox" active end="12" />
            <NavigationListItem
                icon="chat"
                label="Chat"
                href="#chat"
                end={<Badge count={3} />}
                aria-label="Chat, 3 unread"
            />
            <NavigationListItem icon="send" label="Sent" href="#sent" />
        </NavigationList>
    )
}
```

## App sidebar: header and footer

For a full-screen app, put the list in a layout with a fixed height (here the window's). The list fills it (`height: 100%`) and only the links scroll. `header` stays at the top (a "New" button, a `Search`, the app's name) and `footer` at the bottom (Settings, Help, the account). Both stack their content in a column; footer items look like the others.

```tsx
import { useState } from 'react'
import { Button, NavigationList, NavigationListItem, Typography } from 'anvilui'

export function MailApp() {
    const [page, setPage] = useState('Inbox')
    const link = (label: string, icon: 'inbox' | 'send' | 'settings') => (
        <NavigationListItem
            icon={icon}
            label={label}
            active={page === label}
            render={<button type="button" onClick={() => setPage(label)} />}
        />
    )
    return (
        <div style={{ display: 'flex', height: '100dvh' }}>
            <NavigationList
                aria-label="Mail"
                style={{ width: 280, flexShrink: 0 }}
                header={<Button startIcon="edit" color="tonal">Compose</Button>}
                footer={link('Settings', 'settings')}
            >
                {link('Inbox', 'inbox')}
                {link('Sent', 'send')}
            </NavigationList>
            <main style={{ flex: 1, overflow: 'auto' }}>
                <Typography as="h1" type="h4">{page}</Typography>
            </main>
        </div>
    )
}
```

- No height on the parent means no scrolling: the list grows with its links and the page scrolls instead.
- To size it with your own class instead of `style`, write `.sidebar.avl-navigation-list { height: … }` so it beats the list's `height: 100%` whatever order the CSS loads in.
- The header and footer are inside the `<nav>`. Put a search field there only if it searches the navigation, like a component list's filter.

## Actions

`action` puts a small button at the end of an item or a section title: a "More" menu on an item, a "New" button on a section. It can't be inside the link or the toggle (a button inside a link is invalid), so don't put buttons in `end`; `action` places it as a sibling over the row's end.

With a mouse it appears when the row is hovered, when anything in the row has keyboard focus, and while its menu is open, and it replaces the item's `end` while shown. On touch screens it's always shown. It's its own Tab stop after the link.

Use a small, neutral `IconButton` (`size="small" fillType="text" color="container"`), alone or as a `MenuTrigger`. Name what it acts on in its `aria-label` ("More actions for Design"), since screen reader users meet it out of the row's visual context.

```tsx
import {
    IconButton,
    Menu,
    MenuItem,
    MenuPopup,
    MenuTrigger,
    NavigationList,
    NavigationListItem,
    NavigationListSection,
} from 'anvilui'

const projects = ['Design', 'Launch']

export function ProjectsNav({ onNew }: { onNew: () => void }) {
    return (
        <NavigationList aria-label="Projects">
            <NavigationListSection
                label="Projects"
                action={
                    <IconButton
                        icon="add"
                        aria-label="New project"
                        size="small"
                        fillType="text"
                        color="container"
                        onClick={onNew}
                    />
                }
            >
                {projects.map((name) => (
                    <NavigationListItem
                        key={name}
                        icon="folder"
                        label={name}
                        href={`#${name}`}
                        end="4"
                        action={
                            <Menu>
                                <MenuTrigger
                                    render={
                                        <IconButton
                                            icon="more_horiz"
                                            aria-label={`More actions for ${name}`}
                                            size="small"
                                            fillType="text"
                                            color="container"
                                        />
                                    }
                                />
                                <MenuPopup align="start">
                                    <MenuItem startIcon="edit">Rename</MenuItem>
                                    <MenuItem startIcon="delete">Delete</MenuItem>
                                </MenuPopup>
                            </Menu>
                        }
                    />
                ))}
            </NavigationListSection>
        </NavigationList>
    )
}
```

- `className` and `ref` still go to the link (or the section root); the wrapper around the link and the action is internal.

## Resizable width

`resizable` adds a handle on the list's inline-end edge (the right, or the left in right-to-left pages). Users drag it, or focus it with Tab and use the arrow keys (16px a press; Home and End for `minWidth` and `maxWidth`). Double-clicking it goes back to `defaultWidth`. It shows a line on the edge on hover, focus and drag.

The list then sets its own width (and won't shrink in a flex row), so don't also set one with `style` or CSS. To keep the width across visits, control it and save it:

```tsx
import { useState } from 'react'
import { NavigationList, NavigationListItem } from 'anvilui'

// No localStorage while server rendering: start from the default there
const savedWidth = () =>
    typeof localStorage === 'undefined' ? 280 : Number(localStorage.getItem('sidebar-width')) || 280

export function Sidebar() {
    const [width, setWidth] = useState(savedWidth)
    return (
        <div style={{ display: 'flex', height: '100dvh' }}>
            <NavigationList
                aria-label="Mail"
                resizable
                width={width}
                onWidthChange={(w) => {
                    setWidth(w)
                    localStorage.setItem('sidebar-width', String(w))
                }}
            >
                <NavigationListItem icon="inbox" label="Inbox" href="#inbox" active />
                <NavigationListItem icon="send" label="Sent" href="#sent" />
            </NavigationList>
            <main style={{ flex: 1 }} />
        </div>
    )
}
```

- Use `width`, not `defaultWidth`, for a saved value: the double-click reset goes to `defaultWidth`, so it should stay the design's default.
- With server rendering, `localStorage` isn't there on the server, so the first render uses the default and React reports a mismatch on hydration. Keep the width in a cookie instead and read it on both sides.
- `onWidthChange` fires on every pointer move while dragging, with a whole number of px already clamped to `minWidth`…`maxWidth`.
- The handle is a `role="separator"` named "Resize <aria-label>", with its value in px, as in the WAI-ARIA window splitter pattern.
- Without `resizable`, `width` / `defaultWidth` / `onWidthChange` do nothing (a dev error says so); size the list with `style` or a class.

## Sections

`NavigationListSection` titles a group of items and collapses it when the title is clicked. It is built on [Base UI Collapsible](https://base-ui.com/react/components/collapsible) (`Collapsible.Root` props pass through). Sections start open; pass `defaultOpen={false}` to start closed, or control them with `open` / `onOpenChange`. Items and sections can be mixed at the top level.

```tsx
import { useState } from 'react'
import { NavigationList, NavigationListItem, NavigationListSection } from 'anvilui'

const sections = {
    'Getting started': ['Installation', 'Theming'],
    Components: ['Button', 'Card', 'Dialog'],
}

export function DocsNav() {
    const [page, setPage] = useState('Overview')
    const link = (name: string) => (
        <NavigationListItem
            key={name}
            label={name}
            active={page === name}
            render={<button type="button" onClick={() => setPage(name)} />}
        />
    )
    return (
        <NavigationList aria-label="Docs">
            {link('Overview')}
            {Object.entries(sections).map(([title, pages]) => (
                <NavigationListSection key={title} label={title}>
                    {pages.map(link)}
                </NavigationListSection>
            ))}
        </NavigationList>
    )
}
```

- Sections are always collapsible; there's no `collapsible` prop. The title is `label`, not `title` or children.
- A closed section keeps its links in the DOM (`hidden="until-found"`), so the browser's find-in-page opens it on a match.
- When an item becomes `active`, every closed section and parent item it's in opens, so users always see where they are. It happens when `active` turns on, not on every render, so users can still close them afterwards. A controlled `open` is left to you.

## Nested items

Put `NavigationListItem`s inside a `NavigationListItem` for a tree: pages under pages, folders under folders. The parent stays a link of its own; a chevron button at its end shows and hides the nested items, which are indented one step per level. They start hidden; pass `defaultOpen` to start shown, or control it with `open` / `onOpenChange`. An `active` item opens its parents by itself.

```tsx
import { useState } from 'react'
import { NavigationList, NavigationListItem } from 'anvilui'

type Page = { title: string; children?: Page[] }

const pages: Page[] = [
    {
        title: 'Design system',
        children: [
            { title: 'Colors' },
            { title: 'Components', children: [{ title: 'Button' }, { title: 'Card' }] },
        ],
    },
    { title: 'Roadmap' },
]

export function Wiki() {
    const [current, setCurrent] = useState('Button')
    const item = (page: Page) => (
        <NavigationListItem
            key={page.title}
            icon="description"
            label={page.title}
            active={current === page.title}
            render={<button type="button" onClick={() => setCurrent(page.title)} />}
        >
            {page.children?.map(item)}
        </NavigationListItem>
    )
    return <NavigationList aria-label="Wiki">{pages.map(item)}</NavigationList>
}
```

- The text is still `label`; children are only nested items. An empty list (`[]`) means no chevron.
- The chevron is its own Tab stop after the link, named "Links under <label>", with `aria-expanded`. It's always shown, so the tree's shape is visible. An `action` sits before it.
- For a group that isn't a page of its own, use a `NavigationListSection` at the top level.

## Responsive layout: a drawer on small screens

A sidebar takes too much room on a phone. Material's pattern: the list beside the content on wide screens (840px and up), and a `NavigationDrawer` opened from the `AppBar` on narrow ones. Build both from the same data, and let CSS show one. `display: none` also removes the hidden one from the accessibility tree.

```tsx
import { useState } from 'react'
import {
    AppBar,
    IconButton,
    NavigationDrawer,
    NavigationDrawerItem,
    NavigationDrawerPopup,
    NavigationDrawerTitle,
    NavigationDrawerTrigger,
    NavigationList,
    NavigationListItem,
    Typography,
} from 'anvilui'
import type { MaterialSymbol } from 'anvilui'

const pages: { label: string; icon: MaterialSymbol }[] = [
    { label: 'Inbox', icon: 'inbox' },
    { label: 'Sent', icon: 'send' },
    { label: 'Trash', icon: 'delete' },
]

export function MailLayout() {
    const [page, setPage] = useState('Inbox')
    const go = (label: string) => <button type="button" onClick={() => setPage(label)} />
    return (
        <div className="app">
            <AppBar
                label={page}
                start={
                    <NavigationDrawer>
                        <NavigationDrawerTrigger
                            className="app-menu-button"
                            render={<IconButton icon="menu" aria-label="Open navigation" fillType="text" color="container" />}
                        />
                        <NavigationDrawerPopup>
                            <NavigationDrawerTitle>Mail</NavigationDrawerTitle>
                            {pages.map(({ label, icon }) => (
                                <NavigationDrawerItem key={label} icon={icon} label={label} active={page === label} render={go(label)} />
                            ))}
                        </NavigationDrawerPopup>
                    </NavigationDrawer>
                }
            />
            <div className="app-body">
                <NavigationList aria-label="Mail" className="app-sidebar">
                    {pages.map(({ label, icon }) => (
                        <NavigationListItem key={label} icon={icon} label={label} active={page === label} render={go(label)} />
                    ))}
                </NavigationList>
                <main className="app-main">
                    <Typography>{page}</Typography>
                </main>
            </div>
        </div>
    )
}
```

```css
.app {
    display: flex;
    flex-direction: column;
    height: 100dvh;
}

.app-body {
    display: flex;
    flex: 1;
    min-height: 0; /* lets the list and main scroll on their own */
}

.app-sidebar.avl-navigation-list {
    width: 280px;
    flex-shrink: 0;
}

.app-main {
    flex: 1;
    overflow: auto;
}

/* Narrow: the drawer instead of the sidebar. Paired with the root classes,
   so these beat the components' own display rules. */
@media (width < 840px) {
    .app-sidebar.avl-navigation-list {
        display: none;
    }
}

@media (width >= 840px) {
    .app-menu-button.avl-navigation-drawer-trigger {
        display: none;
    }
}
```

- Two nav landmarks exist in the markup, but only one is ever displayed, so screen readers meet one.
- `NavigationDrawerItem` needs an `icon`, so keep one in your data even if the list shows text only.
- Nested items and sections don't exist in the drawer; flatten them there, or keep the narrow layout's navigation shallow.
- Between 600 and 840px, a collapsed `NavigationRail` ([navigation-rail.md](navigation-rail.md)) is the other Material option.
