import React, { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { useQuickLinks } from "./useQuickLinks";
import {
  ChevronRight,
  FolderKanban,
  Link2,
  Lock,
  Pin,
  Plus,
  Search,
  Settings,
  SortAsc,
  Sparkles,
} from "lucide-react";

import AccessControl from "../../components/AccessControl";
import {
  WmsActionButton,
  WmsBadge,
  WmsCard,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
} from "../../components/design";
import LinksTable from "./components/LinksTable";
import LinkModal from "./modals/LinkModal";
import CategoryModal from "./modals/CategoryModal";

const quickLinksPermission = {
  code: "QUICKLINKS_COMPONENTS_HEADER_ACTION",
  moduleName: "الروابط السريعة",
  tabName: "الروابط السريعة",
  type: "action",
  rangeStart: 913,
  rangeEnd: 917,
};

const quickLinksActions = {
  back: {
    ...quickLinksPermission,
    permissionNumber: 913,
    name: "عنصر إجراء رقم 913",
  },
  sortUsage: {
    ...quickLinksPermission,
    permissionNumber: 914,
    name: "الأكثر استخداماً",
  },
  sortDate: {
    ...quickLinksPermission,
    permissionNumber: 915,
    name: "الأحدث",
  },
  newLink: {
    ...quickLinksPermission,
    permissionNumber: 916,
    name: "رابط جديد",
  },
  categories: {
    ...quickLinksPermission,
    permissionNumber: 917,
    name: "إدارة التصنيفات",
  },
};

export default function QuickLinksScreen() {
  const { user } = useAuth();
  const currentUser = user?.name || "موظف النظام";

  const {
    links,
    categories,
    groupedLinks,
    stats,
    isLoadingLinks,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    mutations,
  } = useQuickLinks(currentUser);

  const [modalState, setModalState] = useState({ isOpen: false, linkToEdit: null });
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  const handleOpenLink = (link) => {
    mutations.incrementUsage.mutate(link.id);
    window.open(link.url, "_blank");
  };

  const handlePinToggle = (link) => {
    if (!link.isPinned && stats.pinned >= 10) return toast.error("لا يمكن تثبيت أكثر من 10 روابط.");
    mutations.togglePin.mutate({ id: link.id, isPinned: !link.isPinned });
  };

  const handleMovePinned = (catLinks, index, direction) => {
    const pinnedOnly = catLinks.filter((l) => l.isPinned);
    const globalIndex = pinnedOnly.findIndex((l) => l.id === catLinks[index].id);

    if (direction === "up" && globalIndex > 0) {
      mutations.reorderLinks.mutate({
        link1Id: pinnedOnly[globalIndex].id,
        link1Order: pinnedOnly[globalIndex - 1].pinOrder || 0,
        link2Id: pinnedOnly[globalIndex - 1].id,
        link2Order: pinnedOnly[globalIndex].pinOrder || 0,
      });
    } else if (direction === "down" && globalIndex < pinnedOnly.length - 1) {
      mutations.reorderLinks.mutate({
        link1Id: pinnedOnly[globalIndex].id,
        link1Order: pinnedOnly[globalIndex + 1].pinOrder || 0,
        link2Id: pinnedOnly[globalIndex + 1].id,
        link2Order: pinnedOnly[globalIndex].pinOrder || 0,
      });
    }
  };

  return (
    <WmsPage className="wms-quicklinks-compact h-full overflow-y-auto custom-scrollbar" dir="rtl">
      <div className="wms-ds-page__inner wms-ds-stack">
        <WmsPageHero
          icon={Link2}
          eyebrow="مركز الاختصارات"
          title="الروابط السريعة"
          subtitle="إدارة الروابط العملية وتصنيفاتها مع البحث، التثبيت، الفرز وتتبع الاستخدام داخل واجهة موحدة وواضحة."
          screenCode="QL-913"
          actions={
            <>
              <AccessControl {...quickLinksActions.back}>
                <WmsActionButton icon={ChevronRight} variant="light" onClick={() => window.history.back()}>
                  رجوع
                </WmsActionButton>
              </AccessControl>
              <AccessControl {...quickLinksActions.newLink}>
                <WmsActionButton icon={Plus} variant="primary" onClick={() => setModalState({ isOpen: true, linkToEdit: null })}>
                  رابط جديد
                </WmsActionButton>
              </AccessControl>
              <AccessControl {...quickLinksActions.categories}>
                <WmsActionButton icon={Settings} variant="gold" onClick={() => setIsCategoryModalOpen(true)}>
                  إدارة التصنيفات
                </WmsActionButton>
              </AccessControl>
            </>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          <WmsStatCard label="إجمالي الروابط" value={stats.total} icon={Link2} tone="blue" trendLabel="رابط محفوظ" />
          <WmsStatCard label="روابط مثبتة" value={stats.pinned} icon={Pin} tone="gold" trendLabel="حد أقصى 10 روابط" />
          <WmsStatCard label="روابط محمية" value={stats.protected} icon={Lock} tone="rose" trendLabel="تحتاج بيانات دخول" />
          <WmsStatCard label="التصنيفات الظاهرة" value={stats.categoriesCount} icon={FolderKanban} tone="teal" trendLabel="بعد البحث والفرز" />
        </div>

        <WmsSection
          title="البحث والفرز"
          subtitle="فلترة الروابط بسرعة واختيار طريقة ترتيب القائمة الحالية."
          icon={Search}
          tone="teal"
          actions={<WmsBadge tone="gold">{links.length} رابط</WmsBadge>}
        >
          <div className="wms-quicklinks-toolbar">
            <label className="wms-quicklinks-search" aria-label="بحث في الروابط">
              <Search className="h-4 w-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="بحث في الروابط، التصنيف، الوصف أو مستوى الوصول..."
              />
            </label>

            <div className="wms-quicklinks-sort">
              <AccessControl {...quickLinksActions.sortUsage}>
                <WmsActionButton
                  icon={SortAsc}
                  variant={sortBy === "usage" ? "primary" : "light"}
                  onClick={() => setSortBy("usage")}
                >
                  الأكثر استخداماً
                </WmsActionButton>
              </AccessControl>
              <AccessControl {...quickLinksActions.sortDate}>
                <WmsActionButton
                  icon={SortAsc}
                  variant={sortBy === "date" ? "primary" : "light"}
                  onClick={() => setSortBy("date")}
                >
                  الأحدث
                </WmsActionButton>
              </AccessControl>
            </div>
          </div>
        </WmsSection>

        <WmsSection
          title="قائمة الروابط"
          subtitle="الروابط مجمعة حسب التصنيف مع الإجراءات التشغيلية نفسها: فتح، تثبيت، تعديل وحذف."
          icon={Sparkles}
          tone="gold"
          actions={<WmsBadge tone="light">{Object.keys(groupedLinks).length} تصنيف</WmsBadge>}
          bodyClassName="wms-quicklinks-table-body"
        >
          <WmsCard className="wms-quicklinks-table-card" tone="blue">
            {isLoadingLinks ? (
              <div className="wms-quicklinks-loading">جاري تحميل الروابط...</div>
            ) : (
              <LinksTable
                groupedLinks={groupedLinks}
                sortBy={sortBy}
                onOpenLink={handleOpenLink}
                onPinToggle={handlePinToggle}
                onMovePinned={handleMovePinned}
                onEdit={(link) => setModalState({ isOpen: true, linkToEdit: link })}
                onDelete={(link) => {
                  if (window.confirm("هل أنت متأكد من حذف هذا الرابط؟")) mutations.deleteLink.mutate(link.id);
                }}
              />
            )}
          </WmsCard>
        </WmsSection>
      </div>

      {modalState.isOpen && (
        <LinkModal
          categories={categories}
          linkToEdit={modalState.linkToEdit}
          onClose={() => setModalState({ isOpen: false, linkToEdit: null })}
          onSave={(payload) => mutations.saveLink.mutate({ payload, isEditing: !!modalState.linkToEdit, id: modalState.linkToEdit?.id })}
          isSaving={mutations.saveLink.isPending}
        />
      )}

      {isCategoryModalOpen && (
        <CategoryModal
          categories={categories}
          onClose={() => setIsCategoryModalOpen(false)}
          onAdd={(name) => mutations.addCategory.mutate(name)}
          onDelete={(id) => {
            if (window.confirm("سيتم حذف التصنيف، تأكيد؟")) mutations.deleteCategory.mutate(id);
          }}
        />
      )}
    </WmsPage>
  );
}
