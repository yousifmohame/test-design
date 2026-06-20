import React, { useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Clock,
  Database,
  Download,
  Eye,
  EyeOff,
  FileText,
  Hash,
  Loader2,
  Lock,
  QrCode,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  User,
} from "lucide-react";
import api from "../../../api/axios";
import { toast } from "sonner";
import { useAuth } from "../../../context/AuthContext";
import FileViewerModal from "../../FilesExplorer/modals/FileViewerModal";
import AccessControl from "../../../components/AccessControl";
import { WmsActionButton, WmsBadge, WmsCard, WmsModal } from "../../../components/design";

export const getFullUrl = (url) => {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  let fixedUrl = url;
  if (url.startsWith("/uploads/")) fixedUrl = `/api${url}`;
  const baseUrl = "https://details-worksystem1.com";
  return `${baseUrl}${fixedUrl}`;
};

const maskSensitiveData = (text) => {
  if (!text || text.length < 3) return text;
  return text
    .split(" ")
    .map((word) => (word.length <= 2 ? word : word[0] + "*".repeat(word.length - 2) + word[word.length - 1]))
    .join(" ");
};

const verifyPermission = {
  code: "ELECTRONICDOCUMENTATION_SCREENS_VERIFICATIONMODAL_ACTION",
  moduleName: "شاشة VerificationModal",
  tabName: "شاشة VerificationModal",
  type: "action",
  rangeStart: 541,
  rangeEnd: 543,
};

function SecurityMessage({ status, message, serialNumber }) {
  const config = {
    error: { icon: ShieldAlert, title: "فشل التحقق", tone: "rose" },
    revoked: { icon: AlertTriangle, title: "وثيقة مُلغاة وغير سارية", tone: "rose" },
    expired: { icon: Clock, title: "وثيقة منتهية الصلاحية", tone: "gold" },
    pending: { icon: Loader2, title: "قيد المراجعة والموافقة", tone: "blue", spin: true },
    limit_exceeded: { icon: EyeOff, title: "وصول مقيد أمنياً", tone: "light" },
    unauthorized: { icon: Lock, title: "وصول مقيد أمنياً", tone: "light" },
  }[status];

  if (!config) return null;
  const Icon = config.icon;

  return (
    <div className={`wms-electronic-message wms-electronic-message--${config.tone}`}>
      <Icon className={`h-8 w-8 ${config.spin ? "animate-spin" : ""}`} />
      <h4>{config.title}</h4>
      <p>{message}</p>
      {serialNumber ? <code>{serialNumber}</code> : null}
    </div>
  );
}

