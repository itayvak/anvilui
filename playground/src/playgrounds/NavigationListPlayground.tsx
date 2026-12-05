import { useState } from 'react'
import {
    Avatar,
    Badge,
    Button,
    IconButton,
    Menu,
    MenuItem,
    MenuPopup,
    MenuTrigger,
    NavigationList,
    NavigationListItem,
    NavigationListSection,
    Typography,
} from 'anvilui'
import type { MaterialSymbol } from 'material-symbols'
import { Section } from '../ui'

const pages = [
    'Getting started',
    'Installation',
    'Theming',
    'Dark mode',
    'A page with a very long title that gets cut off',
    'Changelog',
]

const iconPages = [
    { icon: 'inbox', label: 'Inbox', end: '12' },
    { icon: 'chat', label: 'Chat', end: <Badge count={3} /> },
    { icon: 'star', label: 'Starred', end: undefined },
    { icon: 'send', label: 'Sent', end: undefined },
    { icon: 'draft', label: 'Drafts', end: <Badge /> },
    {
        icon: 'label',
        label: 'A label with a very long name that gets cut off',
        end: <Badge count={1200} color="primary" />,
    },
] as const

const sections = {
    'Getting started': ['Installation', 'Setup', 'Theming'],
    Components: ['Button', 'Card', 'Dialog', 'Menu', 'Tabs'],
    'A section with a very long title that gets cut off': ['Long section page'],
}

const people = [
    { name: 'Ada Lovelace', unread: 2 },
    { name: 'Grace Hopper', unread: 0 },
    { name: 'Margaret Hamilton with a long name', unread: 14 },
]

const labels = [
    { name: 'Work', color: 'var(--avl-color-primary)' },
    { name: 'Personal', color: 'var(--avl-color-success)' },
    { name: 'Urgent', color: 'var(--avl-color-error)' },
]

type WikiPage = { title: string; icon?: MaterialSymbol; children?: WikiPage[] }

const wiki: WikiPage[] = [
    { title: 'Home', icon: 'home' },
    {
        title: 'Design system',
        icon: 'palette',
        children: [
            { title: 'Colors' },
            {
                title: 'Components',
                children: [
                    { title: 'Button' },
                    {
                        title: 'Navigation',
                        children: [
                            { title: 'Navigation list with a long name' },
                            { title: 'Navigation rail' },
                        ],
                    },
                ],
            },
        ],
    },
    {
        title: 'Engineering',
        icon: 'code',
        children: [{ title: 'Onboarding' }, { title: 'Releases' }],
    },
    { title: 'Empty children array', icon: 'folder', children: [] },
]

function MoreMenu({ name }: { name: string }) {
    return (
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
                <MenuItem startIcon="notifications_off">Mute</MenuItem>
                <MenuItem startIcon="delete">Delete</MenuItem>
            </MenuPopup>
        </Menu>
    )
}

