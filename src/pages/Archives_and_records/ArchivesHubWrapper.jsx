import React from "react";
import { useAppStore } from "../../stores/useAppStore";
import { Book, ClipboardList, Megaphone, ShieldAlert } from "lucide-react";
import HubScreen from "./HubScreen";
import ProjectsArchiveScreen from "./ProjectsArchive/ProjectsArchiveScreen";
import BuildingPermitsRegistry from "./Permits/BuildingPermitsRegistry";
import ReferenceBaseScreen from "./Reference/ReferenceBaseScreen";

export default function ArchivesHubWrapper() {
  const screenId = "ARCHIVE_HUB_SCREEN";
  const { activeTabPerScreen, setActiveTab, addTab } = useAppStore();
  const activeTabId = activeTabPerScreen[screenId] || "MAIN_HUB";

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
      case "PROJ_ARCHIVE":
        return <ProjectsArchiveScreen />;

      case "INTERNAL_PERMITS":
        return <BuildingPermitsRegistry fixedOffice="مكتب ديتيلز" />;

      case "EXTERNAL_PERMITS":
        return <BuildingPermitsRegistry />;

      case "REF_REQUIREMENTS":
        return (
          <ReferenceBaseScreen
            fixedCategory="اشتراطات"
            pageTitle="مركز الاشتراطات"
            pageDescription="إدارة واستعراض جميع الاشتراطات الفنية والبلدية"
            themeColor="purple"
            HeaderIcon={ClipboardList}
          />
        );

      case "REF_GUIDES":
        return (
          <ReferenceBaseScreen
            fixedCategory="أدلة"
            pageTitle="مركز الأدلة"
            pageDescription="أدلة الكود السعودي وإصدارات الوزارة الرسمية"
            themeColor="blue"
            HeaderIcon={Book}
          />
        );

      case "REF_CIRCULARS":
        return (
          <ReferenceBaseScreen
            fixedCategory="تعاميم"
            pageTitle="التعاميم والتحديثات"
            pageDescription="متابعة التعاميم الهندسية الصادرة حديثاً"
            themeColor="amber"
            HeaderIcon={Megaphone}
          />
        );

      case "REF_EXCEPTIONS":
        return (
          <ReferenceBaseScreen
            fixedCategory="حالات خاصة واستثناءات"
            pageTitle="الاستثناءات والحالات الخاصة"
            pageDescription="أرشفة القرارات الاستثنائية والحالات المرجعية الخاصة"
            themeColor="emerald"
            HeaderIcon={ShieldAlert}
          />
        );

      case "CAD_REVIT":
        return <div className="wms-archives-wrapper-placeholder">قريباً: أرشيف ملفات التصميم الهندسي</div>;

      default:
        return <HubScreen onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="wms-archives-wrapper flex h-full w-full overflow-hidden bg-transparent" dir="rtl">
      <div className="flex min-w-0 flex-1 overflow-hidden">
        {renderContent()}
      </div>
    </div>
  );
}