export default function VerificationModal({ isOpen, onClose }) {
  const { user } = useAuth();
  const [token, setToken] = useState("");
  const [status, setStatus] = useState("idle");
  const [docData, setDocData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [viewingFile, setViewingFile] = useState(null);

  const clearResultOnly = () => {
    setStatus("idle");
    setDocData(null);
    setViewingFile(null);
    setOtpCode("");
    setErrorMessage("");
  };

  const handleVerify = async () => {
    if (token.length < 8) {
      toast.error("يرجى إدخال الرمز المكون من 8 أرقام كاملة");
      return;
    }

    setStatus("loading");
    setDocData(null);
    setViewingFile(null);
    setOtpCode("");

    try {
      const res = await api.get(`/documentation/verify/${token}`);
      if (res.data.data.status === "OTP_REQUIRED" || res.data.data.requireOTP) {
        setDocData(res.data.data);
        setStatus("otp_required");
        toast.info("هذا المستند مؤمن، يرجى كتابة رمز التحقق (OTP)");
      } else {
        setDocData(res.data.data);
        setStatus("success");
        toast.success("تم التحقق من الوثيقة بنجاح ✅");
      }
    } catch (error) {
      const msg = error.response?.data?.message || "";
      const errorData = error.response?.data?.data || null;
      setDocData(errorData);
      setErrorMessage(msg || "رمز التحقق غير صحيح أو المستند غير موجود");

      if (error.response?.status === 403) {
        if (msg.includes("إبطال")) setStatus("revoked");
        else if (msg.includes("منتهية")) setStatus("expired");
        else if (msg.includes("قيد المراجعة")) setStatus("pending");
        else if (msg.includes("الحد الأقصى") || msg.includes("تجاوز")) setStatus("limit_exceeded");
        else if (msg.includes("غير مصرح")) setStatus("unauthorized");
        else setStatus("error");
      } else {
        setStatus("error");
      }
    }
  };

  const handleVerifyOTP = async () => {
    if (otpCode.length < 4) return;
    setIsVerifyingOtp(true);
    try {
      const res = await api.post("/documentation/verify-otp", { token, otpCode });
      setDocData(res.data.data);
      setStatus("success");
      toast.success("تم تأمين الجلسة وفتح المستند بنجاح 🔓");
    } catch (error) {
      toast.error(error.response?.data?.message || "رمز التحقق غير صحيح");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && token.length >= 8) handleVerify();
  };

  const handleViewFile = () => {
    if (!docData?.fileUrl) return;
    const extension = docData.fileUrl.split(".").pop().toLowerCase();
    setViewingFile({
      url: getFullUrl(docData.fileUrl),
      name: docData.name || "مستند موثق",
      extension,
      size: 0,
    });
  };

  const handleTokenChange = (event) => {
    setToken(event.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase());
    if (status !== "idle") clearResultOnly();
  };

  return (
    <>
      <WmsModal
        open={isOpen}
        onClose={onClose}
        title="أداة الفحص والتحقق الأمني"
        subtitle={`الموظف الحالي: ${user?.name || "مدير النظام"}`}
        icon={SearchCheck}
        className="wms-electronic-modal wms-electronic-modal--verify"
      >
        <div className="wms-electronic-verify-layout">
          <section className="wms-electronic-verify-panel">
            <div className="wms-electronic-qr-box">
              <QrCode className="h-9 w-9" />
            </div>
            <h3>أدخل رمز الوثيقة</h3>
            <p>قم بكتابة الرمز الأمني المكون من 8 أرقام للتحقق من سلامة وصلاحية المستند.</p>

            <input
              type="text"
              maxLength={8}
              value={token}
              onChange={handleTokenChange}
              onKeyDown={handleKeyDown}
              placeholder="00000000"
              className="wms-electronic-token-input"
            />

            {status !== "otp_required" ? (
              <AccessControl {...verifyPermission} permissionNumber={541} name="عنصر إجراء رقم 541">
                <WmsActionButton
                  icon={status === "loading" ? Loader2 : ShieldCheck}
                  variant="primary"
                  loading={status === "loading"}
                  disabled={token.length < 8 || status === "loading"}
                  onClick={handleVerify}
                  className="w-full justify-center"
                >
                  فحص المستند
                </WmsActionButton>
              </AccessControl>
            ) : null}

            {status === "otp_required" ? (
              <div className="wms-electronic-otp-box">
                <WmsBadge tone="rose">
                  <Smartphone className="h-3 w-3" /> مستند محمي بـ OTP
                </WmsBadge>
                <p>
                  تم إرسال كود فك القفل لجوال العميل: <span>{docData?.clientPhone || "المسجل"}</span>
                </p>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="أدخل الرمز"
                  value={otpCode}
                  onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, ""))}
                  className="wms-electronic-otp-input"
                />
                <AccessControl {...verifyPermission} permissionNumber={542} name="عنصر إجراء رقم 542">
                  <WmsActionButton
                    icon={isVerifyingOtp ? Loader2 : Lock}
                    variant="danger"
                    loading={isVerifyingOtp}
                    disabled={otpCode.length < 4 || isVerifyingOtp}
                    onClick={handleVerifyOTP}
                    className="w-full justify-center"
                  >
                    تأكيد فك قفل الوثيقة
                  </WmsActionButton>
                </AccessControl>
              </div>
            ) : null}

            <SecurityMessage status={status} message={errorMessage} serialNumber={docData?.serialNumber} />
          </section>

          {status === "success" && docData ? (
            <section className="wms-electronic-result-panel">
              <div className="wms-electronic-success-banner">
                <ShieldCheck className="h-8 w-8" />
                <div>
                  <h2>وثيقة معتمدة وآمنة</h2>
                  <p>سجل مطابق للبيانات الموثقة بنجاح</p>
                </div>
              </div>

              <div className="wms-electronic-info-grid">
                <WmsCard title="اسم المستند" subtitle={docData.name} icon={FileText} tone="blue" />
                <WmsCard title="الجهة / الطرف المعني" subtitle={docData.partyB || "غير محدد"} icon={User} tone="teal" />

                {docData.customMetadata?.map((meta, index) => {
                  const isNameField = meta.key.includes("مالك") || meta.key.includes("عميل") || meta.key.includes("موظف");
                  const displayValue = isNameField ? maskSensitiveData(meta.value) : meta.value;
                  return <WmsCard key={`${meta.key}-${index}`} title={meta.key} subtitle={displayValue} icon={Database} tone="purple" />;
                })}

                <WmsCard title="السيريال الأمني" subtitle={docData.serialNumber} icon={Hash} tone="gold" />
                <WmsCard
                  title="تاريخ التوثيق"
                  subtitle={new Date(docData.timestamp || docData.createdAt).toLocaleString("ar-SA")}
                  icon={Calendar}
                  tone="teal"
                />
              </div>

              <div className="wms-electronic-hash-box">
                <div>
                  <ShieldCheck className="h-4 w-4" /> البصمة الأمنية الرقمية SHA-256
                </div>
                <code>{docData.hash}</code>
              </div>

              {docData.fileUrl ? (
                <div className="wms-electronic-file-actions">
                  <AccessControl {...verifyPermission} permissionNumber={543} name="معاينة وقراءة المستند">
                    <WmsActionButton icon={Eye} variant="primary" onClick={handleViewFile} className="flex-1 justify-center">
                      معاينة وقراءة المستند
                    </WmsActionButton>
                  </AccessControl>
                  <a href={getFullUrl(docData.fileUrl)} target="_blank" rel="noreferrer" download className="wms-electronic-download-link">
                    <Download className="h-4 w-4" /> تنزيل النسخة الأصلية
                  </a>
                </div>
              ) : null}
            </section>
          ) : null}
        </div>
      </WmsModal>

      {viewingFile && <FileViewerModal file={viewingFile} onClose={() => setViewingFile(null)} />}
    </>
  );
}