export function NavigationListPlayground() {
    const [current, setCurrent] = useState(pages[0])
    const [page, setPage] = useState('Overview')
    const [guidesOpen, setGuidesOpen] = useState(false)
    const [mailbox, setMailbox] = useState('Inbox')
    const [appPage, setAppPage] = useState('Inbox')
    const [chat, setChat] = useState('Ada Lovelace')
    const [wikiPage, setWikiPage] = useState('Home')

    const wikiItem = (page: WikiPage) => (
        <NavigationListItem
            key={page.title}
            icon={page.icon ?? 'description'}
            label={page.title}
            active={wikiPage === page.title}
            end={
                page.children?.length ? String(page.children.length) : undefined
            }
            action={<MoreMenu name={page.title} />}
            render={
                <button type="button" onClick={() => setWikiPage(page.title)} />
            }
        >
            {page.children?.map(wikiItem)}
        </NavigationListItem>
    )

    const appItem = (label: string, icon: MaterialSymbol) => (
        <NavigationListItem
            key={label}
            icon={icon}
            label={label}
            active={appPage === label}
            render={<button type="button" onClick={() => setAppPage(label)} />}
        />
    )

    const item = (name: string) => (
        <NavigationListItem
            key={name}
            label={name}
            active={page === name}
            render={<button type="button" onClick={() => setPage(name)} />}
        />
    )

    return (
        <>
            <Section title="Docs sidebar">
                <div style={{ display: 'flex', border: '1px dashed gray' }}>
                    <NavigationList aria-label="Docs" style={{ width: 260 }}>
                        {pages.map((page) => (
                            <NavigationListItem
                                key={page}
                                label={page}
                                href="#"
                                active={current === page}
                                onClick={(e) => {
                                    e.preventDefault()
                                    setCurrent(page)
                                }}
                            />
                        ))}
                    </NavigationList>
                    <Typography style={{ padding: 16 }}>
                        Page: {current}
                    </Typography>
                </div>
            </Section>
            <Section title="Icons and badges">
                <div style={{ display: 'flex', border: '1px dashed gray' }}>
                    <NavigationList aria-label="Mail" style={{ width: 260 }}>
                        {iconPages.map(({ icon, label, end }) => (
                            <NavigationListItem
                                key={label}
                                icon={icon}
                                label={label}
                                end={end}
                                active={mailbox === label}
                                render={
                                    <button
                                        type="button"
                                        onClick={() => setMailbox(label)}
                                    />
                                }
                            />
                        ))}
                        <NavigationListSection label="Folders">
                            {['Work', 'Travel'].map((label) => (
                                <NavigationListItem
                                    key={label}
                                    icon="folder"
                                    label={label}
                                    active={mailbox === label}
                                    render={
                                        <button
                                            type="button"
                                            onClick={() => setMailbox(label)}
                                        />
                                    }
                                />
                            ))}
                        </NavigationListSection>
                    </NavigationList>
                    <Typography style={{ padding: 16 }}>
                        Mailbox: {mailbox}
                    </Typography>
                </div>
            </Section>
            <Section title="App sidebar: header, footer, scrolling links, resizable">
                <div
                    style={{
                        display: 'flex',
                        height: 420,
                        border: '1px dashed gray',
                    }}
                >
                    <NavigationList
                        aria-label="App"
                        resizable
                        minWidth={180}
                        maxWidth={400}
                        header={
                            <Button startIcon="edit" color="tonal">
                                Compose
                            </Button>
                        }
                        footer={
                            <>
                                {appItem('Settings', 'settings')}
                                {appItem('Help', 'help')}
                            </>
                        }
                    >
                        {appItem('Inbox', 'inbox')}
                        {appItem('Starred', 'star')}
                        {appItem('Sent', 'send')}
                        <NavigationListSection label="Projects">
                            {Array.from({ length: 12 }, (_, i) =>
                                appItem(`Project ${i + 1}`, 'folder')
                            )}
                        </NavigationListSection>
                    </NavigationList>
                    <Typography style={{ padding: 16 }}>
                        Page: {appPage}. The links scroll; Compose and the
                        footer stay put. Drag the edge (180–400px), or Tab to it
                        and use the arrow keys; double-click resets.
                    </Typography>
                </div>
            </Section>
            <Section title="Nested items">
                <div style={{ display: 'flex', border: '1px dashed gray' }}>
                    <NavigationList aria-label="Wiki" style={{ width: 300 }}>
                        {wiki.map(wikiItem)}
                        <NavigationListSection
                            label="Archive (starts closed)"
                            defaultOpen={false}
                        >
                            {wikiItem({
                                title: 'Old specs',
                                children: [{ title: 'Spec 2024' }],
                            })}
                        </NavigationListSection>
                    </NavigationList>
                    <div style={{ padding: 16 }}>
                        <Typography>Page: {wikiPage}</Typography>
                        <Typography>
                            Collapse the tree, then jump: the parents open.
                        </Typography>
                        <Button
                            fillType="outlined"
                            onClick={() =>
                                setWikiPage('Navigation list with a long name')
                            }
                        >
                            Go to a deep page
                        </Button>
                        <Button
                            fillType="outlined"
                            onClick={() => setWikiPage('Spec 2024')}
                        >
                            Go into the closed section
                        </Button>
                    </div>
                </div>
            </Section>
            <Section title="Start slot and actions">
                <div style={{ display: 'flex', border: '1px dashed gray' }}>
                    <NavigationList aria-label="Chats" style={{ width: 280 }}>
                        <NavigationListSection
                            label="Direct messages"
                            action={
                                <IconButton
                                    icon="add"
                                    aria-label="New message"
                                    size="small"
                                    fillType="text"
                                    color="container"
                                />
                            }
                        >
                            {people.map(({ name, unread }) => (
                                <NavigationListItem
                                    key={name}
                                    label={name}
                                    start={<Avatar name={name} size="small" />}
                                    end={unread ? String(unread) : undefined}
                                    active={chat === name}
                                    action={<MoreMenu name={name} />}
                                    render={
                                        <button
                                            type="button"
                                            onClick={() => setChat(name)}
                                        />
                                    }
                                />
                            ))}
                        </NavigationListSection>
                        <NavigationListSection label="Labels">
                            {labels.map(({ name, color }) => (
                                <NavigationListItem
                                    key={name}
                                    label={name}
                                    start={
                                        <span
                                            style={{
                                                width: 10,
                                                height: 10,
                                                margin: 7,
                                                borderRadius: '50%',
                                                background: color,
                                            }}
                                        />
                                    }
                                    active={chat === name}
                                    action={<MoreMenu name={name} />}
                                    render={
                                        <button
                                            type="button"
                                            onClick={() => setChat(name)}
                                        />
                                    }
                                />
                            ))}
                        </NavigationListSection>
                        <NavigationListItem
                            icon="inbox"
                            label="Icon, badge and action"
                            end={<Badge count={3} />}
                            aria-label="Icon, badge and action, 3 unread"
                            active={chat === 'icon'}
                            action={<MoreMenu name="Icon item" />}
                            render={
                                <button
                                    type="button"
                                    onClick={() => setChat('icon')}
                                />
                            }
                        />
                    </NavigationList>
                    <Typography style={{ padding: 16 }}>
                        Chat: {chat}. Hover a row or Tab to it to see its
                        action; the count steps aside.
                    </Typography>
                </div>
            </Section>
            <Section title="Collapsible sections">
                <div style={{ display: 'flex', border: '1px dashed gray' }}>
                    <NavigationList
                        aria-label="Sectioned docs"
                        style={{ width: 260 }}
                    >
                        {item('Overview')}
                        {Object.entries(sections).map(([title, names]) => (
                            <NavigationListSection key={title} label={title}>
                                {names.map(item)}
                            </NavigationListSection>
                        ))}
                        <NavigationListSection
                            label="Guides (controlled, starts closed)"
                            open={guidesOpen}
                            onOpenChange={setGuidesOpen}
                        >
                            {['Forms', 'Routing', 'Testing'].map(item)}
                        </NavigationListSection>
                        <NavigationListSection label="Disabled" disabled>
                            {item('Hidden away')}
                        </NavigationListSection>
                        {item('Changelog')}
                    </NavigationList>
                    <div style={{ padding: 16 }}>
                        <Typography>Page: {page}</Typography>
                        <Button
                            fillType="outlined"
                            onClick={() => setGuidesOpen((open) => !open)}
                        >
                            Toggle Guides
                        </Button>
                    </div>
                </div>
            </Section>
        </>
    )
}
