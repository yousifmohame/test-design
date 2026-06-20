import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChartNoAxesColumn,
  Check,
  ClipboardList,
  Edit2,
  EllipsisVertical,
  Flag,
  FolderOpen,
  ListTodo,
  Loader2,
  MessageSquare,
  Play,
  Plus,
  RotateCcw,
  Search,
  Snowflake,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { toast } from "sonner";

import api from "../../api/axios";
import AccessControl from "../../components/AccessControl";
import { useAuth } from "../../context/AuthContext";
import {
  WmsActionButton,
  WmsBadge,
  WmsCard,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
  WmsTable,
} from "../../components/design";
import AddTaskModal from "./components/AddTaskModal";
import CommentsModal from "./components/CommentsModal";
import StatusConfirmModal from "./components/StatusConfirmModal";
import SubtasksModal from "./components/SubtasksModal";
import TaskDetailsModal from "./components/TaskDetailsModal";

const officeNotepadAccess = {
  moduleName: "مفكرة المكتب",
  tabName: "المهام",
};

const getRemainingDays = (dueDate, status) => {
  if (status === "completed") return "منجزة";
  if (status === "cancelled") return "ملغاة";
  if (!dueDate) return "مفتوحة";

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diffTime = due - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "اليوم ⚠️";
  if (diffDays < 0) return `متأخرة (${Math.abs(diffDays)}ي)`;
  return `${diffDays} يوم`;
};

