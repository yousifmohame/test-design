import React from "react";
import { useAppStore } from "../../stores/useAppStore";
import QuotationsDashboard from "./QuotationsDashboard";
import CreateQuotationWizard from "./CreateQuotation/CreateQuotationWizard";
import QuotationsDirectory from "./QuotationsDirectory";
import QuotationsTemplates from "./Templates/index";
import QuotationsItems from "./QuotationsItems";
import QuotationsApprovals from "./QuotationsApprovals";
import QuotationsPayments from "./QuotationsPayments";
import QuotationsReports from "./QuotationsReports";
import QuotationsCancellations from "./QuotationsCancellations";

const QuotationsScreenWrapper = () => {
  const { screenTabs, activeTabPerScreen, removeTab } = useAppStore();
  const screenId = "815";

  const tabs = screenTabs[screenId] || [];
  const activeTabId = activeTabPerScreen[screenId];

  return (
    <div className="wms-quotations-wrapper flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-transparent">
      <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar-slim">
        {tabs.map((tab) => {
          if (tab.id !== activeTabId) return null;

          return (
            <div key={tab.id} className="h-full min-h-0 font-[Tajawal] animate-in fade-in duration-300">
              {tab.type === "dashboard" ? (
                <QuotationsDashboard />
              ) : tab.type === "create-quotation" ? (
                <CreateQuotationWizard
                  onComplete={(data) => {
                    console.log("تم الحفظ:", data);
                    removeTab(screenId, tab.id);
                  }}
                />
              ) : tab.type === "directory" ? (
                <QuotationsDirectory />
              ) : tab.type === "templates" ? (
                <QuotationsTemplates />
              ) : tab.type === "items" ? (
                <QuotationsItems />
              ) : tab.type === "approvals" ? (
                <QuotationsApprovals />
              ) : tab.type === "payments" ? (
                <QuotationsPayments />
              ) : tab.type === "reports" ? (
                <QuotationsReports />
              ) : tab.type === "cancellations" ? (
                <QuotationsCancellations />
              ) : (
                <div className="p-3 text-center text-[#64748b] font-bold">
                  محتوى التاب غير معروف ({tab.id})
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default QuotationsScreenWrapper;
