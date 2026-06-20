import React, { useState } from "react";
import { X, Clock, BrainCircuit, ChartColumn, CalendarDays, Settings } from "lucide-react";

import DashboardTab from "./components/DashboardTab";
import DailyLogTab from "./components/DailyLogTab";
import ReportsTab from "./components/ReportsTab";
import PoliciesTab from "./components/PoliciesTab";
import AccessControl from "../../../../components/AccessControl";
import {
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsActionButton,
  WmsBadge,
} from "../../../../components/design";

export default function AttendanceCenter({ onClose }) {
  const [activeTab, setActiveTab] = useState("DASHBOARD");

  const TABS = [
    {
      id: "DASHBOARD",
      label: "تحليل المنظومة",
      subtitle: "AI Dashboard",
      icon: ChartColumn,
    },
    {
      id: "DAILY",
      label: "السجل اليومي",
      subtitle: "حضور وانصراف",
      icon: Clock,
    },
    {
      id: "REPORTS",
      label: "التقارير والأرشيف",
      subtitle: "سجل تاريخي",
      icon: CalendarDays,
    },
    {
      id: "POLICIES",
      label: "سياسات الدوام",
      subtitle: "إعدادات الانضباط",
      icon: Settings,
    },
  ];

  const activeTabInfo = TABS.find((tab) => tab.id === activeTab) || TABS[0];
  const ActiveIcon = activeTabInfo.icon;

  return (
    <WmsPage className="wms-direct-page wms-attendance-compact" dir="rtl">
      <div className="wms-ds-stack attendance-shell">
        <WmsPageHero
          title="مركز الحضور والانصراف المتقدم"
          subtitle="متابعة الانضباط، السجل اليومي، التقارير وسياسات الدوام ضمن واجهة موحدة ومتصلة بمنظومة ZKTeco."
          eyebrow="الموارد البشرية"
          screenCode="HR-ATT"
          icon={Clock}
          actions={
            <>
              <WmsBadge tone="teal">
                <BrainCircuit className="h-3.5 w-3.5" />
                تحليل ذكي
              </WmsBadge>
              {onClose ? (
                <WmsActionButton icon={X} variant="light" size="sm" onClick={onClose}>
                  إغلاق
                </WmsActionButton>
              ) : null}
            </>
          }
        />

        <WmsSection
          title="مساحة العمل"
          subtitle={`${activeTabInfo.label} · ${activeTabInfo.subtitle}`}
          icon={ActiveIcon}
          tone="teal"
          className="attendance-workspace-section"
          bodyClassName="attendance-workspace-body"
          actions={
            <div className="attendance-tab-strip" role="tablist">
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                const Icon = tab.icon;

                return (
                  <AccessControl
                    key={tab.id}
                    code="SCREENS_ATTENDANCE_ATTENDANCECENTER_ACTION"
                    permissionNumber={638}
                    name="عنصر إجراء رقم 638"
                    moduleName="شاشة AttendanceCenter"
                    tabName="شاشة AttendanceCenter"
                    type="action"
                    rangeStart={638}
                    rangeEnd={638}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={`attendance-tab ${isActive ? "attendance-tab--active" : ""}`.trim()}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{tab.label}</span>
                    </button>
                  </AccessControl>
                );
              })}
            </div>
          }
        >
          <div className="attendance-content-panel">
            {activeTab === "DASHBOARD" && <DashboardTab />}
            {activeTab === "DAILY" && <DailyLogTab />}
            {activeTab === "REPORTS" && <ReportsTab />}
            {activeTab === "POLICIES" && <PoliciesTab />}
          </div>
        </WmsSection>
      </div>
    </WmsPage>
  );
}
