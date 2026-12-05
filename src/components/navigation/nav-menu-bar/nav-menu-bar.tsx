import { AppLink } from '@/components/navigation/app-link';
import { cn } from '@/lib/utils';
import type {
  NavMenuLinkComponent,
  NavMenuLinkProps,
  NavMenuNode,
  NavMenuTone,
} from './nav-menu-bar-types';
import { useSubmenuEdgeFlip } from './use-submenu-edge-flip';

/**
 * Thanh điều hướng ngang nhiều cấp, mở bằng CSS thuần.
 *
 * Thay cho `NavigationMenu` của shadcn ở các header tự dựng: primitive đó đo
 * viewport rồi định vị panel bằng JS, nên vỡ khi header cha có nền trong suốt,
 * chiều cao riêng hoặc `backdrop-filter`. Ở đây panel là `<ul>` con nằm ngay
 * trong `<li>` cha và chỉ đổi `visibility`/`opacity` — không portal, không đo
 * đạc, không tầng z tranh chấp với header.
 *
 * Cấu trúc bám theo markup navbar quen thuộc của theme:
 *   `nav > ul[data-slot=nav-menu-bar] > li > a + ul[data-slot=nav-submenu] > li > …`
 *
 * Đệ quy không giới hạn cấp giống `nav-item-recursive.tsx` bên app portal, chỉ
 * khác hướng bung: cấp 1 thả xuống, từ cấp 2 bay ngang.
 *
 * Không phụ thuộc gì vào repo ngoài `cn()` và `AppLink` (thay được qua
 * `linkComponent`), nên bê nguyên thư mục sang source khác là chạy.
 */

const DefaultLink = ({ href, children, ...props }: NavMenuLinkProps) => (
  <AppLink href={href} {...props}>
    {children}
  </AppLink>
);

/**
 * Trạng thái mở nằm trên chính `<li>` bằng arbitrary variant chứ không dùng
 * `group/name`: group có tên biên dịch thành selector hậu duệ, nên `<li>` cấp 1
 * đang hover sẽ mở luôn mọi panel cháu chắt. `&:hover > ul` chỉ chạm đúng một
 * cấp, và nhờ vậy không cần biết độ sâu tại thời điểm build.
 */
const submenuOpenState = [
  '[&:hover>ul]:visible [&:hover>ul]:opacity-100 [&:hover>ul]:translate-x-0 [&:hover>ul]:translate-y-0',
  '[&:focus-within>ul]:visible [&:focus-within>ul]:opacity-100 [&:focus-within>ul]:translate-x-0 [&:focus-within>ul]:translate-y-0',
].join(' ');

const submenuPanelBase =
  'invisible absolute z-50 flex flex-col gap-0.5 rounded-lg border border-border/70 bg-popover p-2 text-popover-foreground opacity-0 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.22)] backdrop-blur-xl backdrop-saturate-150 transition-[opacity,transform,visibility] duration-200 ease-out';

/** Cấp 1 thả xuống mép dưới thanh; cấp sâu hơn bay ngang cạnh panel cha. */
const submenuPlacement = {
  root: 'left-0 top-full w-[18.5rem] -translate-y-1 data-[flip=true]:left-auto data-[flip=true]:right-0',
  nested:
    'left-full top-0 -mt-2 min-w-[16.5rem] -translate-x-1 data-[flip=true]:left-auto data-[flip=true]:right-full',
} as const;

const topLinkBase =
  'relative inline-flex h-full items-center gap-1.5 py-2 text-[0.9375rem] leading-none font-semibold tracking-tight transition-colors duration-200 outline-none';

const topLinkTone: Record<NavMenuTone, string> = {
  default:
    'text-foreground/80 hover:text-primary focus-visible:text-primary data-[active=true]:text-primary',
  onDark:
    'text-white/85 hover:text-white focus-visible:text-white data-[active=true]:text-white',
};

/**
 * Mục trong panel: chấm dẫn trượt vào từ trái đồng thời nhãn thụt sang phải —
 * bản rút gọn của hiệu ứng `a:before` trong theme gốc.
 */
