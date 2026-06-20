import React, { useEffect, useState } from 'react';
import {
  LogIn,
  Eye,
  EyeOff,
  UserRound,
  Lock,
  CalendarDays,
  Clock3,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import loginBgUrl from '../assets/login-bg.webp';
import logoDetailsUrl from '../assets/logo-details.png';

const ASSETS = `${import.meta.env.BASE_URL || '/'}login-assets/`;

const getPart = (parts, type) => {
  return parts.find((part) => part.type === type)?.value || '';
};

const getNumericDate = (date, locale, timeZone = 'Asia/Riyadh') => {
  const parts = new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone,
  }).formatToParts(date);

  return `${getPart(parts, 'day')}/${getPart(parts, 'month')}/${getPart(parts, 'year')}`;
};

const getLongDate = (date, locale, timeZone = 'Asia/Riyadh') => {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone,
  }).format(date);
};

const getClock = (date, timeZone) => {
  const parts = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone,
  }).formatToParts(date);

  const dayPeriod = getPart(parts, 'dayPeriod');

  return {
    time: `${getPart(parts, 'hour')}:${getPart(parts, 'minute')}`,
    period: dayPeriod === 'AM' ? 'ص' : 'م',
  };
};

const InfoCard = ({ icon: Icon, label, value, subValue }) => {
  return (
    <div className="login-info-card flex h-[58px] min-w-0 items-center gap-2 rounded-2xl border border-white/45 bg-white/45 px-3 text-[#17475f] shadow-[0_8px_20px_rgba(20,53,74,0.08)] backdrop-blur-[5px]">
      <div className="login-info-icon grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/35 bg-white/25 text-[#c5983c] backdrop-blur-sm">
        <Icon size={20} strokeWidth={1.9} />
      </div>

      <div className="min-w-0 flex-1 text-right">
        <p className="truncate text-[9px] font-bold leading-4 text-[#123f59]">
          {label}
        </p>

        <p className="truncate text-[14px] font-extrabold leading-5 text-[#b88326]">
          {value}
        </p>

        {subValue && (
          <p className="truncate text-[9px] leading-4 text-[#315463]">
            {subValue}
          </p>
        )}
      </div>
    </div>
  );
};

