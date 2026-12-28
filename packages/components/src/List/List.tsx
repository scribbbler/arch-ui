import React, { cloneElement, forwardRef, useId } from 'react';
import { Skeleton } from '../Skeleton';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type ListLabels } from './List.labels';
import '../page-styles/pageStyles.css';
import './List.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type ListVariant = 'bullet' | 'number' | 'none';
export type ArtworkSize = 'small' | 'medium' | 'large';
export type ListItemShape = 'default' | 'round';

export interface ListProps extends Omit<React.HTMLAttributes<HTMLUListElement | HTMLOListElement>, 'children' | 'className'> {
  /** Visual style of list markers. Defaults to 'none'. */
  variant?: ListVariant;
  /** Override the rendered element. Auto-selects based on variant when omitted. */
  as?: 'ul' | 'ol';
  /** Shows placeholder rows instead of the content. Screen readers hear "Loading" once. */
  isLoading?: boolean;
  /** How many placeholder rows to show. Match the number of rows you expect. Defaults to 3. */
  loadingRows?: number;
  /** Replaces the built-in words. */
  labels?: Partial<ListLabels>;
  /** List content. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

export interface ListItemProps {
  /** Icon or image rendered on the left. */
  artwork?: React.ReactNode;
  /** Size of an icon: 16, 24 or 36px. Without it, an icon keeps its own size, which is 24px for ours. */
  artworkSize?: ArtworkSize;
  /** Shape of the artwork container. 'round' adds border-radius. Defaults to 'default'. */
  shape?: ListItemShape;
  /** Action or info at the end. A ListItemLabel here lines up with the end. */
  endEnhancer?: React.ReactNode;
  /** A lower row, 48px, for rows that belong to the one above or for a dense list. */
  sublist?: boolean;
  /** Click handler. Puts a button in the row, so it also works with a keyboard. */
  onClick?: (e: React.SyntheticEvent) => void;
  /** Makes the row a link. Buttons and links at the end of the row still work on their own. */
  href?: string;
  /** Where the link opens, such as '_blank'. */
  target?: string;
  /** The link of your router, for a row with an `href`. Defaults to a plain link. */
  linkComponent?: React.ElementType;
  /** @deprecated Use `linkComponent`. It does the same, and wins if both are set. */
  linkAs?: React.ElementType;
  /**
   * A Checkbox, Radio or Toggle without words of its own. The whole row turns it on and off, and
   * the content of the row is its name.
   */
  control?: React.ReactElement<{ id?: string; disabled?: boolean }>;
  /** Side of the control. Defaults to 'end'. */
  controlPlacement?: 'start' | 'end';
  /** Shows that the row can't be used now. Defaults to false. */
  disabled?: boolean;
  /** Shows a placeholder for a row that is on its way. For a whole list, use `isLoading` on List. */
  isLoading?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<ListLabels>;
  /** Item content. Use ListItemLabel for structured content. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

export interface ListItemLabelProps {
  /** Primary label text. */
  children: React.ReactNode;
  /** Secondary description below the label. */
  description?: React.ReactNode;
  /** The label of a lower row. A ListItem with `sublist` does this by itself. */
  sublist?: boolean;
  /** Additional CSS class names. */
  className?: string;
}

export interface ListHeadingProps {
  /** Heading text. */
  heading: React.ReactNode;
  /** Sub-heading text. */
  subHeading?: React.ReactNode;
  /** Content on the right side. */
  endEnhancer?: React.ReactNode;
  /** Description below the endEnhancer. */
  endEnhancerDescription?: React.ReactNode;
  /** Max lines for heading text. Defaults to 1. */
  maxLines?: 1 | 2;
  /** Additional CSS class names. */
  className?: string;
}

export interface DescriptionListProps extends Omit<React.HTMLAttributes<HTMLDListElement>, 'children' | 'className'> {
  children?: React.ReactNode;
  className?: string;
}

export interface DescriptionTermProps {
  children?: React.ReactNode;
  className?: string;
}

export interface DescriptionDetailProps {
  children?: React.ReactNode;
  className?: string;
}

/* ─── List ───────────────────────────────────────────────────────────────────── */

/**
 * List
 *
 * A semantic list component. Use with ListItem for rich list rows (artwork,
 * label, description, endEnhancer) or simple children for plain lists.
 *
 * @example
 * <List>
 *   <ListItem artwork={<PersonIcon />} endEnhancer={<ChevronRightIcon />}>
 *     <ListItemLabel description="Software Engineer">Jane Doe</ListItemLabel>
 *   </ListItem>
 * </List>
 */