const panelLinkBase =
  'relative flex flex-col rounded-md py-2 pr-3 pl-3.5 text-sm font-medium text-foreground/80 outline-none transition-[background-color,color,padding] duration-300 ease-out hover:bg-primary hover:pl-7 hover:text-primary-foreground focus-visible:bg-primary focus-visible:pl-7 focus-visible:text-primary-foreground data-[active=true]:text-primary data-[active=true]:hover:text-primary-foreground before:absolute before:left-3 before:top-[1.0625rem] before:h-1 before:w-0 before:-translate-y-1/2 before:rounded-full before:bg-current before:opacity-0 before:transition-all before:duration-300 before:ease-out hover:before:w-3 hover:before:opacity-100 focus-visible:before:w-3 focus-visible:before:opacity-100';

const disabledClass = 'pointer-events-none opacity-45';

function Chevron({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('size-3.5 shrink-0 transition-transform duration-200', className)}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

type NavMenuItemProps = {
  node: NavMenuNode;
  depth: number;
  tone: NavMenuTone;
  Link: NavMenuLinkComponent;
  isActive?: (node: NavMenuNode) => boolean;
};

function NavMenuItem({ node, depth, tone, Link, isActive }: NavMenuItemProps) {
  const onEdgeCheck = useSubmenuEdgeFlip();
  const hasChildren = Boolean(node.children?.length);
  const active = isActive?.(node) ?? false;
  const isRoot = depth === 0;

  const label = (
    <>
      {node.icon}
      <span className="truncate">{node.label}</span>
      {hasChildren && <Chevron className={isRoot ? undefined : '-rotate-90'} />}
    </>
  );

  const content = isRoot ? (
    label
  ) : (
    <>
      <span className="flex items-center gap-2">{label}</span>
      {node.description && (
        <span className="mt-0.5 text-xs leading-5 font-normal text-muted-foreground transition-colors duration-300 group-hover/panel-link:text-primary-foreground/75">
          {node.description}
        </span>
      )}
    </>
  );

  const triggerClass = cn(
    isRoot ? cn(topLinkBase, topLinkTone[tone]) : panelLinkBase,
    !isRoot && "group/panel-link",
    !isRoot &&
      node.icon &&
      "before:hidden py-1.5 pl-2 pr-3 hover:pl-2 focus-visible:pl-2",
    node.disabled && disabledClass
  )

  return (
    <li
      className={cn('relative', isRoot && 'h-full px-3.5', submenuOpenState)}
      onPointerEnter={hasChildren ? onEdgeCheck : undefined}
      onFocusCapture={hasChildren ? onEdgeCheck : undefined}
    >
      {node.href && !node.disabled ? (
        <Link
          href={node.href}
          target={node.target}
          className={triggerClass}
          {...(active ? { 'aria-current': 'page' as const } : {})}
        >
          {content}
        </Link>
      ) : (
        <span
          role="button"
          tabIndex={node.disabled ? -1 : 0}
          aria-haspopup={hasChildren || undefined}
          aria-disabled={node.disabled || undefined}
          className={cn(triggerClass, 'cursor-default select-none')}
        >
          {content}
        </span>
      )}

      {hasChildren && (
        <ul
          data-slot="nav-submenu"
          data-flip="false"
          className={cn(submenuPanelBase, isRoot ? submenuPlacement.root : submenuPlacement.nested)}
        >
          {node.children!.map((child) => (
            <NavMenuItem
              key={child.key}
              node={child}
              depth={depth + 1}
              tone={tone}
              Link={Link}
              isActive={isActive}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export type NavMenuBarProps = {
  items: NavMenuNode[];
  /** Nhãn cho vùng landmark `<nav>` — bắt buộc khi trang có nhiều thanh nav. */
  ariaLabel: string;
  tone?: NavMenuTone;
  isActive?: (node: NavMenuNode) => boolean;
  linkComponent?: NavMenuLinkComponent;
  className?: string;
};

export function NavMenuBar({
  items,
  ariaLabel,
  tone = 'default',
  isActive,
  linkComponent = DefaultLink,
  className,
}: NavMenuBarProps) {
  return (
    <nav aria-label={ariaLabel} className={cn('h-full', className)}>
      <ul data-slot="nav-menu-bar" className="flex h-full items-stretch">
        {items.map((node) => (
          <NavMenuItem
            key={node.key}
            node={node}
            depth={0}
            tone={tone}
            Link={linkComponent}
            isActive={isActive}
          />
        ))}
      </ul>
    </nav>
  );
}

export default NavMenuBar;
