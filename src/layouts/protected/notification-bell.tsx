"use client"

import { memo } from "react"
import { HeaderPanelButton } from "./header-panel-button"
import { NOTIFICATION_COUNT, NotificationPanel } from "./notification-panel"

/** Chuông thông báo trên header — nội dung dùng chung với sheet mobile. */
const NotificationBell = () => {
  return (
    <HeaderPanelButton
      icon="BellIcon"
      label="Thông báo"
      count={NOTIFICATION_COUNT}
      title="Thông báo"
    >
      <NotificationPanel />
    </HeaderPanelButton>
  )
}

export default memo(NotificationBell)
