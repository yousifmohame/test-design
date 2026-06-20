import React, { useMemo, useState } from "react";
import {
  Archive,
  ArrowLeft,
  Book,
  BookOpen,
  ClipboardList,
  FileBadge,
  FileText,
  LayoutGrid,
  Layers,
  Megaphone,
  Search,
  ShieldAlert,
  ScrollText,
} from "lucide-react";
import ProjectsArchiveScreen from "./ProjectsArchive/ProjectsArchiveScreen";
import BuildingPermitsRegistry from "./Permits/BuildingPermitsRegistry";
import ReferenceBaseScreen from "./Reference/ReferenceBaseScreen";
import AccessControl from "../../components/AccessControl";
import {
  WmsActionButton,
  WmsBadge,
  WmsCard,
  WmsModal,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
} from "../../components/design";

const permissionProps = {
  code: "PAGES_ARCHIVES_AND_RECORDS_HUBSCREEN_ACTION",
  permissionNumber: 200,
  name: "عنصر إجراء رقم 200",
  moduleName: "شاشة HubScreen",
  tabName: "شاشة HubScreen",
  type: "action",
  rangeStart: 200,
  rangeEnd: 200,
};

const screenItems = [
  {
    id: "PROJ_ARCHIVE",
    title: "أرشيف المشاريع",
    icon: BookOpen,
    tone: "blue",
    badge: "مشاريع",
    stat: "المخططات والعقود",
    description: "تنظيم ملفات المشاريع والمرفقات الفنية والعقود ضمن أرشيف واحد قابل للاسترجاع.",
  },
  {
    id: "CAD_REVIT",
    title: "أرشيف الاوتوكاد والريفيت",
    icon: Layers,
    tone: "green",
    badge: "تصميم",
    stat: "ملفات التصميم",
    description: "مركز مخصص لحفظ ملفات التصميم الهندسي ونسخ العمل المعتمدة.",
  },
  {
    id: "INTERNAL_PERMITS",
    title: "أرشيف رخص مكتبنا",
    icon: FileBadge,
    tone: "teal",
    badge: "داخلي",
    stat: "سجلات المكتب",
    description: "متابعة رخص مكتب ديتيلز وسجلاتها الرسمية داخل واجهة موحدة.",
  },
  {
    id: "EXTERNAL_PERMITS",
    title: "أرشيف رخص خارجية",
    icon: Archive,
    tone: "teal",
    badge: "خارجي",
    stat: "سجلات البلدية",
    description: "أرشفة الرخص الخارجية والرجوع إليها حسب الحاجة التشغيلية.",
  },
  {
    id: "REF_REQUIREMENTS",
    title: "مركز الاشتراطات",
    icon: ClipboardList,
    tone: "purple",
    badge: "فني",
    stat: "المكتبة الفنية",
    description: "إدارة الاشتراطات الفنية والبلدية المرتبطة بالمشاريع والمعاملات.",
  },
  {
    id: "REF_GUIDES",
    title: "مركز الأدلة",
    icon: Book,
    tone: "blue",
    badge: "أدلة",
    stat: "أدلة الوزارة",
    description: "حفظ الأدلة الرسمية والكود السعودي ومراجع العمل الأساسية.",
  },
  {
    id: "REF_CIRCULARS",
    title: "التعاميم",
    icon: Megaphone,
    tone: "rose",
    badge: "تحديثات",
    stat: "تحديثات الأنظمة",
    description: "متابعة التعاميم والتحديثات الهندسية والتنظيمية الصادرة حديثاً.",
  },
  {
    id: "REF_EXCEPTIONS",
    title: "الاستثناءات",
    icon: ShieldAlert,
    tone: "gold",
    badge: "خاص",
    stat: "حالات خاصة",
    description: "أرشفة القرارات الاستثنائية والحالات المرجعية ذات الطبيعة الخاصة.",
  },
  {
    id: "REF_FORMS",
    title: "أرشيف النماذج",
    icon: FileText,
    tone: "purple",
    badge: "نماذج",
    stat: "نماذج المكتب",
    description: "مكتبة مخصصة للنماذج والقوالب المستخدمة داخل المكتب.",
  },
  {
    id: "DEEDS_ARCHIVE",
    title: "أرشيف الصكوك",
    icon: ScrollText,
    tone: "gold",
    badge: "صكوك",
    stat: "صكوك ومستندات الملكية",
    description: "حفظ الصكوك ومستندات الملكية ضمن مساحة منظمة وواضحة.",
  },
];

