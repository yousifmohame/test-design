import React, { useState } from "react";
import { ShieldCheck } from "lucide-react";
import DocumentsDashboard from "./DocumentsDashboard";
import DocsStation from "./pages/DocsStation";
import TechnicalReportScreen from "./pages/TechnicalReportScreen";
import DevelopmentPlaceholder from "../../components/common/DevelopmentPlaceholder";
import { WmsModal } from "../../components/design";

const TAB_TITLES = {
  DOCUMENT_TYPES: "أنواع المستندات",
  TECHNICAL_REPORT: "التقرير الفني",
};

const DocsStationScreenWrapper = () => {
  const [activeModal, setActiveModal] = useState(null);
  const [modalAction, setModalAction] = useState(null);

  const handleNavigate = (targetId, action = null) => {
    if (targetId === "DASHBOARD") {
      setActiveModal(null);
      setModalAction(null);
      return;
    }

    setActiveModal(targetId);
    setModalAction(action);
  };

  const closeModal = () => {
    setActiveModal(null);
    setModalAction(null);
  };

  const renderPlaceholder = (title) => (
    <div className="h-full bg-[#fbf8f1]">
      <DevelopmentPlaceholder
        title={title}
        subtitle="سيتم استكمال هذه الواجهة ضمن محطة المستندات بنفس تصميم الصفحة ومن دون خلفية زرقاء داكنة."
        screenCode={activeModal || "DOCS"}
        compact
      />
    </div>
  );

  const renderModalContent = () => {
    if (activeModal === "DOCUMENT_TYPES") {
      return <DocsStation />;
    }

    if (activeModal === "TECHNICAL_REPORT") {
      return <TechnicalReportScreen />;
    }

    if (TAB_TITLES[activeModal]) {
      return renderPlaceholder(TAB_TITLES[activeModal]);
    }

    return null;
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-transparent" dir="rtl">
      <div className="flex min-w-0 flex-1 overflow-hidden">
        <DocumentsDashboard onNavigate={handleNavigate} />
      </div>

      {activeModal && (
        <WmsModal
          open={Boolean(activeModal)}
          onClose={closeModal}
          title={TAB_TITLES[activeModal] || "محطة المستندات"}
          subtitle={modalAction || "نافذة عمل مدمجة لإدارة المستندات والتقارير."}
          icon={ShieldCheck}
          className="wms-docs-modal"
        >
          <div className="wms-docs-modal-content">{renderModalContent()}</div>
        </WmsModal>
      )}
    </div>
  );
};

export default DocsStationScreenWrapper;
