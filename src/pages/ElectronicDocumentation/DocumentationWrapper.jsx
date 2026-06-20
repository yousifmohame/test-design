import React, { useState } from "react";
import DocumentationDashboard from "./DocumentationDashboard";
import NewDocumentationModal from "./tabs/NewDocumentationModal";

export default function DocumentationWrapper() {
  const [isNewDocOpen, setIsNewDocOpen] = useState(false);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-transparent" dir="rtl">
      <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar-slim">
        <DocumentationDashboard onNewDocument={() => setIsNewDocOpen(true)} />
      </div>

      <NewDocumentationModal
        isOpen={isNewDocOpen}
        onClose={() => setIsNewDocOpen(false)}
        onSuccess={() => console.log("تم الاعتماد، يمكنك تحديث الجداول هنا")}
      />
    </div>
  );
}
