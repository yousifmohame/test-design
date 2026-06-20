import React from "react";

export default function WmsTable({
  columns = [],
  data = [],
  empty,
  rowKey = "id",
  className = "",
  rowClassName,
  onRowClick,
  onRowDoubleClick,
  onRowContextMenu,
}) {
  return (
    <div className={`wms-ds-table-wrap ${className}`.trim()}>
      <table className="wms-ds-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key || column.header}>{column.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((row, index) => (
              <tr
                key={typeof rowKey === "function" ? rowKey(row, index) : row[rowKey] || index}
                className={typeof rowClassName === "function" ? rowClassName(row, index) : rowClassName || undefined}
                onClick={onRowClick ? (event) => onRowClick(row, index, event) : undefined}
                onDoubleClick={onRowDoubleClick ? (event) => onRowDoubleClick(row, index, event) : undefined}
                onContextMenu={onRowContextMenu ? (event) => onRowContextMenu(row, index, event) : undefined}
              >
                {columns.map((column) => (
                  <td key={column.key || column.header}>
                    {typeof column.render === "function" ? column.render(row, index) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length || 1} className="wms-ds-table__empty">
                {empty || "لا توجد بيانات"}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
