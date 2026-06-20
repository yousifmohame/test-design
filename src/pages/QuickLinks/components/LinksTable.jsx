import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Lock,
  Pen,
  Pin,
  Trash2,
} from "lucide-react";
import AccessControl from "../../../components/AccessControl";
import { WmsActionButton, WmsBadge, WmsTable } from "../../../components/design";
import { getDaysSince, getRemainingTime } from "../utils";

const quickLinksRowPermission = {
  code: "QUICKLINKS_COMPONENTS_LINKROW_ACTION",
  moduleName: "الروابط السريعة",
  tabName: "الروابط السريعة",
  type: "action",
  rangeStart: 918,
  rangeEnd: 920,
};

function importanceTone(value) {
  if (value === "عالي الأهمية") return "rose";
  if (value === "متوسط") return "gold";
  return "teal";
}

function CredentialsCell({ link }) {
  const [isRevealed, setIsRevealed] = useState(false);

  if (!link.requiresLogin) return <span className="wms-quicklinks-muted">-</span>;

  return (
    <AccessControl {...quickLinksRowPermission} permissionNumber={919} name="عرض بيانات الدخول">
      <WmsActionButton
        icon={Lock}
        size="sm"
        variant="danger"
        className="wms-quicklinks-mini-action"
        onClick={() => setIsRevealed((current) => !current)}
      >
        {isRevealed ? link.loginData : "*****"}
      </WmsActionButton>
    </AccessControl>
  );
}

function DateInfo({ user, date, tone = "teal" }) {
  return (
    <div className="wms-quicklinks-date-cell">
      <strong>{user || "-"}</strong>
      <span>{date?.split("T")[0] || "-"}</span>
      <WmsBadge tone={tone}>{getDaysSince(date)}</WmsBadge>
    </div>
  );
}

export default function LinksTable({ groupedLinks, sortBy, onOpenLink, onPinToggle, onMovePinned, onEdit, onDelete }) {
  const categoryEntries = Object.entries(groupedLinks);

  const columns = useMemo(
    () => [
      {
        key: "title",
        header: "الرابط",
        render: (link) => (
          <AccessControl {...quickLinksRowPermission} permissionNumber={918} name="فتح الرابط">
            <WmsActionButton
              icon={ExternalLink}
              size="sm"
              variant="gold"
              className="wms-quicklinks-open-link"
              onClick={() => onOpenLink(link)}
            >
              {link.title}
            </WmsActionButton>
          </AccessControl>
        ),
      },
      {
        key: "importance",
        header: "الأهمية",
        render: (link) => <WmsBadge tone={importanceTone(link.importance)}>{link.importance}</WmsBadge>,
      },
      {
        key: "accessLevel",
        header: "مستوى الوصول",
        render: (link) => (
          <div className="wms-quicklinks-access-cell">
            <strong>{link.accessLevel}</strong>
            {link.assignedEmployees ? <span>{link.assignedEmployees}</span> : null}
          </div>
        ),
      },
      {
        key: "loginData",
        header: "بيانات الدخول",
        render: (link) => <CredentialsCell link={link} />,
      },
      {
        key: "validUntil",
        header: "الصلاحية",
        render: (link) => {
          const validity = link.validUntil ? getRemainingTime(link.validUntil) : null;
          return validity ? (
            <div className="wms-quicklinks-validity-cell">
              <span>{link.validUntil?.split("T")[0]}</span>
              <small>{validity.text}</small>
            </div>
          ) : (
            <WmsBadge tone="light">غير محدد</WmsBadge>
          );
        },
      },
      {
        key: "createdAt",
        header: "الإنشاء",
        render: (link) => <DateInfo user={link.createdBy} date={link.createdAt} tone="blue" />,
      },
      {
        key: "updatedAt",
        header: "آخر تعديل",
        render: (link) => <DateInfo user={link.updatedBy} date={link.updatedAt} tone="green" />,
      },
      {
        key: "usageCount",
        header: "استخدام",
        render: (link) => (
          <span className="wms-quicklinks-usage">
            <Activity className="h-3 w-3" />
            {link.usageCount}
          </span>
        ),
      },
      {
        key: "actions",
        header: "إجراءات",
        render: (link, index, catLinks) => (
          <div className="wms-quicklinks-row-actions">
            {link.isPinned && sortBy === "usage" ? (
              <>
                <WmsActionButton icon={ArrowUp} variant="light" size="sm" onClick={() => onMovePinned(catLinks, index, "up")}>
                  رفع
                </WmsActionButton>
                <WmsActionButton icon={ArrowDown} variant="light" size="sm" onClick={() => onMovePinned(catLinks, index, "down")}>
                  خفض
                </WmsActionButton>
              </>
            ) : null}
            <AccessControl {...quickLinksRowPermission} permissionNumber={920} name="تثبيت الرابط">
              <WmsActionButton icon={Pin} variant={link.isPinned ? "gold" : "light"} size="sm" onClick={() => onPinToggle(link)}>
                تثبيت
              </WmsActionButton>
            </AccessControl>
            <AccessControl {...quickLinksRowPermission} permissionNumber={920} name="تعديل الرابط">
              <WmsActionButton icon={Pen} variant="primary" size="sm" onClick={() => onEdit(link)}>
                تعديل
              </WmsActionButton>
            </AccessControl>
            <AccessControl {...quickLinksRowPermission} permissionNumber={920} name="حذف الرابط">
              <WmsActionButton icon={Trash2} variant="danger" size="sm" onClick={() => onDelete(link)}>
                حذف
              </WmsActionButton>
            </AccessControl>
          </div>
        ),
      },
    ],
    [onDelete, onEdit, onMovePinned, onOpenLink, onPinToggle, sortBy]
  );

  if (categoryEntries.length === 0) {
    return (
      <div className="wms-quicklinks-empty-state">
        <div>
          <AlertCircle className="h-7 w-7" />
        </div>
        <p>لا توجد روابط مطابقة.</p>
      </div>
    );
  }

  return (
    <div className="wms-quicklinks-grouped-tables">
      {categoryEntries.map(([categoryName, catLinks]) => (
        <div key={categoryName} className="wms-quicklinks-category-table">
          <div className="wms-quicklinks-category-header">
            <div>
              <strong>{categoryName}</strong>
              <span>{catLinks.length} رابط داخل هذا التصنيف</span>
            </div>
            <WmsBadge tone="gold">Quick Links</WmsBadge>
          </div>
          <WmsTable
            columns={columns.map((column) => ({
              ...column,
              render: column.key === "actions" ? (row, index) => column.render(row, index, catLinks) : column.render,
            }))}
            data={catLinks}
            rowKey="id"
            className="wms-quicklinks-wms-table"
            empty="لا توجد روابط داخل هذا التصنيف"
          />
        </div>
      ))}
    </div>
  );
}
