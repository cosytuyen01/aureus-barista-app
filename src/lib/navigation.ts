/**
 * Gateway cho navigation. `useRouter` từ nextjs-toploader/app tự phát
 * progress event cho mọi `router.push` / `router.replace` / `router.back`;
 * các hook còn lại (`usePathname`, `useSearchParams`, `useParams`) phải
 * lấy từ next/navigation vì nextjs-toploader chỉ re-export useRouter.
 *
 * Server-only helpers (`redirect`, `notFound`) vẫn import trực tiếp
 * từ "next/navigation" để tránh kéo client module vào server bundle.
 */
export { useRouter } from "nextjs-toploader/app";
export { usePathname, useSearchParams, useParams } from "next/navigation";
