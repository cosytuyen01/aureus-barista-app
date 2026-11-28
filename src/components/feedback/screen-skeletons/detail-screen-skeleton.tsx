import { Skeleton } from "@/components/ui/skeleton"
import { TwoColumnLayout } from "@/components/layout/two-column-layout"
import {
  InfoRowsSkeleton,
  PanelSkeleton,
  ScreenSkeleton,
  TabsSkeleton,
  ToolbarSkeleton,
} from "./shared"

/**
 * Khớp khung trang chi tiết (breadcrumb + hai cột) để lúc tải không nhảy bố
 * cục. Truyền `detailWidth` bằng đúng giá trị màn đưa cho `TwoColumnLayout`.
 */
export function DetailScreenSkeleton({
  detailWidth = "38%",
}: {
  detailWidth?: string
}) {
  return (
    <ScreenSkeleton>
      <Skeleton className="h-9 w-full max-w-md shrink-0 rounded-full" />
      <div className="@container min-h-0 flex-1">
        <TwoColumnLayout
          responsive
          scrollMainWhenStacked
          mainVariant="plain"
          detailWidth={detailWidth}
          main={
            <PanelSkeleton>
              <ToolbarSkeleton />
              <div className="border-t p-4">
                <InfoRowsSkeleton rows={8} />
              </div>
            </PanelSkeleton>
          }
          detail={
            <>
              <ToolbarSkeleton />
              <TabsSkeleton />
              <div className="bg-muted/10 p-3">
                <InfoRowsSkeleton rows={10} />
              </div>
            </>
          }
        />
      </div>
    </ScreenSkeleton>
  )
}
