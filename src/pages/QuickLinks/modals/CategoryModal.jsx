import React, { useState } from "react";
import { Plus, Settings, Trash2 } from "lucide-react";
import AccessControl from "../../../components/AccessControl";
import { WmsActionButton, WmsBadge, WmsModal } from "../../../components/design";

export default function CategoryModal({ categories, onClose, onAdd, onDelete }) {
  const [newCategoryName, setNewCategoryName] = useState("");

  const handleAdd = () => {
    if (!newCategoryName.trim()) return;
    onAdd(newCategoryName.trim());
    setNewCategoryName("");
  };

  const footer = (
    <div className="wms-quicklinks-modal-footer">
      <WmsActionButton variant="light" size="sm" onClick={onClose}>
        إغلاق
      </WmsActionButton>
    </div>
  );

  return (
    <WmsModal
      open
      onClose={onClose}
      title="إدارة التصنيفات"
      subtitle="إضافة أو حذف تصنيفات الروابط السريعة."
      icon={Settings}
      className="wms-quicklinks-modal wms-quicklinks-category-modal"
      footer={footer}
    >
      <div className="wms-quicklinks-category-list">
        {categories.length > 0 ? (
          categories.map((category) => (
            <div key={category.id} className="wms-quicklinks-category-item">
              <div className="min-w-0">
                <span>{category.name}</span>
                <WmsBadge tone="light">تصنيف</WmsBadge>
              </div>
              <AccessControl
                code="QUICKLINKS_MODALS_CATEGORYMODAL_ACTION"
                permissionNumber={921}
                name="حذف التصنيف"
                moduleName="الروابط السريعة"
                tabName="الروابط السريعة"
                type="action"
                rangeStart={921}
                rangeEnd={922}
              >
                <WmsActionButton icon={Trash2} variant="danger" size="sm" onClick={() => onDelete(category.id)}>
                  حذف
                </WmsActionButton>
              </AccessControl>
            </div>
          ))
        ) : (
          <div className="wms-quicklinks-empty-line">لا توجد تصنيفات حالياً.</div>
        )}
      </div>

      <div className="wms-quicklinks-add-category">
        <input
          value={newCategoryName}
          onChange={(event) => setNewCategoryName(event.target.value)}
          placeholder="تصنيف جديد..."
          onKeyDown={(event) => event.key === "Enter" && handleAdd()}
        />
        <AccessControl
          code="QUICKLINKS_MODALS_CATEGORYMODAL_ACTION"
          permissionNumber={922}
          name="إضافة تصنيف"
          moduleName="الروابط السريعة"
          tabName="الروابط السريعة"
          type="action"
          rangeStart={921}
          rangeEnd={922}
        >
          <WmsActionButton icon={Plus} variant="primary" size="sm" onClick={handleAdd} disabled={!newCategoryName.trim()}>
            إضافة
          </WmsActionButton>
        </AccessControl>
      </div>
    </WmsModal>
  );
}
