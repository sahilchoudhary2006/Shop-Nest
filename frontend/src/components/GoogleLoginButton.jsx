import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Spinner } from './Loading';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

let gisScriptPromise = null;
let initializedClientId = null;
let activeCredentialHandler = null;

function dispatchGisCredential(response) {
  activeCredentialHandler?.(response);
}

function loadGoogleGisScript() {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.google?.accounts?.id) return Promise.resolve(true);
  if (gisScriptPromise) return gisScriptPromise;

  gisScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.google?.accounts?.id)), {
        once: true,
      });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(window.google?.accounts?.id));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return gisScriptPromise;
}

function GoogleLogo() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export default function GoogleLoginButton({ disabled = false, onSuccess, onError }) {
  const { loginWithGoogle } = useAuth();
  const wrapperRef = useRef(null);
  const gisContainerRef = useRef(null);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  onSuccessRef.current = onSuccess;
  onErrorRef.current = onError;

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
  const isConfigured = Boolean(clientId && !clientId.startsWith('your_'));

  const [gisReady, setGisReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleCredentialCallback = useCallback(
    async (response) => {
      if (!response?.credential) {
        onErrorRef.current?.('Google did not return a valid credential. Please try again.');
        return;
      }

      setLoading(true);
      onErrorRef.current?.('');
      try {
        const authenticatedUser = await loginWithGoogle(response.credential);
        setSuccessMessage('Signed in with Google! Redirecting...');
        setTimeout(() => {
          onSuccessRef.current?.(authenticatedUser);
        }, 350);
      } catch (err) {
        onErrorRef.current?.(getErrorMessage(err, 'Google Sign-In failed. Please try again.'));
      } finally {
        setLoading(false);
      }
    },
    [loginWithGoogle]
  );

  useEffect(() => {
    activeCredentialHandler = handleCredentialCallback;
  }, [handleCredentialCallback]);

  useEffect(() => {
    if (!isConfigured) return;
    let active = true;

    loadGoogleGisScript().then((loaded) => {
      if (!active || !loaded || !window.google?.accounts?.id || !gisContainerRef.current) {
        return;
      }

      if (initializedClientId !== clientId) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: dispatchGisCredential,
          ux_mode: 'popup',
        });
        initializedClientId = clientId;
      }

      const targetWidth = Math.min(400, Math.max(240, wrapperRef.current?.offsetWidth || 360));
      gisContainerRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(gisContainerRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        width: targetWidth,
      });

      setGisReady(true);
    });

    return () => {
      active = false;
    };
  }, [clientId, isConfigured]);

  const handleFallbackClick = () => {
    if (loading || disabled) return;
    if (!isConfigured) {
      onError?.(
        'Google Sign-In is not configured yet. Set VITE_GOOGLE_CLIENT_ID in frontend/.env and GOOGLE_CLIENT_ID in backend/.env.'
      );
      return;
    }
    if (!gisReady) {
      onError?.('Google Sign-In script is still loading or blocked by your browser.');
      return;
    }
    window.google?.accounts?.id?.prompt();
  };

  if (successMessage) {
    return (
      <div className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#1E7E5A]/30 bg-[#1E7E5A]/10 px-4 text-xs font-semibold text-[#1E7E5A]">
        <CheckCircle2 className="h-4 w-4" />
        <span>{successMessage}</span>
      </div>
    );
  }

  const showGisOverlay = isConfigured && !disabled && !loading;

  return (
    <div ref={wrapperRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled || loading}
        aria-hidden={showGisOverlay && gisReady}
        tabIndex={showGisOverlay && gisReady ? -1 : 0}
        onClick={handleFallbackClick}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#E7E4DD] bg-white px-5 text-sm font-medium text-[#141413] shadow-2xs hover:border-[#D5D1C8] hover:bg-[#FAFAF8] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <Spinner size="sm" />
            <span>Signing in with Google...</span>
          </>
        ) : (
          <>
            <GoogleLogo />
            <span>Continue with Google</span>
          </>
        )}
      </button>

      {/* Official GIS rendered button overlay triggers popup natively when configured */}
      {showGisOverlay && (
        <div
          ref={gisContainerRef}
          className={`absolute inset-0 flex items-center justify-center overflow-hidden rounded-xl opacity-[0.001] ${
            gisReady ? 'pointer-events-auto scale-x-125' : 'pointer-events-none'
          }`}
        />
      )}
    </div>
  );
}
