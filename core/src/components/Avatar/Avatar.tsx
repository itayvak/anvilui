import { useContext } from 'react'
import { Avatar as BaseAvatar } from '@base-ui/react/avatar'
import {
    Button as BaseButton,
    type ButtonProps as BaseButtonProps,
} from '@base-ui/react/button'
import type { MaterialSymbol } from 'material-symbols'
import { colorClass, type ColorProps } from '../../colors/colors'
import { Icon } from '../Icon/Icon'
import { cx, withClass } from '../../utils'
import { checkName, devError } from '../../dev'
import { AvatarGroupContext } from './AvatarGroupContext'
import './avatar.css'

type AvatarOwnProps = ColorProps & {
    /** Image URL. While it loads, or if it fails, the fallback shows. */
    src?: string
    /**
     * The person's (or thing's) name. Read by screen readers, and its
     * initials are the fallback: "Ada Lovelace" shows "AL". Leave it out
     * when the name is already shown next to the avatar.
     */
    name?: string
    /** Fallback icon when there's no `name`. @default 'person' */
    icon?: MaterialSymbol
    /** 32px, 40px or 56px. @default 'normal', or the AvatarGroup's size */
    size?: 'small' | 'normal' | 'big'
}

// A plain avatar takes span props. A clickable one is a Base UI button, so it
// takes button props (disabled, focusableWhenDisabled, ...) instead.
export type AvatarProps =
    | (BaseAvatar.Root.Props &
          AvatarOwnProps & {
              /**
               * Make the avatar a button, with a hover tint and a press
               * animation. `name` (or `aria-label`) becomes its label.
               * @default false
               */
              clickable?: false
          })
    | (Omit<BaseButtonProps, 'color'> &
          AvatarOwnProps & {
              /**
               * Make the avatar a button, with a hover tint and a press
               * animation. `name` (or `aria-label`) becomes its label.
               * @default false
               */
              clickable: true
          })

type StaticAvatarProps = Extract<AvatarProps, { clickable?: false }>
type ClickableAvatarProps = Extract<AvatarProps, { clickable: true }>

// First letter of the first and last words: "Ada Lovelace" -> "AL", "Plato" -> "P".
// [...word] splits by character rather than UTF-16 unit, so emoji and
// non-Latin letters aren't cut in half.
function initials(name: string) {
    const words = name.trim().split(/\s+/).filter(Boolean)
    if (words.length === 0) return ''
    const first = [...words[0]][0]
    const last = words.length > 1 ? [...words[words.length - 1]][0] : ''
    return (first + last).toUpperCase()
}

/**
 * A picture, initials or an icon that stands for a person or thing.
 * `children` replaces the initials/icon fallback. Pass `clickable` to make
 * it a button.
 *
 * @example
 * <Avatar name="Ada Lovelace" src="/ada.jpg" />
 * <Avatar name="Ada Lovelace" color="tonal" size="big" />
 * <Avatar clickable name="Ada Lovelace" onClick={openProfile} />
 */
export function Avatar(props: AvatarProps) {
    if (props.clickable) return <ClickableAvatar {...props} />
    return <StaticAvatar {...props} />
}

function StaticAvatar({
    clickable,
    src,
    name,
    icon,
    size,
    color,
    fillType,
    className,
    children,
    ...props
}: StaticAvatarProps) {
    if (process.env.NODE_ENV !== 'production' && props.onClick) {
        devError(
            "<Avatar> has `onClick` but no `clickable`, so it stays a <span> that keyboards and screen readers can't use.",
            '<Avatar clickable name="Ada Lovelace" onClick={...} />',
            'avatar.md'
        )
    }
    // Named by `name` or the caller's own aria-label(ledby)
    const named = !!(name || props['aria-label'] || props['aria-labelledby'])
    const avatarClass = useAvatarClass(size, color, fillType)

    return (
        <BaseAvatar.Root
            // Named, it's one image to screen readers; otherwise decoration
            role={named ? 'img' : undefined}
            aria-label={name}
            aria-hidden={named ? undefined : true}
            {...props}
            className={withClass(avatarClass, className)}
        >
            <AvatarContent src={src} name={name} icon={icon}>
                {children}
            </AvatarContent>
        </BaseAvatar.Root>
    )
}

function ClickableAvatar({
    clickable,
    src,
    name,
    icon,
    size,
    color,
    fillType,
    className,
    children,
    ...props
}: ClickableAvatarProps) {
    if (process.env.NODE_ENV !== 'production') {
        checkName(
            { ...props, 'aria-label': name || props['aria-label'] },
            'Avatar',
            '<Avatar clickable name="Ada Lovelace" onClick={...} />',
            'avatar.md',
            'A clickable avatar needs a `name` or `aria-label` for screen readers to announce.'
        )
    }
    const avatarClass = useAvatarClass(size, color, fillType)

    return (
        // The button is the root element; Avatar.Root around it tracks the
        // image's loading status for the fallback
        <BaseAvatar.Root
            render={
                <BaseButton
                    aria-label={name}
                    {...props}
                    className={withClass(
                        cx(avatarClass, 'avl-avatar-clickable'),
                        className
                    )}
                />
            }
        >
            <AvatarContent src={src} name={name} icon={icon}>
                {children}
            </AvatarContent>
        </BaseAvatar.Root>
    )
}

function useAvatarClass(
    size: AvatarOwnProps['size'],
    color: AvatarOwnProps['color'],
    fillType: AvatarOwnProps['fillType']
) {
    const groupSize = useContext(AvatarGroupContext)
    return cx(
        'avl-avatar',
        colorClass(color, fillType),
        `avl-avatar-size-${size ?? groupSize ?? 'normal'}`
    )
}

function AvatarContent({
    src,
    name,
    icon = 'person',
    children,
}: Pick<AvatarOwnProps, 'src' | 'name' | 'icon'> & {
    children?: React.ReactNode
}) {
    const letters = name ? initials(name) : ''
    return (
        <>
            {src && (
                <BaseAvatar.Image
                    src={src}
                    alt=""
                    className="avl-avatar-image"
                />
            )}
            {/* Waiting a moment avoids flashing the fallback on fast loads */}
            <BaseAvatar.Fallback
                delay={src ? 600 : undefined}
                className="avl-avatar-fallback"
                aria-hidden
            >
                {children ?? (letters || <Icon name={icon} />)}
            </BaseAvatar.Fallback>
        </>
    )
}
