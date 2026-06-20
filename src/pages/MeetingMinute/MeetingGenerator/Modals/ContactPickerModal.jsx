import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, X, Users, Loader2, UserPlus, Building2, User } from "lucide-react";
import api from "../../../../api/axios";
import AccessControl from "../../../../components/AccessControl";
import { WmsActionButton, WmsBadge, WmsModal } from "../../../../components/design";

export default function ContactPickerModal({ onClose, onSelect }) {
  const [search, setSearch] = useState("");

  const { data: contacts = [], isLoading } = useQuery({
    queryKey: ["clients-simple"],
    queryFn: async () => {
      try {
        const res = await api.get("/clients/simple");
        return res.data?.data || res.data || [];
      } catch (error) {
        console.error("Failed to fetch clients:", error);
        return [];
      }
    },
    staleTime: 5 * 60 * 1000,
  });

  const filteredContacts = useMemo(() => {
    if (!search.trim()) return contacts;
    const term = search.toLowerCase();
    return contacts.filter((contact) => {
      const name = (contact.name || contact.displayName || "").toLowerCase();
      const company = (contact.companyName || "").toLowerCase();
      return name.includes(term) || company.includes(term);
    });
  }, [contacts, search]);

  return (
    <WmsModal
      open
      onClose={onClose}
      title="دليل العملاء"
      subtitle="اختر العميل أو جهة الحضور لربطه بالمحضر"
      icon={Users}
      className="wms-meeting-picker-modal"
    >
      <div className="wms-meeting-picker-shell" dir="rtl">
        <div className="wms-meeting-picker-search">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8da0bb]" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث بالاسم أو اسم الشركة..."
            className="wms-meeting-picker-input"
          />
          {search ? (
            <AccessControl
              code="MEETINGGENERATOR_MODALS_CONTACTPICKERMODAL_ACTION"
              permissionNumber={775}
              name="مسح البحث"
              moduleName="شاشة ContactPickerModal"
              tabName="شاشة ContactPickerModal"
              type="action"
              rangeStart={775}
              rangeEnd={776}
            >
              <button type="button" onClick={() => setSearch("")} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8da0bb] hover:text-rose-500">
                <X size={14} />
              </button>
            </AccessControl>
          ) : null}
        </div>

        <div className="wms-meeting-picker-list custom-scrollbar">
          {isLoading ? (
            <div className="wms-meeting-picker-state">
              <Loader2 className="mb-2 h-7 w-7 animate-spin text-[#0e7490]" />
              <span>جاري جلب البيانات...</span>
            </div>
          ) : filteredContacts.length > 0 ? (
            filteredContacts.map((contact, index) => {
              const name = contact.name || contact.displayName || "عميل غير معروف";
              const isCompany = Boolean(contact.companyName);
              return (
                <AccessControl
                  key={`${contact.id || "client"}-${index}`}
                  code="MEETINGGENERATOR_MODALS_CONTACTPICKERMODAL_ACTION"
                  permissionNumber={776}
                  name="اختيار"
                  moduleName="شاشة ContactPickerModal"
                  tabName="شاشة ContactPickerModal"
                  type="action"
                  rangeStart={775}
                  rangeEnd={776}
                >
                  <button type="button" onClick={() => onSelect(contact)} className="wms-meeting-picker-row">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className={`wms-meeting-picker-avatar ${isCompany ? "wms-meeting-picker-avatar--company" : ""}`}>
                        {name.charAt(0)}
                      </div>
                      <div className="min-w-0 text-right">
                        <p className="truncate text-[12px] font-black text-[#123f59]">{name}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-[10px] font-bold text-[#8da0bb]">
                          {isCompany ? <Building2 size={11} /> : <User size={11} />}
                          <span className="truncate">{contact.companyName || "حساب أفراد"}</span>
                        </p>
                      </div>
                    </div>
                    <WmsBadge tone={isCompany ? "gold" : "teal"}>{isCompany ? "شركة" : "فرد"}</WmsBadge>
                    <WmsActionButton icon={UserPlus} variant="teal" size="sm">
                      اختيار
                    </WmsActionButton>
                  </button>
                </AccessControl>
              );
            })
          ) : (
            <div className="wms-meeting-picker-state">
              <Search className="mb-2 h-7 w-7 text-[#8da0bb]" />
              <span>لا توجد نتائج مطابقة</span>
              <small>حاول البحث بكلمات مختلفة</small>
            </div>
          )}
        </div>
      </div>
    </WmsModal>
  );
}