const FloatingTriangles = () => {
  const triangles = [
    {
      className: 'login-triangle login-triangle-one',
      style: {
        right: '4vw',
        top: '8vh',
        width: '88px',
        height: '78px',
        '--delay': '0s',
        '--start-rotate': '10deg',
        background: 'rgba(14, 116, 144, 0.42)',
      },
    },
    {
      className: 'login-triangle login-triangle-two',
      style: {
        right: '13vw',
        top: '14vh',
        width: '52px',
        height: '46px',
        '--delay': '1.2s',
        '--start-rotate': '-14deg',
        background: 'rgba(197, 152, 60, 0.46)',
      },
    },
    {
      className: 'login-triangle login-triangle-three',
      style: {
        right: '7vw',
        top: '27vh',
        width: '72px',
        height: '64px',
        '--delay': '2.1s',
        '--start-rotate': '22deg',
        background: 'rgba(18, 63, 89, 0.34)',
      },
    },
    {
      className: 'login-triangle login-triangle-four',
      style: {
        right: '20vw',
        top: '31vh',
        width: '42px',
        height: '38px',
        '--delay': '3s',
        '--start-rotate': '8deg',
        background: 'rgba(14, 116, 144, 0.38)',
      },
    },
    {
      className: 'login-triangle login-triangle-five',
      style: {
        right: '11vw',
        top: '43vh',
        width: '60px',
        height: '54px',
        '--delay': '4s',
        '--start-rotate': '-20deg',
        background: 'rgba(197, 152, 60, 0.42)',
      },
    },
  ];

  return (
    <>
      <style>
        {`
          @keyframes loginTriangleFloat {
            0% {
              transform: translate3d(0, 0, 0) rotate(var(--start-rotate)) scale(1);
              opacity: 0.34;
            }
            35% {
              transform: translate3d(-18px, 14px, 0) rotate(calc(var(--start-rotate) + 12deg)) scale(1.06);
              opacity: 0.62;
            }
            70% {
              transform: translate3d(12px, -16px, 0) rotate(calc(var(--start-rotate) - 8deg)) scale(0.96);
              opacity: 0.48;
            }
            100% {
              transform: translate3d(0, 0, 0) rotate(var(--start-rotate)) scale(1);
              opacity: 0.34;
            }
          }

          .login-triangles-layer {
            position: absolute;
            inset: 0;
            z-index: 4;
            pointer-events: none;
            overflow: hidden;
          }

          .login-triangle {
            position: absolute;
            display: block;
            clip-path: polygon(50% 0%, 100% 100%, 0% 100%);
            filter: drop-shadow(0 10px 20px rgba(18, 63, 89, 0.10));
            mix-blend-mode: multiply;
            animation: loginTriangleFloat 6.5s ease-in-out infinite;
            animation-delay: var(--delay);
            will-change: transform, opacity;
          }

          .login-triangle-two,
          .login-triangle-four {
            animation-duration: 7.8s;
          }

          .login-triangle-three,
          .login-triangle-five {
            animation-duration: 8.6s;
          }

          @media (prefers-reduced-motion: reduce) {
            .login-triangle {
              animation: none;
              opacity: 0.42;
            }
          }

          /* 💡 حركة الاهتزاز عند ظهور خطأ */
          @keyframes errorShake {
            0%, 100% { transform: translateX(0); }
            20%, 60% { transform: translateX(-6px); }
            40%, 80% { transform: translateX(6px); }
          }

          .animate-error-shake {
            animation: errorShake 0.4s ease-in-out forwards;
          }
        `}
      </style>

      <div
        className="login-triangles-layer"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 6,
          pointerEvents: 'none',
          overflow: 'hidden',
          width: '100%',
          height: '100%',
        }}
      >
        {triangles.map((triangle, index) => (
          <span
            key={index}
            className={triangle.className}
            style={{
              ...triangle.style,
              position: 'absolute',
              display: 'block',
              visibility: 'visible',
              opacity: 0.52,
              zIndex: 6,
            }}
          />
        ))}
      </div>
    </>
  );
};

