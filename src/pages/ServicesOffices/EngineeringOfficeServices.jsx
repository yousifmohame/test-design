import React, { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import {
  Banknote,
  Building2,
  CheckCircle2,
  Clock,
  Layers,
  ListChecks,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";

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
import CreateServiceForm from "./CreateServiceForm";

const servicesAccess = {
  code: "PAGES_SERVICESOFFICES_ENGINEERINGOFFICESERVICES_ACTION",
  moduleName: "خدمات المكتب",
  tabName: "خدمات المكتب",
  type: "action",
  rangeStart: 1079,
  rangeEnd: 1081,
};

const safeNumber = (value) => Number(value || 0).toLocaleString("en-US");

export default function OfficeServicesScreen() {
  const [services, setServices] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const fetchServices = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/services");
      setServices(Array.isArray(res.data) ? res.data : res.data.data || []);
    } catch (error) {
      console.error("Error fetching services:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد من حذف هذه الخدمة نهائياً؟")) return;
    try {
      await api.delete(`/services/${id}`);
      fetchServices();
    } catch (error) {
      console.error("Error deleting service:", error);
      alert("فشل الحذف، حاول مجدداً");
    }
  };

  const openEditModal = (service) => {
    setEditingService(service);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingService(null);
    setIsModalOpen(true);
  };

  const filteredServices = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return services;
    return services.filter((service) => {
      return (
        service.name?.toLowerCase().includes(term) ||
        service.code?.toLowerCase().includes(term) ||
        service.mainCategory?.toLowerCase().includes(term)
      );
    });
  }, [services, searchTerm]);

  const groupedServices = useMemo(() => {
    return filteredServices.reduce((acc, service) => {
      const category = service.mainCategory || "غير مصنف";
      if (!acc[category]) acc[category] = [];
      acc[category].push(service);
      return acc;
    }, {});
  }, [filteredServices]);

  const activeCount = services.filter((service) => service.isActive).length;
  const privateCount = services.filter((service) => service.visibility === "private").length;
  const categoriesCount = Object.keys(
    services.reduce((acc, service) => {
      acc[service.mainCategory || "غير مصنف"] = true;
      return acc;
    }, {})
  ).length;

  return (
    <WmsPage className="wms-services-compact">
      <div className="wms-ds-page__inner wms-ds-stack">
        <WmsPageHero
          icon={Building2}
          eyebrow="مركز الخدمات"
          title="خدمات المكتب الهندسي"
          subtitle="إدارة بطاقات الخدمات، الأسعار، المدد الزمنية، مراحل التنفيذ، والخدمات الداخلية الخاصة بالمكتب."
          screenCode="SERVICES-01"
          actions={
            <>
              <WmsActionButton icon={RefreshCw} variant="light" onClick={fetchServices} loading={isLoading}>
                تحديث
              </WmsActionButton>
              <AccessControl
                {...servicesAccess}
                permissionNumber={1079}
                name="إضافة خدمة جديدة"
              >
                <WmsActionButton icon={Plus} variant="primary" onClick={openCreateModal}>
                  إضافة خدمة
                </WmsActionButton>
              </AccessControl>
            </>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          <WmsStatCard label="إجمالي الخدمات" value={safeNumber(services.length)} icon={Layers} tone="blue" />
          <WmsStatCard label="خدمات نشطة" value={safeNumber(activeCount)} icon={CheckCircle2} tone="green" />
          <WmsStatCard label="خدمات داخلية" value={safeNumber(privateCount)} icon={Building2} tone="gold" />
          <WmsStatCard label="التصنيفات" value={safeNumber(categoriesCount)} icon={ListChecks} tone="teal" />
        </div>

        <WmsSection
          icon={Search}
          title="البحث والتصفية"
          subtitle="ابحث باسم الخدمة، الكود، أو التصنيف الرئيسي."
          tone="blue"
          actions={<WmsBadge tone="teal">{safeNumber(filteredServices.length)} نتيجة</WmsBadge>}
        >
          <div className="wms-services-toolbar">
            <div className="wms-services-search">
              <Search className="h-4 w-4" />
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="البحث بالاسم أو الكود أو التصنيف..."
              />
            </div>
          </div>
        </WmsSection>

        <WmsSection
          icon={ListChecks}
          title="بطاقات الخدمات"
          subtitle="عرض الخدمات مصنفة حسب المجال مع معلومات السعر، المدة، والمراحل."
          tone="teal"
        >
          {isLoading ? (
            <div className="wms-services-empty">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span>جاري تحميل الخدمات...</span>
            </div>
          ) : Object.keys(groupedServices).length === 0 ? (
            <div className="wms-services-empty">
              <Building2 className="h-10 w-10" />
              <span>لا توجد خدمات مطابقة للبحث</span>
            </div>
          ) : (
            <div className="wms-services-groups">
              {Object.entries(groupedServices).map(([category, items]) => (
                <div key={category} className="wms-services-group">
                  <div className="wms-services-group__header">
                    <div>
                      <h3>{category}</h3>
                      <p>{safeNumber(items.length)} خدمة ضمن هذا التصنيف</p>
                    </div>
                    <WmsBadge tone="gold">{safeNumber(items.length)}</WmsBadge>
                  </div>

                  <div className="wms-services-grid">
                    {items.map((item) => (
                      <WmsCard key={item.id} className="wms-services-card" tone={item.isActive ? "teal" : "gold"}>
                        <div className="wms-services-card__top">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className={`wms-services-status ${item.isActive ? "is-active" : ""}`} />
                              <h4>{item.name}</h4>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <WmsBadge tone="blue">{item.code || "بدون كود"}</WmsBadge>
                              <WmsBadge tone={item.visibility === "private" ? "gold" : "teal"}>
                                {item.visibility === "private" ? "داخلية" : "عامة"}
                              </WmsBadge>
                            </div>
                          </div>

                          <div className="wms-services-card__actions">
                            <AccessControl
                              {...servicesAccess}
                              permissionNumber={1080}
                              name="تعديل خدمة"
                            >
                              <WmsActionButton icon={Pencil} variant="gold" size="sm" onClick={() => openEditModal(item)} title="تعديل">
                                تعديل
                              </WmsActionButton>
                            </AccessControl>
                            <AccessControl
                              {...servicesAccess}
                              permissionNumber={1081}
                              name="حذف خدمة"
                            >
                              <WmsActionButton icon={Trash2} variant="danger" size="sm" onClick={() => handleDelete(item.id)} title="حذف">
                                حذف
                              </WmsActionButton>
                            </AccessControl>
                          </div>
                        </div>

                        <p className="wms-services-description">{item.description || "لا يوجد وصف لهذه الخدمة."}</p>

                        <div className="wms-services-meta">
                          <span>
                            <Clock className="h-3.5 w-3.5" />
                            {safeNumber(item.duration)} يوم
                          </span>
                          <span>
                            <Banknote className="h-3.5 w-3.5" />
                            {safeNumber(item.price)} ر.س
                          </span>
                          <span>
                            <ListChecks className="h-3.5 w-3.5" />
                            {safeNumber(item.stages?.length || 0)} مراحل
                          </span>
                        </div>
                      </WmsCard>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </WmsSection>
      </div>

      <WmsModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        icon={Plus}
        title={editingService ? "تعديل خدمة" : "إضافة خدمة جديدة"}
        subtitle="تحديث بيانات الخدمة، السعر، المدة، والمراحل دون تغيير منطق النموذج الحالي."
        className="wms-services-modal"
      >
        <CreateServiceForm
          initialData={editingService}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchServices}
        />
      </WmsModal>
    </WmsPage>
  );
}
