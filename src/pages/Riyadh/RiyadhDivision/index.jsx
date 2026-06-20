import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../../../api/axios";
import {
  BarChart3,
  Building2,
  ChevronRight,
  Landmark,
  Layers,
  Loader2,
  Map,
  Search,
} from "lucide-react";

// استيراد الثوابت
import { DETAIL_TABS } from "./constants";

// استيراد المكونات الفرعية
import Sidebar from "./layout/Sidebar";
import NodeOverview from "./layout/NodeOverview";
import StatsTab from "./tabs/StatsTab";
import PlansTab from "./tabs/PlansTab";
import NodeStatsTab from "./tabs/NodeStatsTab";
import NodeTransactionsTab from "./tabs/NodeTransactionsTab";
import NodePropertiesTab from "./tabs/NodePropertiesTab";
import NodeClientsTab from "./tabs/NodeClientsTab";
import NodeStreetsTab from "./tabs/NodeStreetsTab";
import NodeMediaTab from "./tabs/NodeMediaTab";
import NodeNotesTab from "./tabs/NodeNotesTab";
import NodeRegulationsTab from "./tabs/NodeRegulationsTab";
import NodeAuditTab from "./tabs/NodeAuditTab";

// استيراد المودلز
import SectorModal from "./modals/SectorModal";
import DistrictModal from "./modals/DistrictModal";
import StreetModal from "./modals/StreetModal";
import AccessControl from "../../../components/AccessControl";
import {
  WmsActionButton,
  WmsCard,
  WmsPage,
  WmsPageHero,
  WmsTabs,
} from "../../../components/design";

const mainTabs = [
  { id: "division", label: "التقسيم البلدي", icon: Building2 },
  { id: "plans", label: "مخططات الرياض", icon: Layers },
  { id: "stats", label: "إحصائيات شاملة", icon: BarChart3 },
];

