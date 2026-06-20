import React from "react";

export const Table = React.forwardRef(({ className = "", ...props }, ref) => (
  <div className="relative w-full overflow-auto rounded-[16px] border border-[#e8ddc8] bg-white">
    <table ref={ref} className={`w-full caption-bottom text-[10.5px] ${className}`} {...props} />
  </div>
));
Table.displayName = "Table";

export const TableHeader = React.forwardRef(({ className = "", ...props }, ref) => (
  <thead ref={ref} className={`force-dark-header bg-[#123f59] text-white [&_tr]:border-b ${className}`} {...props} />
));
TableHeader.displayName = "TableHeader";

export const TableBody = React.forwardRef(({ className = "", ...props }, ref) => (
  <tbody ref={ref} className={`[&_tr:last-child]:border-0 ${className}`} {...props} />
));
TableBody.displayName = "TableBody";

export const TableRow = React.forwardRef(({ className = "", ...props }, ref) => (
  <tr ref={ref} className={`border-b border-[#e8ddc8]/70 transition-colors hover:bg-[#eef7f6] data-[state=selected]:bg-[#eef7f6] ${className}`} {...props} />
));
TableRow.displayName = "TableRow";

export const TableHead = React.forwardRef(({ className = "", ...props }, ref) => (
  <th ref={ref} className={`force-dark-header h-9 bg-[#123f59] px-2.5 py-2 text-right align-middle text-[10.5px] font-black leading-tight text-white [&:has([role=checkbox])]:pr-0 ${className}`} {...props} />
));
TableHead.displayName = "TableHead";

export const TableCell = React.forwardRef(({ className = "", ...props }, ref) => (
  <td ref={ref} className={`px-2.5 py-2 align-middle text-[10px] font-bold leading-tight text-[#123f59] [&:has([role=checkbox])]:pr-0 ${className}`} {...props} />
));
TableCell.displayName = "TableCell";