const getRecordAgeDays = (createdAt) => {
  if (!createdAt) return "—";
  const created = new Date(createdAt);
  const today = new Date();
  created.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((today - created) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "اليوم";
  if (diffDays === 1) return "منذ يوم";
  return `منذ ${diffDays} يوم`;
};

export default function OfficeNotepadScreen() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [selectedTaskToView, setSelectedTaskToView] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [selectedTaskForSubtasks, setSelectedTaskForSubtasks] = useState(null);
  const [selectedTaskForComments, setSelectedTaskForComments] = useState(null);
  const [statusConfirmModal, setStatusConfirmModal] = useState({
    isOpen: false,
    task: null,
    newStatus: "",
  });

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["office-tasks"],
    queryFn: async () => {
      const res = await api.get("/office-tasks");
      return res.data.data;
    },
    refetchInterval: 30000,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/office-tasks/${id}`),
    onSuccess: () => {
      toast.success("تم الحذف");
      queryClient.invalidateQueries({ queryKey: ["office-tasks"] });
    },
    onError: () => toast.error("فشل الحذف"),
  });

  const stats = useMemo(
    () => ({
      total: tasks.length,
      active: tasks.filter((task) => task.status === "active").length,
      completed: tasks.filter((task) => task.status === "completed").length,
      frozen: tasks.filter((task) => task.status === "frozen").length,
      overdue: tasks.filter(
        (task) =>
          task.status !== "completed" &&
          task.status !== "cancelled" &&
          task.dueDate &&
          new Date(task.dueDate) < new Date()
      ).length,
    }),
    [tasks]
  );

  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) => {
        const searchLower = searchQuery.toLowerCase();
        const matchSearch =
          task.title?.toLowerCase().includes(searchLower) ||
          task.description?.toLowerCase().includes(searchLower);
        const matchPriority = filterPriority ? task.priority === filterPriority : true;
        const matchStatus = filterStatus ? task.status === filterStatus : true;
        return matchSearch && matchPriority && matchStatus;
      }),
    [tasks, searchQuery, filterPriority, filterStatus]
  );

  const getSafeEmployeesArray = (assignedEmployees) => {
    if (Array.isArray(assignedEmployees)) return assignedEmployees;
    if (typeof assignedEmployees === "string") {
      try {
        const parsed = JSON.parse(assignedEmployees);
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        return [];
      }
    }
    return [];
  };

  const getPriorityIcon = (priority) => {
    if (priority === "high") return <Flag className="h-3.5 w-3.5 shrink-0 text-rose-500" />;
    if (priority === "medium") return <Flag className="h-3.5 w-3.5 shrink-0 text-[#c5983c]" />;
    return <Flag className="h-3.5 w-3.5 shrink-0 text-slate-400" />;
  };

  const getStatusBadge = (status) => {
    const names = {
      completed: "تمت",
      frozen: "مجمدة",
      cancelled: "ملغاة",
      active: "نشطة",
    };
    const tones = {
      completed: "green",
      frozen: "teal",
      cancelled: "light",
      active: "gold",
    };
    return <WmsBadge tone={tones[status] || "gold"}>{names[status] || "نشطة"}</WmsBadge>;
  };

  const handleOpenAddModal = () => {
    setTaskToEdit(null);
    setIsAddModalOpen(true);
  };

  const handleCloseStatusModal = () => {
    setStatusConfirmModal({ isOpen: false, task: null, newStatus: "" });
  };

  const taskColumns = [
    {
      key: "index",
      header: "#",
      render: (_task, index) => <span className="font-mono text-[#94a3b8]">{index + 1}</span>,
    },
    {
      key: "title",
      header: "عنوان المهمة",
      render: (task) => {
        const isCompleted = task.status === "completed";
        const isCancelled = task.status === "cancelled";
        return (
          <div className="flex items-center gap-2">
            {getPriorityIcon(task.priority)}
            <div className="min-w-0">
              <span
                className={`block truncate font-black ${
                  isCompleted || isCancelled ? "text-slate-400 line-through" : "text-[#123f59]"
                }`}
              >
                {task.title || "بدون عنوان"}
              </span>
              <span className="mt-1 inline-flex rounded-xl border border-[#d8b46a]/25 bg-[#f8efe0] px-2 py-0.5 text-[9px] font-black text-[#9a6b16]">
                {getRemainingDays(task.dueDate, task.status)}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      key: "creator",
      header: "المنشئ",
      render: (task) => <span className="block max-w-[100px] truncate font-bold text-[#64748b]">{task.creatorName || "—"}</span>,
    },
    {
      key: "createdAt",
      header: "منذ الإنشاء",
      render: (task) => (
        <div className="flex flex-col items-center gap-1">
          <span className="font-mono text-[10px] font-bold text-[#64748b]">
            {task.createdAt ? new Date(task.createdAt).toLocaleDateString("en-GB") : "—"}
          </span>
          <span className="rounded-xl border border-[#d8b46a]/30 bg-[#f8efe0] px-2 py-0.5 text-[9px] font-black text-[#9a6b16]">
            {getRecordAgeDays(task.createdAt)}
          </span>
        </div>
      ),
    },
    {
      key: "subtasks",
      header: "المهام الفرعية",
      render: (task) => (
        <div className="text-center" onClick={(event) => event.stopPropagation()}>
          <AccessControl
            code="OFFICE_NOTEPAD_OPEN_SUBTASKS"
            permissionNumber={55}
            name="فتح المهام الفرعية"
            {...officeNotepadAccess}
          >
            <InlineActionButton onClick={() => setSelectedTaskForSubtasks(task)} tone="blue">
              <ListTodo size={12} />
              <span>{task.subTasks?.filter((subtask) => subtask.isCompleted).length || 0}/{task.subTasks?.length || 0}</span>
            </InlineActionButton>
          </AccessControl>
        </div>
      ),
    },
    {
      key: "employees",
      header: "الموظفون",
      render: (task) => {
        const employeesArray = getSafeEmployeesArray(task.assignedEmployees);
        return (
          <div className="flex flex-wrap gap-1">
            {employeesArray.slice(0, 2).map((employee, employeeIndex) => (
              <span key={employeeIndex} className="rounded-xl border border-[#d8b46a]/25 bg-[#fbf8f1] px-2 py-0.5 text-[9px] font-black text-[#64748b]">
                {employee.name ? employee.name.split(" ")[0] : "موظف"}
              </span>
            ))}
            {employeesArray.length > 2 ? (
              <span className="text-[9px] font-black text-[#94a3b8]">+{employeesArray.length - 2}</span>
            ) : null}
          </div>
        );
      },
    },
    {
      key: "filePath",
      header: "ارتباط",
      render: (task) => task.filePath ? <FolderOpen size={15} className="mx-auto text-emerald-500" /> : <span className="text-slate-300">—</span>,
    },
    {
      key: "status",
      header: "الحالة",
      render: (task) => <div className="text-center">{getStatusBadge(task.status)}</div>,
    },
    {
      key: "actions",
      header: "الإجراءات",
      render: (task) => {
        const isFrozen = task.status === "frozen";
        const isCompleted = task.status === "completed";
        const isCancelled = task.status === "cancelled";

        return (
          <div className="text-center" onClick={(event) => event.stopPropagation()}>
            <div className="flex flex-wrap items-center justify-center gap-1">
              {!isCompleted && !isFrozen && !isCancelled ? (
                <AccessControl
                  code="OFFICE_NOTEPAD_QUICK_COMPLETE_TASK"
                  permissionNumber={56}
                  name="إتمام المهمة بسرعة"
                  {...officeNotepadAccess}
                >
                  <InlineActionButton
                    title="إتمام المهمة"
                    tone="green"
                    onClick={() => setStatusConfirmModal({ isOpen: true, task, newStatus: "completed" })}
                  >
                    <Check size={12} />
                    <span>إنهاء</span>
                  </InlineActionButton>
                </AccessControl>
              ) : null}

              <AccessControl
                code="OFFICE_NOTEPAD_OPEN_COMMENTS"
                permissionNumber={57}
                name="فتح ملاحظات المهمة"
                {...officeNotepadAccess}
              >
                <InlineActionButton
                  title="الملاحظات"
                  tone="blue"
                  className="relative"
                  onClick={() => setSelectedTaskForComments(task)}
                >
                  <MessageSquare size={12} />
                  <span>ملاحظات</span>
                  {task.comments?.length > 0 ? <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full border border-white bg-rose-500" /> : null}
                </InlineActionButton>
              </AccessControl>

              <div className="relative">
                <InlineActionButton
                  title="خيارات إضافية"
                  tone="slate"
                  onClick={() => setActiveMenuId(activeMenuId === task.id ? null : task.id)}
                >
                  <EllipsisVertical size={12} />
                  <span>خيارات</span>
                </InlineActionButton>

                {activeMenuId === task.id ? (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                    <div className="wms-office-notepad-menu">
                      {!isCompleted && !isCancelled && !isFrozen ? (
                        <AccessControl
                          code="OFFICE_NOTEPAD_EDIT_TASK"
                          permissionNumber={58}
                          name="تعديل بيانات المهمة"
                          {...officeNotepadAccess}
                        >
                          <MenuItem
                            icon={Edit2}
                            onClick={() => {
                              setTaskToEdit(task);
                              setIsAddModalOpen(true);
                              setActiveMenuId(null);
                            }}
                          >
                            تعديل البيانات
                          </MenuItem>
                        </AccessControl>
                      ) : null}

                      {isFrozen ? (
                        <AccessControl
                          code="OFFICE_NOTEPAD_RESUME_TASK"
                          permissionNumber={59}
                          name="استئناف المهمة المجمدة"
                          {...officeNotepadAccess}
                        >
                          <MenuItem
                            icon={Play}
                            onClick={() => {
                              setStatusConfirmModal({ isOpen: true, task, newStatus: "active" });
                              setActiveMenuId(null);
                            }}
                          >
                            استئناف المهمة
                          </MenuItem>
                        </AccessControl>
                      ) : !isCompleted && !isCancelled ? (
                        <AccessControl
                          code="OFFICE_NOTEPAD_FREEZE_TASK"
                          permissionNumber={60}
                          name="تجميد المهمة"
                          {...officeNotepadAccess}
                        >
                          <MenuItem
                            icon={Snowflake}
                            tone="cyan"
                            onClick={() => {
                              setStatusConfirmModal({ isOpen: true, task, newStatus: "frozen" });
                              setActiveMenuId(null);
                            }}
                          >
                            تجميد المهمة
                          </MenuItem>
                        </AccessControl>
                      ) : null}

                      {isCancelled ? (
                        <AccessControl
                          code="OFFICE_NOTEPAD_RESTORE_CANCELLED_TASK"
                          permissionNumber={61}
                          name="استعادة مهمة ملغاة"
                          {...officeNotepadAccess}
                        >
                          <MenuItem
                            icon={RotateCcw}
                            onClick={() => {
                              setStatusConfirmModal({ isOpen: true, task, newStatus: "active" });
                              setActiveMenuId(null);
                            }}
                          >
                            استعادة من الإلغاء
                          </MenuItem>
                        </AccessControl>
                      ) : !isCompleted ? (
                        <AccessControl
                          code="OFFICE_NOTEPAD_CANCEL_TASK"
                          permissionNumber={62}
                          name="إلغاء المهمة"
                          {...officeNotepadAccess}
                        >
                          <MenuItem
                            icon={X}
                            tone="red"
                            onClick={() => {
                              setStatusConfirmModal({ isOpen: true, task, newStatus: "cancelled" });
                              setActiveMenuId(null);
                            }}
                          >
                            إلغاء المهمة
                          </MenuItem>
                        </AccessControl>
                      ) : null}

                      {isCompleted ? (
                        <AccessControl
                          code="OFFICE_NOTEPAD_REOPEN_COMPLETED_TASK"
                          permissionNumber={63}
                          name="إعادة فتح مهمة مكتملة"
                          {...officeNotepadAccess}
                        >
                          <MenuItem
                            icon={RotateCcw}
                            onClick={() => {
                              setStatusConfirmModal({ isOpen: true, task, newStatus: "active" });
                              setActiveMenuId(null);
                            }}
                          >
                            إعادة فتح المهمة
                          </MenuItem>
                        </AccessControl>
                      ) : null}

                      <div className="my-1 border-t border-[#e8ddc8]" />

                      <AccessControl
                        code="OFFICE_NOTEPAD_DELETE_TASK"
                        permissionNumber={64}
                        name="حذف سجل المهمة"
                        {...officeNotepadAccess}
                      >
                        <MenuItem
                          icon={Trash2}
                          tone="red"
                          onClick={() => {
                            if (window.confirm("حذف المهمة نهائياً؟")) {
                              deleteMutation.mutate(task.id);
                            }
                            setActiveMenuId(null);
                          }}
                        >
                          حذف السجل
                        </MenuItem>
                      </AccessControl>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        );
      },
    },
  ];

  return (
    <WmsPage className="wms-office-notepad-compact">
      <div className="wms-ds-stack">
        <WmsPageHero
          icon={ClipboardList}
          eyebrow="مركز المهام الداخلية"
          title="مفكرة المكتب"
          subtitle={`${filteredTasks.length} نتيجة من أصل ${tasks.length} مهمة مع فلاتر بحث وحالة وأولوية.`}
          screenCode="OFFICE NOTEPAD"
          actions={
            <AccessControl
              code="OFFICE_NOTEPAD_ADD_TASK"
              permissionNumber={54}
              name="إضافة مهمة جديدة في مفكرة المكتب"
              {...officeNotepadAccess}
            >
              <WmsActionButton icon={Plus} variant="gold" onClick={handleOpenAddModal}>
                مهمة جديدة
              </WmsActionButton>
            </AccessControl>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          <WmsStatCard icon={ChartNoAxesColumn} label="إجمالي المهام" value={stats.total} tone="blue" />
          <WmsStatCard icon={Check} label="المهام النشطة" value={stats.active} tone="teal" />
          <WmsStatCard icon={Check} label="المهام المكتملة" value={stats.completed} tone="green" />
          <WmsStatCard icon={TriangleAlert} label="المهام المتأخرة" value={stats.overdue} tone="rose" />
        </div>

        <WmsSection
          icon={Search}
          title="البحث والتصفية"
          subtitle="تحكم سريع في النتائج المعروضة داخل مفكرة المكتب."
          tone="gold"
        >
          <div className="wms-office-notepad-filters">
            <label className="wms-office-notepad-field wms-office-notepad-field--search">
              <Search className="h-4 w-4" />
              <input
                type="text"
                placeholder="بحث في المهام..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </label>

            <label className="wms-office-notepad-field">
              <span>الأولوية</span>
              <select value={filterPriority} onChange={(event) => setFilterPriority(event.target.value)}>
                <option value="">كل الأولويات</option>
                <option value="high">عالية</option>
                <option value="medium">متوسطة</option>
                <option value="low">عادية</option>
              </select>
            </label>

            <label className="wms-office-notepad-field">
              <span>الحالة</span>
              <select value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)}>
                <option value="">كل الحالات</option>
                <option value="active">نشطة</option>
                <option value="completed">تمت</option>
                <option value="frozen">مجمدة</option>
                <option value="cancelled">ملغاة</option>
              </select>
            </label>
          </div>
        </WmsSection>

        <WmsSection
          icon={ListTodo}
          title="سجل مهام المكتب"
          subtitle="قائمة موحدة للمهام، الموظفين، الملاحظات، المهام الفرعية والإجراءات السريعة."
          tone="blue"
        >
          {isLoading ? (
            <div className="wms-office-notepad-loading">
              <Loader2 className="h-6 w-6 animate-spin text-[#c5983c]" />
              <span>جاري تحميل المهام...</span>
            </div>
          ) : (
            <WmsTable
              className="wms-office-notepad-table-wrap"
              columns={taskColumns}
              data={filteredTasks}
              rowKey="id"
              onRowClick={(task) => setSelectedTaskToView(task)}
              rowClassName={(task) =>
                `wms-office-notepad-row ${
                  task.status === "frozen" || task.status === "cancelled" ? "wms-office-notepad-row--muted" : ""
                }`
              }
              empty={
                <WmsCard className="mx-auto max-w-sm border-dashed" tone="gold">
                  <p className="text-sm font-black text-[#123f59]">لا توجد سجلات مطابقة</p>
                  <p className="text-xs font-bold text-[#64748b]">جرّب تغيير البحث أو الفلاتر الحالية.</p>
                </WmsCard>
              }
            />
          )}
        </WmsSection>
      </div>

      {isAddModalOpen ? (
        <AddTaskModal
          onClose={() => {
            setIsAddModalOpen(false);
            setTaskToEdit(null);
          }}
          currentUser={currentUser}
          taskToEdit={taskToEdit}
        />
      ) : null}

      {selectedTaskForSubtasks ? (
        <SubtasksModal task={selectedTaskForSubtasks} onClose={() => setSelectedTaskForSubtasks(null)} currentUser={currentUser} />
      ) : null}

      {selectedTaskForComments ? (
        <CommentsModal task={selectedTaskForComments} onClose={() => setSelectedTaskForComments(null)} currentUser={currentUser} />
      ) : null}

      {statusConfirmModal.isOpen ? (
        <StatusConfirmModal config={statusConfirmModal} onClose={handleCloseStatusModal} currentUser={currentUser} />
      ) : null}

      {selectedTaskToView ? <TaskDetailsModal task={selectedTaskToView} onClose={() => setSelectedTaskToView(null)} /> : null}
    </WmsPage>
  );
}

function InlineActionButton({ children, onClick, title, tone = "slate", className = "" }) {
  const tones = {
    green: "text-emerald-700 bg-emerald-50 hover:bg-emerald-600 hover:text-white border-emerald-200",
    blue: "text-cyan-700 bg-cyan-50 hover:bg-cyan-600 hover:text-white border-cyan-200",
    slate: "text-[#64748b] bg-[#fbf8f1] hover:bg-[#123f59] hover:text-[#e2bf74] border-[#d8b46a]/30",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[10px] font-black transition-all duration-200 hover:-translate-y-[1px] ${tones[tone] || tones.slate} ${className}`.trim()}
    >
      {children}
    </button>
  );
}

function MenuItem({ icon: Icon, children, onClick, tone = "blue" }) {
  const tones = {
    blue: "text-cyan-700 group-hover:text-cyan-800",
    cyan: "text-cyan-700 group-hover:text-cyan-800",
    red: "text-rose-600 group-hover:text-rose-700",
  };

  return (
    <button type="button" onClick={onClick} className="group flex w-full items-center gap-2 px-3 py-2 text-right transition hover:bg-[#f8efe0]">
      <Icon className={`h-3.5 w-3.5 ${tones[tone] || tones.blue}`} />
      <span className="text-[#123f59]">{children}</span>
    </button>
  );
}
