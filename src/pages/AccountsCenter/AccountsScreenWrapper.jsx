import React, { useMemo, useState } from "react";
import { ReceiptText, WalletCards } from "lucide-react";
import AccountsDashboard from "./AccountsDashboard";
import OutsourceSalariesPage from "./screens/OutsourceSalaries/OutsourceSalariesPage";
import TreasuryPage from "./screens/Treasury/TreasuryPage";
import DevelopmentPlaceholder from "../../components/common/DevelopmentPlaceholder";
import { WmsModal } from "../../components/design";

const TAB_CONFIG = {
  CONTRACTS_QIWA: {
    title: "رواتب موظفي الأوتسورس",
    subtitle: "إدارة المتعاونين، المستحقات، الدفعات والمراجعة المالية.",
    icon: ReceiptText,
  },
  HR_PAYROLL: {
    title: "الخزنة الرئيسية",
    subtitle: "إدارة الرصيد، الحركات، السلف والاحتياطي المالي.",
    icon: WalletCards,
  },
};

const AccountsScreenWrapper = () => {
  const [activeModal, setActiveModal] = useState(null);

  const currentTab = useMemo(() => TAB_CONFIG[activeModal], [activeModal]);

  const closeModal = () => {
    setActiveModal(null);
  };

  const renderPlaceholder = (title) => (
    <div className="accounts-center-placeholder">
      <DevelopmentPlaceholder
        title={title}
        subtitle="هذه الصفحة ستُجهز لاحقاً بنفس تصميم مركز الحسابات وبنفس الكثافة البصرية الموحّدة."
        screenCode={activeModal || "ACCOUNTS"}
        compact
      />
    </div>
  );

  const renderModalContent = () => {
    switch (activeModal) {
      case "CONTRACTS_QIWA":
        return <OutsourceSalariesPage onClose={closeModal} />;
      case "HR_PAYROLL":
        return <TreasuryPage onClose={closeModal} />;
      default:
        return currentTab ? renderPlaceholder(currentTab.title) : null;
    }
  };

  return (
    <div className="accounts-center-shell" dir="rtl">
      <div className="accounts-center-dashboard-frame">
        <div className="accounts-center-orb accounts-center-orb--teal" />
        <div className="accounts-center-orb accounts-center-orb--blue" />
        <div className="accounts-center-dashboard-content">
          <AccountsDashboard onNavigate={setActiveModal} />
        </div>
      </div>

      <WmsModal
        open={Boolean(activeModal)}
        onClose={closeModal}
        title={currentTab?.title}
        subtitle={currentTab?.subtitle}
        icon={currentTab?.icon}
        className="accounts-center-main-modal"
      >
        <div className="accounts-center-modal-body custom-scrollbar-slim">
          {renderModalContent()}
        </div>
      </WmsModal>
    </div>
  );
};

export default AccountsScreenWrapper;
