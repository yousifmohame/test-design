import React, { useState } from "react";
import { useAppStore } from "../../stores/useAppStore";
import ClientsDashboard from "./ClientsDashboard";
import CreateClientPanel from "./screens/CreateClientPanel";
import ClientsPanel from "./screens/ClientsPanel";
import ClientFileViewModal from "./components/clientDetails/ClientFileView";
import ClientsRatingsPanel from "./screens/ClientsRatingsPanel";
import ClientsDocsPanel from "./screens/ClientsDocsPanel";

const CLIENTS_NEW_DESIGN_STYLE = `
.clients-new-design {
  color: #123f59;
  font-family: Tajawal, Cairo, sans-serif;
}

.clients-new-design .custom-scrollbar::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.clients-new-design .custom-scrollbar::-webkit-scrollbar-thumb {
  background: #c5983c;
  border-radius: 999px;
}

.clients-new-design .custom-scrollbar::-webkit-scrollbar-track {
  background: #eef7f6;
}
`;

const ClientsScreenWrapper = () => {
  const screenId = "300";

  const { activeTabPerScreen, setActiveTab, addTab, removeTab } = useAppStore();
  const activeTabId = activeTabPerScreen[screenId] || "DASHBOARD_CLIENTS";

  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [selectedClientIdForModal, setSelectedClientIdForModal] =
    useState(null);

  const handleNavigate = (targetId) => {
    switch (targetId) {
      case "NEW_CLIENT_TAB":
        addTab(screenId, {
          id: "NEW_CLIENT_TAB",
          title: "إنشاء عميل جديد",
          type: "wizard",
          closable: true,
        });
        setActiveTab(screenId, "NEW_CLIENT_TAB");
        break;
      case "300-MAIN":
        addTab(screenId, {
          id: "300-MAIN",
          title: "دليل العملاء",
          type: "list",
          closable: true,
        });
        setActiveTab(screenId, "300-MAIN");
        break;
      case "CLIENTS_RATINGS":
        addTab(screenId, {
          id: "CLIENTS_RATINGS",
          title: "تقييمات وتصنيفات",
          type: "panel",
          closable: true,
        });
        setActiveTab(screenId, "CLIENTS_RATINGS");
        break;
      case "CLIENTS_DOCS":
        addTab(screenId, {
          id: "CLIENTS_DOCS",
          title: "وثائق العملاء المركزية",
          type: "panel",
          closable: true,
        });
        setActiveTab(screenId, "CLIENTS_DOCS");
        break;
      default:
        setActiveTab(screenId, targetId);
    }
  };

  const renderContent = () => {
    if (activeTabId === "NEW_CLIENT_TAB") {
      return (
        <CreateClientPanel
          onComplete={() => {
            removeTab(screenId, "NEW_CLIENT_TAB");
            handleNavigate("300-MAIN");
          }}
        />
      );
    }

    if (activeTabId === "300-MAIN") {
      return (
        <ClientsPanel
          onOpenDetails={(clientId) => {
          setSelectedClientIdForModal(clientId);
            setIsClientModalOpen(true);
          }}
        />
      );
    }

    if (activeTabId === "CLIENTS_RATINGS") {
      return (
<ClientsRatingsPanel />
      );
    }

    if (activeTabId === "CLIENTS_DOCS") {
      return (
<ClientsDocsPanel />
      );
    }

    return <ClientsDashboard onNavigate={handleNavigate} />;
  };

  return (
    <div
      className="clients-new-design wms-clients-shell flex h-full w-full overflow-hidden bg-[#eef7f6]"
      dir="rtl"
    >
      <div className="wms-card-clean wms-accent-blue relative m-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[22px] border border-[#e8ddc8] bg-white shadow-[0_16px_36px_rgba(18,63,89,0.10)]">
        <style>{CLIENTS_NEW_DESIGN_STYLE}</style>
        <div className="flex-1 relative h-full overflow-y-auto custom-scrollbar">
          {renderContent()}
        </div>
      </div>

      <ClientFileViewModal
        clientId={selectedClientIdForModal}
        isOpen={isClientModalOpen}
        onClose={() => {
          setIsClientModalOpen(false);
          setSelectedClientIdForModal(null);
        }}
      />
    </div>
  );
};

export default ClientsScreenWrapper;