const renderPopupContent = (activePopup) => {
  if (!activePopup) return null;

  if (activePopup.id === "PROJ_ARCHIVE") return <ProjectsArchiveScreen />;
  if (activePopup.id === "INTERNAL_PERMITS") return <BuildingPermitsRegistry fixedOffice="مكتب ديتيلز" />;
  if (activePopup.id === "EXTERNAL_PERMITS") return <BuildingPermitsRegistry />;
  if (activePopup.id === "REF_REQUIREMENTS") {
    return (
      <ReferenceBaseScreen
        fixedCategory="اشتراطات"
        pageTitle="مركز الاشتراطات"
        pageDescription="إدارة واستعراض جميع الاشتراطات الفنية والبلدية"
        themeColor="purple"
        HeaderIcon={ClipboardList}
      />
    );
  }
  if (activePopup.id === "REF_GUIDES") {
    return (
      <ReferenceBaseScreen
        fixedCategory="أدلة"
        pageTitle="مركز الأدلة"
        pageDescription="أدلة الكود السعودي وإصدارات الوزارة الرسمية"
        themeColor="blue"
        HeaderIcon={Book}
      />
    );
  }
  if (activePopup.id === "REF_CIRCULARS") {
    return (
      <ReferenceBaseScreen
        fixedCategory="تعاميم"
        pageTitle="التعاميم والتحديثات"
        pageDescription="متابعة التعاميم الهندسية الصادرة حديثاً"
        themeColor="amber"
        HeaderIcon={Megaphone}
      />
    );
  }
  if (activePopup.id === "REF_EXCEPTIONS") {
    return (
      <ReferenceBaseScreen
        fixedCategory="حالات خاصة واستثناءات"
        pageTitle="الاستثناءات والحالات الخاصة"
        pageDescription="أرشفة القرارات الاستثنائية والحالات المرجعية الخاصة"
        themeColor="emerald"
        HeaderIcon={ShieldAlert}
      />
    );
  }

  const Icon = activePopup.icon;
  return (
    <div className="wms-archives-coming-soon">
      <Icon className="h-14 w-14" strokeWidth={2.2} />
      <div className="text-center">
        <h3>{activePopup.title}</h3>
        <p>قريباً سيتم استكمال هذه الواجهة بنفس التصميم الموحد ومن دون خلفيات داكنة.</p>
      </div>
    </div>
  );
};

const HubScreen = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activePopup, setActivePopup] = useState(null);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return screenItems;
    return screenItems.filter((item) => `${item.title} ${item.stat} ${item.description}`.toLowerCase().includes(query));
  }, [searchQuery]);

  const stats = useMemo(
    () => [
      {
        label: "مراكز الأرشيف",
        value: screenItems.length,
        icon: LayoutGrid,
        tone: "blue",
        trendLabel: "واجهات منظمة",
      },
      {
        label: "الأرشيف الفني",
        value: 4,
        icon: ClipboardList,
        tone: "teal",
        trendLabel: "اشتراطات وأدلة وتعاميم",
      },
      {
        label: "الرخص والصكوك",
        value: 3,
        icon: FileBadge,
        tone: "gold",
        trendLabel: "مستندات رسمية",
      },
      {
        label: "نتائج البحث",
        value: filteredItems.length,
        icon: Search,
        tone: "green",
        trendLabel: searchQuery ? "مطابقة للبحث" : "كل الأقسام ظاهرة",
      },
    ],
    [filteredItems.length, searchQuery]
  );

  return (
    <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-archives-compact" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          eyebrow="الأرشيف والسجلات"
          title="مركز الأرشيف والسجلات"
          subtitle="مركز موحد لحفظ واسترجاع وثائق المكتب والمشاريع والرخص والاشتراطات بطريقة منظمة وواضحة."
          screenCode="ARC-200"
          icon={LayoutGrid}
          actions={<WmsBadge tone="gold">{screenItems.length} أقسام</WmsBadge>}
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          {stats.map((stat) => (
            <WmsStatCard key={stat.label} {...stat} />
          ))}
        </div>

        <WmsSection
          title="الأقسام المتاحة"
          subtitle="اختر القسم المطلوب أو استخدم البحث لتصفية مراكز الأرشيف بسرعة."
          icon={Archive}
          tone="teal"
          actions={
            <div className="wms-archives-search-wrap">
              <Search className="h-4 w-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="بحث داخل الأقسام..."
                aria-label="بحث داخل الأقسام"
              />
            </div>
          }
        >
          {filteredItems.length > 0 ? (
            <div className="wms-ds-grid wms-archives-grid">
              {filteredItems.map((item) => {
                const Icon = item.icon;
                return (
                  <AccessControl key={item.id} {...permissionProps}>
                    <WmsCard
                      title={item.title}
                      subtitle={item.description}
                      icon={Icon}
                      badge={item.badge}
                      tone={item.tone}
                      onClick={() => setActivePopup(item)}
                      className="wms-archives-module-card"
                    >
                      <div className="wms-archives-card-footer">
                        <WmsBadge tone="light">{item.stat}</WmsBadge>
                        <span>
                          فتح القسم
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </WmsCard>
                  </AccessControl>
                );
              })}
            </div>
          ) : (
            <WmsCard tone="gold" className="wms-archives-empty-card">
              لا توجد نتائج مطابقة للبحث الحالي.
            </WmsCard>
          )}
        </WmsSection>
      </div>

      {activePopup && (
        <WmsModal
          open={Boolean(activePopup)}
          onClose={() => setActivePopup(null)}
          title={activePopup.title}
          subtitle={activePopup.stat}
          icon={activePopup.icon}
          className="wms-archives-modal"
        >
          <div className="wms-archives-modal-content">{renderPopupContent(activePopup)}</div>
        </WmsModal>
      )}
    </WmsPage>
  );
};

export default HubScreen;
