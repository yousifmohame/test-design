import React, { useEffect, useState } from "react";
import { Link2, Plus } from "lucide-react";
import AccessControl from "../../../components/AccessControl";
import { WmsActionButton, WmsModal } from "../../../components/design";

export default function LinkModal({ categories, linkToEdit, onClose, onSave, isSaving }) {
  const initialForm = {
    title: "",
    url: "",
    description: "",
    categoryId: categories[0]?.id || "",
    accessLevel: "الموظفين",
    requiresLogin: false,
    loginData: "",
    assignedEmployees: "",
    hasInfiniteExpiry: false,
    validUntil: "",
    importance: "عادي",
    notes: "",
  };

  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    if (linkToEdit) {
      setFormData({
        ...linkToEdit,
        hasInfiniteExpiry: !linkToEdit.validUntil,
        validUntil: linkToEdit.validUntil ? linkToEdit.validUntil.split("T")[0] : "",
      });
    } else {
      setFormData({ ...initialForm, categoryId: categories[0]?.id || "" });
    }
  }, [linkToEdit, categories]);

  const updateField = (key, value) => setFormData((current) => ({ ...current, [key]: value }));

  const handleSubmit = () => {
    onSave(formData);
  };

  const footer = (
    <div className="wms-quicklinks-modal-footer">
      <WmsActionButton variant="light" size="sm" onClick={onClose}>
        إلغاء
      </WmsActionButton>
      <AccessControl
        code="QUICKLINKS_MODALS_LINKMODAL_ACTION"
        permissionNumber={923}
        name="حفظ الرابط"
        moduleName="الروابط السريعة"
        tabName="الروابط السريعة"
        type="action"
        rangeStart={923}
        rangeEnd={923}
      >
        <WmsActionButton
          icon={Plus}
          variant="primary"
          size="sm"
          onClick={handleSubmit}
          loading={isSaving}
          disabled={!formData.title || !formData.url || !formData.categoryId}
        >
          {linkToEdit ? "حفظ التعديل" : "حفظ الرابط"}
        </WmsActionButton>
      </AccessControl>
    </div>
  );

  return (
    <WmsModal
      open
      onClose={onClose}
      title={linkToEdit ? "تعديل بيانات الرابط" : "إضافة رابط سريع جديد"}
      subtitle="أدخل بيانات الرابط، مستوى الوصول، الصلاحية وملاحظات الاستخدام."
      icon={Link2}
      className="wms-quicklinks-modal wms-quicklinks-link-modal"
      footer={footer}
    >
      <div className="wms-quicklinks-modal-grid" dir="rtl">
        <div className="wms-form-field">
          <label>اسم الرابط *</label>
          <input value={formData.title} onChange={(event) => updateField("title", event.target.value)} />
        </div>

        <div className="wms-form-field">
          <label>التصنيف *</label>
          <select value={formData.categoryId} onChange={(event) => updateField("categoryId", event.target.value)}>
            <option value="">اختر...</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="wms-form-field wms-form-field--full">
          <label>الرابط URL *</label>
          <input
            dir="ltr"
            value={formData.url}
            onChange={(event) => updateField("url", event.target.value)}
            placeholder="https://..."
          />
        </div>

        <div className="wms-form-field">
          <label>الأهمية</label>
          <select value={formData.importance} onChange={(event) => updateField("importance", event.target.value)}>
            <option value="عادي">عادي</option>
            <option value="متوسط">متوسط</option>
            <option value="عالي الأهمية">عالي الأهمية</option>
          </select>
        </div>

        <div className="wms-form-field">
          <label>مستوى الوصول</label>
          <select value={formData.accessLevel} onChange={(event) => updateField("accessLevel", event.target.value)}>
            <option>الإدارة العليا</option>
            <option>الموظفين</option>
            <option>الكل</option>
          </select>
        </div>

        <div className="wms-form-field">
          <label>تاريخ الانتهاء</label>
          <div className="wms-inline-toggle">
            <input
              type="checkbox"
              checked={formData.hasInfiniteExpiry}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  hasInfiniteExpiry: event.target.checked,
                  validUntil: "",
                }))
              }
            />
            <span>غير محدد</span>
          </div>
          <input
            type="date"
            disabled={formData.hasInfiniteExpiry}
            value={formData.validUntil}
            onChange={(event) => updateField("validUntil", event.target.value)}
          />
        </div>

        <div className="wms-form-field wms-form-field--full wms-login-protection-card">
          <label className="wms-inline-toggle wms-inline-toggle--strong">
            <input
              type="checkbox"
              checked={formData.requiresLogin}
              onChange={(event) => updateField("requiresLogin", event.target.checked)}
            />
            <span>تفعيل حماية بيانات الدخول</span>
          </label>
          {formData.requiresLogin ? (
            <input
              value={formData.loginData}
              onChange={(event) => updateField("loginData", event.target.value)}
              placeholder="بيانات الدخول..."
            />
          ) : null}
        </div>

        <div className="wms-form-field wms-form-field--full">
          <label>وصف / ملاحظات</label>
          <textarea value={formData.description} onChange={(event) => updateField("description", event.target.value)} />
        </div>
      </div>
    </WmsModal>
  );
}
