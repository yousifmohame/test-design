import React from "react";
import { useAppStore } from "../../stores/useAppStore";

// استيراد المكونات الفرعية
import SystemSettingsDashboard from "./SystemSettingsDashboard";
import SidebarSettingsTab from "./Screens/SidebarSettingsTab";
import ServerManagementTab from "./Screens/ServerManagementTab";
import SystemBackupTab from "./Screens/SystemBackupTab";
import HardwareMonitorTab from "./Screens/HardwareMonitorTab";
import TailscaleIntegrationScreen from "./Screens/tailscale/tailscalePage";
import DeviceManagementTab from "./Screens/DeviceManagementTab";
import AiSettings from "./Screens/AiSettings";

export default function SystemSettingsWrapper() {
  const screenId = "71";
  const { activeTabPerScreen, setActiveTab, addTab } = useAppStore();

  const activeTabId = activeTabPerScreen[screenId] || "DASHBOARD_SETTINGS";

  const handleNavigate = (targetId, title) => {
    addTab(screenId, {
      id: targetId,
      title,
      type: "panel",
      closable: true,
    });
    setActiveTab(screenId, targetId);
  };

  const renderContent = () => {
    switch (activeTabId) {
      case "SET_SIDEBAR":
        return <SidebarSettingsTab />;
      case "SET_SERVER":
        return <ServerManagementTab />;
      case "SET_BACKUP":
        return <SystemBackupTab />;
      case "SET_MONITOR":
        return <HardwareMonitorTab />;
      case "SET_TAILSCALE":
        return <TailscaleIntegrationScreen />;
      case "SET_DEVICES":
        return <DeviceManagementTab />;
      case "SET_AI":
        return <AiSettings />;
      default:
        return <SystemSettingsDashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-transparent" dir="rtl">
      <div className="wms-modal-clean relative m-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/90 shadow-[0_10px_28px_rgba(18,63,89,0.08)]">
        <div className="custom-scrollbar relative h-full flex-1 overflow-y-auto">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