const Login = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [errorKey, setErrorKey] = useState(0);
  const [now, setNow] = useState(new Date());

  const { login } = useAuth();

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const gregorianNumeric = getNumericDate(now, 'en-GB', 'Asia/Riyadh');
  const gregorianLong = getLongDate(now, 'ar-EG', 'Asia/Riyadh');

  const hijriNumeric = `${getNumericDate(
    now,
    'en-SA-u-ca-islamic-umalqura',
    'Asia/Riyadh'
  )} هـ`;

  const hijriLong = getLongDate(
    now,
    'ar-SA-u-ca-islamic-umalqura',
    'Asia/Riyadh'
  );

  const egyptClock = getClock(now, 'Africa/Cairo');
  const riyadhClock = getClock(now, 'Asia/Riyadh');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await login(identifier, password);

      if (!result?.success && result?.message) {
        setError(result.message);
      }
    } catch (err) {
      setError(err?.message || 'حدث خطأ أثناء تسجيل الدخول');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="login-screen-shell fixed inset-0 h-screen w-screen overflow-hidden bg-[#eadcc5]"
      style={{
        backgroundImage: `url(${loginBgUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Background image from public/login-assets/login-bg.webp */}
      <img
        src={loginBgUrl}
        alt=""
        className="login-bg-image absolute inset-0 z-0 h-full w-full object-cover"
        loading="eager"
      />

      {/* Subtle light veil only for readability, without recoloring the whole screen */}
      <div className="absolute inset-0 z-[1] bg-white/[0.03]" />

      {/* Animated triangles on the right side */}
      <FloatingTriangles />

      {/* Center content */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-4">
        <div className="w-full max-w-[850px] -translate-y-[1vh]">
          {/* Logo */}
          <div className="mb-3 flex justify-center">
            <img
              src={logoDetailsUrl}
              alt="Details Consulting Engineers"
              className="h-auto max-h-[84px] w-auto max-w-[340px] object-contain drop-shadow-[0_3px_10px_rgba(0,0,0,0.12)]"
            />
          </div>

          {/* Title */}
          <div className="mb-4 text-center">
            <h1 className="text-[24px] font-extrabold leading-tight text-[#123f59] drop-shadow-[0_2px_4px_rgba(255,255,255,0.45)] sm:text-[28px]">
              نظام ديتيلز لإدارة العمل
            </h1>

            <div className="mt-2 flex items-center justify-center gap-4">
              <span className="h-px w-14 bg-[#c5983c]/90" />

              <p className="text-[14px] font-semibold tracking-wide text-[#43565a] sm:text-[16px]">
                Details WMS
              </p>

              <span className="h-px w-14 bg-[#c5983c]/90" />
            </div>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="mx-auto w-full max-w-[440px]"
          >
            {error && (
              <div 
                key={errorKey} // Force re-render for animation
                className="animate-error-shake mb-5 flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 shadow-[0_4px_12px_rgba(225,29,72,0.1)] backdrop-blur-md"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-rose-600 shadow-inner">
                  <AlertCircle size={18} strokeWidth={2.5} />
                </div>
                <div className="flex-1 text-right">
                  <p className="text-[13px] font-bold leading-snug text-rose-700 drop-shadow-sm">
                    {error}
                  </p>
                </div>
              </div>
            )}

            {/* Identifier */}
            <div className="mb-4">
              <div className="relative border-b border-[#123f59]/75 pb-1.5">
                <UserRound
                  size={22}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-[#123f59]"
                />

                <input
                  type="text"
                  required
                  dir="ltr"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full bg-transparent pr-10 pl-3 text-center font-mono text-[15px] text-[#123f59] outline-none placeholder:text-[#53676d]"
                  placeholder="EMP-1001 أو 05XXXXXXXX"
                />
              </div>

              <p className="mt-1 text-center text-[11px] font-semibold text-[#425b60]">
                بيانات الدخول الرقم الوظيفي، الجوال، الإيميل
              </p>
            </div>

            {/* Password */}
            <div className="mb-4">
              <div className="relative border-b border-[#123f59]/75 pb-1.5">
                <Lock
                  size={21}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-[#123f59]"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent px-10 text-center font-mono text-[16px] text-[#123f59] outline-none placeholder:text-[#53676d]"
                  placeholder="كلمة المرور"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-0 top-1/2 -translate-y-1/2 text-[#123f59] transition hover:text-[#c5983c]"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={21} /> : <Eye size={21} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="login-submit-button mt-4 flex w-full items-center justify-center gap-3 rounded-2xl border border-[#123f59] bg-[#123f59] px-5 py-3 text-[17px] font-bold text-white shadow-[0_14px_30px_rgba(18,63,89,0.24)] transition hover:bg-[#0f3449] focus:outline-none focus:ring-2 focus:ring-[#d8b46a]/45 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <>
                  <LogIn size={20} className="text-[#e2bf74]" />
                  <span>تسجيل الدخول</span>
                </>
              )}
            </button>

            {/* Helper text */}
            <p className="mt-2.5 text-center text-[11px] font-semibold text-[#425b60]">
              يدعم الدخول بالرقم الوظيفي أو رقم الجوال أو البريد الإلكتروني
            </p>
          </form>

          {/* Date / Time */}
          <div className="mx-auto mt-4 grid w-full max-w-[850px] grid-cols-2 gap-3 lg:grid-cols-4">
            <InfoCard
              icon={CalendarDays}
              label="التاريخ الميلادي"
              value={gregorianNumeric}
              subValue={gregorianLong}
            />

            <InfoCard
              icon={CalendarDays}
              label="التاريخ الهجري"
              value={hijriNumeric}
              subValue={hijriLong}
            />

            <InfoCard
              icon={Clock3}
              label="توقيت مصر"
              value={`${egyptClock.time} ${egyptClock.period}`}
            />

            <InfoCard
              icon={Clock3}
              label="توقيت الرياض"
              value={`${riyadhClock.time} ${riyadhClock.period}`}
            />
          </div>
        </div>

        {/* Footer */}
        <p className="absolute bottom-3 left-1/2 w-full -translate-x-1/2 text-center text-[12px] font-medium text-[#3d555f]">
          الإصدار 2.0.0 - جميع الحقوق محفوظة © 2024
        </p>
      </div>
    </div>
  );
};

export default Login;