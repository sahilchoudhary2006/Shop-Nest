import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PREV_ROUTE_KEY = 'shopnest_prev_route';
const CURRENT_ROUTE_KEY = 'shopnest_curr_route';

export function recordInternalRoute(fullPath) {
  try {
    const current = sessionStorage.getItem(CURRENT_ROUTE_KEY);
    if (current && current !== fullPath) {
      sessionStorage.setItem(PREV_ROUTE_KEY, current);
    }
    sessionStorage.setItem(CURRENT_ROUTE_KEY, fullPath);
  } catch {
    // Ignore sessionStorage restrictions cleanly
  }
}

export function getPreviousInternalRoute() {
  try {
    return sessionStorage.getItem(PREV_ROUTE_KEY) || null;
  } catch {
    return null;
  }
}

export function hasSafeInternalHistory() {
  return typeof window !== 'undefined' && Number(window.history.state?.idx) > 0;
}

export default function BackButton({
  label = 'Go Back',
  fallback = '/',
  fallbackState = undefined,
  onClick,
  preferFallback = false,
  avoidPreviousPaths = [],
  className = '',
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onClick) {
      onClick();
      return;
    }

    const prevRoute = getPreviousInternalRoute();
    const isBlockedPrev =
      prevRoute && avoidPreviousPaths.some((prefix) => prevRoute.startsWith(prefix));

    if (!preferFallback && !isBlockedPrev && hasSafeInternalHistory()) {
      navigate(-1);
      return;
    }

    navigate(fallback, fallbackState !== undefined ? { state: fallbackState } : undefined);
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`group inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 -ml-2 text-xs font-medium tracking-wide text-[#5C5A55] transition-colors hover:bg-[#F2EFE9]/70 hover:text-[#141413] sm:text-sm ${className}`}
    >
      <ArrowLeft className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5" />
      <span>{label}</span>
    </button>
  );
}
