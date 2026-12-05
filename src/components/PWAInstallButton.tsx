import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
  fallbackAction?: () => void;
  fallbackLabel?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  fallbackAction,
  fallbackLabel = 'Quick Quiz',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'header' && fallbackAction) {
      return (
        <button
          type="button"
          onClick={fallbackAction}
          className="px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 cursor-pointer"
        >
          {fallbackLabel}
        </button>
      );
    }
    if (variant === 'card') {
      return (
        <span className="text-sm font-medium text-emerald-700">
          Installed on this device — works offline
        </span>
      );
    }
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 cursor-pointer"
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        Install App
      </button>
    );
  }

  if (isIOS || variant === 'card') {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          {isIOS ? 'Install on iOS' : 'How to Install App'}
        </button>

        {showGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-guide-title"
          >
            <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <h3 id="pwa-install-guide-title" className="text-lg font-bold text-slate-900">
                  {isIOS ? 'Install LinuxLab on iPhone / iPad' : 'Install LinuxLab as a Desktop or Mobile App'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="p-1 text-slate-500 hover:text-slate-900 rounded-md cursor-pointer"
                  aria-label="Close install instructions"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {isIOS ? (
                <ol className="mt-4 space-y-2.5 text-sm text-slate-700 list-decimal list-inside">
                  <li>
                    Tap the <strong className="inline-flex items-center gap-1 font-semibold text-slate-900"><Share className="w-3.5 h-3.5 inline" /> Share</strong> button in your Safari toolbar.
                  </li>
                  <li>
                    Scroll down and tap <strong className="font-semibold text-slate-900">Add to Home Screen</strong>.
                  </li>
                  <li>
                    Tap <strong className="font-semibold text-slate-900">Add</strong> to study offline anytime.
                  </li>
                </ol>
              ) : (
                <ol className="mt-4 space-y-2.5 text-sm text-slate-700 list-decimal list-inside">
                  <li>
                    Open this page in Chrome, Edge, or Brave on desktop or Android.
                  </li>
                  <li>
                    Click the <strong className="font-semibold text-slate-900">Install</strong> icon in the browser address bar (or open the browser menu and select <strong className="font-semibold text-slate-900">Install app</strong>).
                  </li>
                  <li>
                    Launch LinuxLab directly from your home screen or desktop dock — even without internet.
                  </li>
                </ol>
              )}
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-6 w-full px-4 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (variant === 'header' && fallbackAction) {
    return (
      <button
        type="button"
        onClick={fallbackAction}
        className="px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 cursor-pointer"
      >
        {fallbackLabel}
      </button>
    );
  }

  return null;
};