const List = forwardRef<HTMLUListElement | HTMLOListElement, ListProps>(
  function List(
    { variant = 'none', as, isLoading = false, loadingRows = 3, labels, children, className, ...rest },
    ref
  ) {
    const words = useWords('list', DEFAULT_LABELS, labels);
    const Tag = as ?? (variant === 'number' ? 'ol' : 'ul');
    const classes = ['superui-list', `superui-list--${variant}`, className]
      .filter(Boolean)
      .join(' ');

    return (
      <Tag {...rest} ref={ref as any} className={classes} aria-busy={isLoading || rest['aria-busy']}>
        {isLoading
          ? Array.from({ length: loadingRows }, (_, i) => (
              <LoadingRow key={i} label={i === 0 ? words.loading : undefined} />
            ))
          : children}
      </Tag>
    );
  }
);

/* ─── ListItem ──────────────────────────────────────────────────────────────── */

/** Only the first row has a label, so the others are nothing to screen readers. */
const LoadingRow = forwardRef<
  HTMLLIElement,
  { label?: string; hasArtwork?: boolean; className?: string }
>(function LoadingRow({ label, hasArtwork = true, className }, ref) {
  return (
    <li
      ref={ref}
      className={['superui-list-item superui-list-item--loading', className].filter(Boolean).join(' ')}
      aria-hidden={label === undefined || undefined}
    >
      {label && <VisuallyHidden>{label}</VisuallyHidden>}
      {hasArtwork && <Skeleton variant="circular" className="superui-list-item__artwork-placeholder" />}
      <div className="superui-list-item__body">
        <div className="superui-list-item__content">
          <div className="superui-list-item__text-placeholder">
            <Skeleton />
            <Skeleton className="superui-list-item__description-placeholder" />
          </div>
        </div>
      </div>
    </li>
  );
});

/**
 * ListItem
 *
 * A rich list row with optional artwork on the left, content in the middle,
 * and an endEnhancer on the right.
 *
 * @example
 * <ListItem
 *   artwork={<Avatar name="Jane" size="small" />}
 *   endEnhancer={<span>3m ago</span>}
 * >
 *   <ListItemLabel description="Sent you a message">Jane Doe</ListItemLabel>
 * </ListItem>
 */
const ListItem = forwardRef<HTMLLIElement, ListItemProps>(function ListItem(
  {
    artwork,
    artworkSize,
    shape = 'default',
    endEnhancer,
    sublist = false,
    onClick,
    href,
    target,
    linkAs,
    linkComponent: LinkTag = linkAs ?? 'a',
    control,
    controlPlacement = 'end',
    disabled: isRowDisabled = false,
    isLoading = false,
    labels,
    children,
    className,
  },
  ref
) {
  const ownId = useId();
  const contentId = `${ownId}content`;
  const { loading } = useWords('list', DEFAULT_LABELS, labels);

  /* Below every hook, because a row changes between loading and loaded. */
  if (isLoading) {
    return <LoadingRow ref={ref} label={loading} hasArtwork={Boolean(artwork)} className={className} />;
  }

  const disabled = isRowDisabled || Boolean(control?.props.disabled);
  const isLink = href !== undefined && !control;
  const isInteractive = Boolean(onClick) || isLink || Boolean(control);
  const controlId = control?.props.id ?? `${ownId}control`;
  const Content = control ? 'label' : 'div';
  const controlSlot = control && (
    <div className="superui-list-item__control">{cloneElement(control, { id: controlId, disabled })}</div>
  );
  const classes = [
    'superui-list-item',
    sublist && 'superui-list-item--sublist',
    isInteractive && !disabled && 'superui-list-item--interactive',
    isLink && 'superui-list-item--link',
    control && 'superui-list-item--choice',
    disabled && 'superui-list-item--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const artworkClasses = [
    'superui-list-item__artwork',
    artworkSize && `superui-list-item__artwork--${artworkSize}`,
    shape === 'round' && 'superui-list-item__artwork--round',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <li
      ref={ref}
      className={classes}
      onClick={disabled ? undefined : onClick}
    >
      {/* Covers the row. Its click bubbles to the <li>, as clicks on the content do. */}
      {isLink && !disabled && (
        <LinkTag href={href} target={target} className="superui-list-item__action" aria-labelledby={contentId} />
      )}
      {/* Without an address, nobody can follow it. */}
      {isLink && disabled && (
        <a role="link" aria-disabled="true" tabIndex={0} className="superui-list-item__action" aria-labelledby={contentId} />
      )}
      {onClick && !isLink && !control && (
        <button type="button" className="superui-list-item__action" aria-labelledby={contentId} disabled={disabled} />
      )}
      {controlPlacement === 'start' && controlSlot}
      {artwork && (
        <div className={artworkClasses} aria-hidden="true">
          {artwork}
        </div>
      )}
      <div className="superui-list-item__body">
        <Content
          id={isInteractive ? contentId : undefined}
          htmlFor={control ? controlId : undefined}
          className={`superui-list-item__content${sublist ? ' superui-list-item__content--sublist' : ''}`}
        >
          {children}
        </Content>
        {endEnhancer && <div className="superui-list-item__end-enhancer">{endEnhancer}</div>}
      </div>
      {controlPlacement === 'end' && controlSlot}
    </li>
  );
});