const RiyadhDivisionScreen = () => {
  const { data: treeData = [], isLoading } = useQuery({
    queryKey: ["riyadh-tree"],
    queryFn: async () => (await api.get("/riyadh-streets/tree")).data,
  });

  const [activeMainTab, setActiveMainTab] = useState("division");
  const [activeDetailTab, setActiveDetailTab] = useState("overview");

  const [selectedType, setSelectedType] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [selectedSector, setSelectedSector] = useState(null);

  const [sectorModal, setSectorModal] = useState({
    isOpen: false,
    mode: "create",
    data: {},
  });
  const [districtModal, setDistrictModal] = useState({
    isOpen: false,
    mode: "create",
    sectorId: null,
    data: {},
  });
  const [streetModal, setStreetModal] = useState({
    isOpen: false,
    mode: "create",
    sectorId: null,
    districtId: null,
    data: {},
  });

  useEffect(() => {
    if (treeData.length > 0 && !selectedSector) {
      setSelectedSector(treeData[0]);
      setSelectedNode(treeData[0]);
      setSelectedType("sector");
    }
  }, [treeData, selectedSector]);

  const renderActiveDetailTab = () => {
    const commonProps = {
      selectedType,
      selectedNode,
      selectedSector,
    };

    switch (activeDetailTab) {
      case "overview":
        return (
          <NodeOverview
            {...commonProps}
            onEditRequest={() =>
              selectedType === "sector"
                ? setSectorModal({ isOpen: true, mode: "edit", data: selectedNode })
                : setDistrictModal({
                    isOpen: true,
                    mode: "edit",
                    sectorId: selectedSector.id,
                    data: selectedNode,
                  })
            }
          />
        );
      case "stats":
        return <NodeStatsTab {...commonProps} />;
      case "transactions":
        return <NodeTransactionsTab {...commonProps} />;
      case "properties":
        return <NodePropertiesTab {...commonProps} />;
      case "clients":
        return <NodeClientsTab {...commonProps} />;
      case "streets":
        return <NodeStreetsTab {...commonProps} setStreetModal={setStreetModal} />;
      case "media":
        return <NodeMediaTab {...commonProps} />;
      case "notes":
        return <NodeNotesTab {...commonProps} />;
      case "regulations":
        return <NodeRegulationsTab {...commonProps} />;
      case "audit":
        return <NodeAuditTab {...commonProps} />;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <WmsPage className="wms-riyadh-division-compact flex h-full items-center justify-center">
        <WmsCard tone="teal" className="items-center text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#0e7490]" />
          <p className="text-xs font-black text-[#123f59]">جاري تحميل خريطة تقسيم الرياض...</p>
        </WmsCard>
      </WmsPage>
    );
  }

  return (
    <WmsPage className="wms-riyadh-division-compact flex h-full min-h-0 flex-col overflow-hidden" dir="rtl">
      <div className="wms-ds-stack h-full min-h-0 max-w-none">
        <WmsPageHero
          icon={Map}
          eyebrow="المنظومة الجغرافية"
          title="التقسيم البلدي لمدينة الرياض"
          subtitle="إدارة القطاعات والأحياء والشوارع والمخططات من واجهة موحدة، مدمجة ومناسبة لشاشات 15–18 بوصة."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {activeMainTab === "division" ? (
                <div className="relative min-w-[240px] flex-1 sm:min-w-[310px]">
                  <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c5983c]" />
                  <input
                    type="text"
                    placeholder="البحث عن حي أو شارع..."
                    className="h-9 w-full rounded-2xl border border-[#e8ddc8] bg-white pr-9 pl-3 text-[11px] font-bold text-[#123f59] outline-none focus:border-[#c5983c] focus:ring-4 focus:ring-[#c5983c]/10"
                  />
                </div>
              ) : null}
            </div>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[20px] border border-[#e8ddc8] bg-white/90 p-2 shadow-[0_8px_20px_rgba(18,63,89,0.05)]">
          <AccessControl
            code="RIYADH_RIYADHDIVISION_INDEX_ACTION"
            permissionNumber={1008}
            name="التنقل بين أقسام التقسيم البلدي"
            moduleName="الشاشة الرئيسية"
            tabName="الشاشة الرئيسية"
            type="action"
            rangeStart={1008}
            rangeEnd={1009}
          >
            <WmsTabs tabs={mainTabs} value={activeMainTab} onChange={setActiveMainTab} />
          </AccessControl>

          {selectedSector ? (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-[#e8ddc8] bg-[#fbf8f1] px-3 py-2 text-[10.5px] font-black text-[#60738f]">
              <Landmark className="h-3.5 w-3.5 text-[#0e7490]" />
              <span>القطاع النشط:</span>
              <span className="text-[#123f59]">{selectedSector.name}</span>
            </div>
          ) : null}
        </div>

        <div className="min-h-0 flex-1 overflow-hidden">
          {activeMainTab === "division" ? (
            <div className="grid h-full min-h-0 w-full grid-cols-1 gap-3 overflow-hidden xl:grid-cols-[280px_minmax(0,1fr)]">
              <WmsCard tone="blue" className="min-h-[230px] min-w-0 overflow-hidden p-2 xl:h-full xl:min-h-0">
                <Sidebar
                  treeData={treeData}
                  selectedType={selectedType}
                  selectedNode={selectedNode}
                  onSelectSector={(sector) => {
                    setSelectedSector(sector);
                    setSelectedNode(sector);
                    setSelectedType("sector");
                    setActiveDetailTab("overview");
                  }}
                  onSelectNeighborhood={(sector, neighborhood) => {
                    setSelectedSector(sector);
                    setSelectedNode(neighborhood);
                    setSelectedType("neighborhood");
                    setActiveDetailTab("overview");
                  }}
                  onAddSector={() => setSectorModal({ isOpen: true, mode: "create", data: {} })}
                  onAddDistrict={(sectorId) =>
                    setDistrictModal({ isOpen: true, mode: "create", sectorId, data: {} })
                  }
                  onAddStreet={(sectorId, districtId) =>
                    setStreetModal({
                      isOpen: true,
                      mode: "create",
                      sectorId,
                      districtId,
                      data: { lanes: "2", lighting: true, sidewalks: true },
                    })
                  }
                />
              </WmsCard>

              <WmsCard tone="teal" className="min-h-0 min-w-0 overflow-hidden p-0">
                {selectedNode ? (
                  <div className="flex h-full min-h-0 flex-col overflow-hidden">
                    <div className="shrink-0 border-b border-[#e8ddc8] bg-white px-3 py-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {DETAIL_TABS.map((tab) => (
                          <AccessControl
                            key={tab.id}
                            code="RIYADH_RIYADHDIVISION_INDEX_ACTION"
                            permissionNumber={1009}
                            name="تبويبات التفاصيل"
                            moduleName="الشاشة الرئيسية"
                            tabName="الشاشة الرئيسية"
                            type="action"
                            rangeStart={1008}
                            rangeEnd={1009}
                          >
                            <button
                              type="button"
                              onClick={() => setActiveDetailTab(tab.id)}
                              className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-xl border px-2 text-[10px] font-black transition-all ${
                                activeDetailTab === tab.id
                                  ? "border-[#123f59] bg-[#123f59] text-white"
                                  : "border-[#e8ddc8] bg-[#fbf8f1] text-[#60738f] hover:border-[#c5983c] hover:bg-white hover:text-[#123f59]"
                              }`}
                            >
                              {tab.icon ? <tab.icon className="h-3.5 w-3.5" /> : null}
                              <span>{tab.label}</span>
                            </button>
                          </AccessControl>
                        ))}
                      </div>
                    </div>

                    <div className="shrink-0 px-3 py-2">
                      <div className="flex w-fit max-w-full items-center gap-1.5 overflow-x-auto rounded-xl border border-[#e8ddc8] bg-[#fbf8f1] px-3 py-1.5 text-[10px] font-bold text-[#60738f]">
                        <Landmark className="h-3.5 w-3.5 text-[#0e7490]" />
                        <span>أمانة الرياض</span>
                        <ChevronRight className="h-3 w-3 scale-x-[-1] text-[#cbd5e1]" />
                        <span className="text-[#123f59]">قطاع {selectedSector.name}</span>
                        {selectedType === "neighborhood" ? (
                          <>
                            <ChevronRight className="h-3 w-3 scale-x-[-1] text-[#cbd5e1]" />
                            <span className="text-[#0e7490]">{selectedNode.name}</span>
                          </>
                        ) : null}
                      </div>
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-[#fbf8f1]/45 p-3 custom-scrollbar-slim">
                      {renderActiveDetailTab()}
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center text-[#60738f]">
                    <Layers className="h-14 w-14 opacity-20" />
                    <p className="text-sm font-black">حدد قطاعاً أو حياً لاستعراض البيانات</p>
                  </div>
                )}
              </WmsCard>
            </div>
          ) : activeMainTab === "plans" ? (
            <div className="h-full min-h-0 overflow-hidden rounded-[22px] border border-[#e8ddc8] bg-white shadow-[0_8px_20px_rgba(18,63,89,0.05)]">
              <PlansTab />
            </div>
          ) : (
            <div className="h-full min-h-0 overflow-hidden rounded-[22px] border border-[#e8ddc8] bg-white p-2 shadow-[0_8px_20px_rgba(18,63,89,0.05)]">
              <StatsTab />
            </div>
          )}
        </div>
      </div>

      <SectorModal
        isOpen={sectorModal.isOpen}
        onClose={() => setSectorModal({ ...sectorModal, isOpen: false })}
        modalData={sectorModal}
        setModalData={setSectorModal}
      />

      <DistrictModal
        isOpen={districtModal.isOpen}
        onClose={() => setDistrictModal({ ...districtModal, isOpen: false })}
        sectorId={districtModal.sectorId}
        modalData={districtModal}
        setModalData={setDistrictModal}
      />

      <StreetModal
        isOpen={streetModal.isOpen}
        onClose={() => setStreetModal({ ...streetModal, isOpen: false })}
        sectorId={streetModal.sectorId}
        districtId={streetModal.districtId}
        modalData={streetModal}
        setModalData={setStreetModal}
      />
    </WmsPage>
  );
};

export default RiyadhDivisionScreen;
