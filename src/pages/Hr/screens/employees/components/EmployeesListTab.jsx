import React, { useMemo } from "react";
import { Search, Loader2, Users, User, Edit, Trash2, ShieldCheck, UserCheck, UserX, Armchair } from "lucide-react";
import AccessControl from "../../../../../components/AccessControl";
import {
  WmsActionButton,
  WmsBadge,
  WmsStatCard,
  WmsTable,
} from "../../../../../components/design";

export default function EmployeesListTab({
  employees,
  stats,
  searchTerm,
  onSearch,
  onEdit,
  onDelete,
  isLoading,
}) {
  const columns = useMemo(
    () => [
      {
        key: "employeeCode",
        header: "الكود",
        render: (emp) => (
          <span className="employees-list-code">
            {emp.employeeCode ? `#${emp.employeeCode}` : "—"}
          </span>
        ),
      },
      {
        key: "employee",
        header: "الموظف / الدخول",
        render: (emp) => (
          <div className="employees-list-employee-cell">
            {emp.profilePicture && emp.isPhotoVisible ? (
              <img src={emp.profilePicture} alt="Profile" className="employees-list-avatar" />
            ) : (
              <span className="employees-list-avatar employees-list-avatar--empty">
                <User className="h-3 w-3" />
              </span>
            )}
            <div className="min-w-0">
              <strong>{emp.name || "—"}</strong>
              <span>{emp.email || "—"} | {emp.phone || "—"}</span>
            </div>
          </div>
        ),
      },
      {
        key: "position",
        header: "المسمى والقسم",
        render: (emp) => (
          <div className="employees-list-meta-cell">
            <strong>{emp.position || "—"}</strong>
            <span>قوى: {emp.qiwaPosition || "—"} • {emp.department || "—"}</span>
          </div>
        ),
      },
      {
        key: "roles",
        header: "الأدوار والصلاحيات",
        render: (emp) => (
          <div className="employees-list-roles-cell">
            {emp.roles?.length > 0 ? (
              emp.roles.map((role) => (
                <WmsBadge key={role.id} tone="blue" className="employees-list-role-badge">
                  {role.nameAr}
                </WmsBadge>
              ))
            ) : (
              <span className="employees-list-muted">بدون صلاحيات</span>
            )}
          </div>
        ),
      },
      {
        key: "status",
        header: "الحالة",
        render: (emp) => (
          <WmsBadge tone={emp.status === "active" ? "green" : "rose"}>
            {emp.status === "active" ? "نشط" : "موقوف"}
          </WmsBadge>
        ),
      },
      {
        key: "actions",
        header: "إجراءات",
        render: (emp) => (
          <div className="employees-list-actions">
            <AccessControl
              code="EMPLOYEES_COMPONENTS_EMPLOYEESLISTTAB_ACTION"
              permissionNumber={727}
              name="تعديل"
              moduleName="شاشة EmployeesListTab"
              tabName="EmployeesList"
              type="action"
              rangeStart={727}
              rangeEnd={728}
            >
              <WmsActionButton icon={Edit} variant="light" size="sm" onClick={() => onEdit(emp)}>
                تعديل
              </WmsActionButton>
            </AccessControl>
            <AccessControl
              code="EMPLOYEES_COMPONENTS_EMPLOYEESLISTTAB_ACTION"
              permissionNumber={728}
              name="حذف"
              moduleName="شاشة EmployeesListTab"
              tabName="EmployeesList"
              type="action"
              rangeStart={727}
              rangeEnd={728}
            >
              <WmsActionButton icon={Trash2} variant="danger" size="sm" onClick={() => onDelete(emp.id)}>
                حذف
              </WmsActionButton>
            </AccessControl>
          </div>
        ),
      },
    ],
    [onDelete, onEdit]
  );

  return (
    <div className="employees-list-tab flex h-full min-h-0 flex-col gap-2 p-2 animate-in fade-in">
      <div className="employees-list-stats-grid">
        <WmsStatCard label="إجمالي الموظفين" value={stats.total} icon={Users} tone="blue" />
        <WmsStatCard label="حسابات نشطة" value={stats.active} icon={UserCheck} tone="green" />
        <WmsStatCard label="حسابات موقوفة" value={stats.inactive} icon={UserX} tone="rose" />
        <WmsStatCard label="المقاعد المتبقية" value={`${stats.remaining}/50`} icon={Armchair} tone="gold" />
      </div>

      <div className="employees-list-panel">
        <div className="employees-list-toolbar">
          <label className="employees-list-search">
            <Search className="h-4 w-4" />
            <input
              type="text"
              placeholder="ابحث بالاسم، الكود، الهوية..."
              value={searchTerm}
              onChange={(event) => onSearch(event.target.value)}
            />
          </label>
          <WmsBadge tone="teal">
            <ShieldCheck className="h-3.5 w-3.5" />
            {employees.length} نتيجة
          </WmsBadge>
        </div>

        <div className="employees-list-table-area">
          {isLoading ? (
            <div className="employees-list-loading">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>جاري تحميل سجل الموظفين...</span>
            </div>
          ) : (
            <WmsTable
              columns={columns}
              data={employees}
              rowKey="id"
              empty="لا يوجد موظفون مطابقون للبحث الحالي."
              className="employees-list-table"
            />
          )}
        </div>
      </div>
    </div>
  );
}