/* ─── ListItemLabel ─────────────────────────────────────────────────────────── */

/**
 * ListItemLabel
 *
 * Content block for ListItem — renders a primary label and optional description.
 */
const ListItemLabel = forwardRef<HTMLDivElement, ListItemLabelProps>(
  function ListItemLabel({ children, description, sublist = false, className }, ref) {
    const classes = ['superui-list-item-label', sublist && 'superui-list-item-label--sublist', className]
      .filter(Boolean)
      .join(' ');

    return (
      <div ref={ref} className={classes}>
        <div className="superui-list-item-label__content">{children}</div>
        {description && (
          <div className="superui-list-item-label__description">{description}</div>
        )}
      </div>
    );
  }
);

/* ─── ListHeading ───────────────────────────────────────────────────────────── */

/**
 * ListHeading
 *
 * A heading row for list sections — renders heading, optional sub-heading,
 * and optional end content.
 */
const ListHeading = forwardRef<HTMLLIElement, ListHeadingProps>(
  function ListHeading({ heading, subHeading, endEnhancer, endEnhancerDescription, maxLines = 1, className }, ref) {
    const classes = ['superui-list-heading', className].filter(Boolean).join(' ');

    return (
      <li ref={ref} className={classes}>
        <div className="superui-list-heading__start">
          <div className={`superui-list-heading__heading${maxLines === 1 ? ' superui-list-heading__heading--clamp' : ''}`}>
            {heading}
          </div>
          {subHeading && (
            <div className="superui-list-heading__subheading">{subHeading}</div>
          )}
        </div>
        {(endEnhancer || endEnhancerDescription) && (
          <div className="superui-list-heading__end">
            {endEnhancer && <div>{endEnhancer}</div>}
            {endEnhancerDescription && (
              <div className="superui-list-heading__end-description">{endEnhancerDescription}</div>
            )}
          </div>
        )}
      </li>
    );
  }
);

/* ─── DescriptionList ───────────────────────────────────────────────────────── */

const DescriptionList = forwardRef<HTMLDListElement, DescriptionListProps>(
  function DescriptionList({ children, className, ...rest }, ref) {
    const classes = ['superui-description-list', className].filter(Boolean).join(' ');
    return <dl {...rest} ref={ref} className={classes}>{children}</dl>;
  }
);

const DescriptionTerm = forwardRef<HTMLElement, DescriptionTermProps>(
  function DescriptionTerm({ children, className }, ref) {
    const classes = ['superui-description-term', className].filter(Boolean).join(' ');
    return <dt ref={ref as any} className={classes}>{children}</dt>;
  }
);

const DescriptionDetail = forwardRef<HTMLElement, DescriptionDetailProps>(
  function DescriptionDetail({ children, className }, ref) {
    const classes = ['superui-description-detail', className].filter(Boolean).join(' ');
    return <dd ref={ref as any} className={classes}>{children}</dd>;
  }
);

/* ─── Display names ─────────────────────────────────────────────────────────── */

List.displayName = 'List';
ListItem.displayName = 'ListItem';
ListItemLabel.displayName = 'ListItemLabel';
ListHeading.displayName = 'ListHeading';
DescriptionList.displayName = 'DescriptionList';
DescriptionTerm.displayName = 'DescriptionTerm';
DescriptionDetail.displayName = 'DescriptionDetail';

export { List, ListItem, ListItemLabel, ListHeading, DescriptionList, DescriptionTerm, DescriptionDetail };
export default List;
