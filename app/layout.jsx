import React from "react";
export const dynamic = "force-dynamic";

export const metadata = {
    title: "RAJX_ALGO Terminal",
    description: "Personal Algorithmic & Manual Trading Terminal",
    manifest: "/manifest.json",
    themeColor: "#10B981",
    appleWebApp: {
        capable: true,
        statusBarStyle: "black-translucent",
        title: "RAJX_ALGO",
    },
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body style={{ backgroundColor: "#0A0D12", color: "#F8FAFC", margin: 0, padding: 0 }}>
                {children}
            </body>
        </html>
    );
}

export const dynamic = "force-dynamic";

export const metadata = {
    title: "RAJX_ALGO Terminal",
    description: "Personal Algorithmic & Manual Trading Terminal",
    manifest: "/manifest.json",
};

const UPSTOX_CSS = `
* { box-sizing: border-box; }
body { background: #090B10; color: #F8FAFC; margin: 0; font-family: -apple-system, BlinkMacSystemFont, sans-serif; }
.min-h-screen { min-height: 100vh; }
.max-w-md { max-width: 440px; width: 100%; }
.mx-auto { margin-left: auto; margin-right: auto; }
.flex { display: flex; }
.flex-col { flex-direction: column; }
.flex-1 { flex: 1; }
.justify-between { justify-content: space-between; }
.justify-center { justify-content: center; }
.items-center { align-items: center; }
.items-end { align-items: flex-end; }
.grid { display: grid; }
.grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
.grid-cols-3 { grid-template-columns: repeat(3, 1fr); }
.grid-cols-5 { grid-template-columns: repeat(5, 1fr); }
.gap-2 { gap: 8px; }
.space-y-1 > * + * { margin-top: 4px; }
.space-y-2 > * + * { margin-top: 8px; }
.space-y-3 > * + * { margin-top: 12px; }
.space-y-4 > * + * { margin-top: 16px; }
.p-1 { padding: 4px; }
.p-2 { padding: 8px; }
.p-3 { padding: 12px; }
.p-4 { padding: 16px; }
.p-6 { padding: 24px; }
.px-2 { padding-left: 8px; padding-right: 8px; }
.px-3 { padding-left: 12px; padding-right: 12px; }
.px-4 { padding-left: 16px; padding-right: 16px; }
.py-2 { padding-top: 8px; padding-bottom: 8px; }
.py-10 { padding-top: 40px; padding-bottom: 40px; }
.pb-24 { padding-bottom: 96px; }
.mb-2 { margin-bottom: 8px; }
.w-7 { width: 28px; }
.h-7 { height: 28px; }
.w-full { width: 100%; }
.max-h-52 { max-height: 208px; }
.overflow-y-auto { overflow-y: auto; }
.overflow-hidden { overflow: hidden; }
.rounded-lg { border-radius: 8px; }
.rounded-xl { border-radius: 12px; }
.rounded-t-2xl { border-top-left-radius: 18px; border-top-right-radius: 18px; }
.rounded-full { border-radius: 9999px; }
.border { border: 1px solid #1E293B; }
.border-t { border-top: 1px solid #1E293B; }
.border-b { border-bottom: 1px solid #1E293B; }
.bg-slate-900 { background-color: #0F172A; }
.bg-slate-800 { background-color: #1E293B; }
.bg-rose-600 { background-color: #E11D48; }
.text-white { color: #FFFFFF; }
.text-slate-400 { color: #94A3B8; }
.text-emerald-400 { color: #34D399; }
.text-rose-400 { color: #FB7185; }
.text-violet-400 { color: #A78BFA; }
.text-xs { font-size: 12px; }
.text-sm { font-size: 14px; }
.text-base { font-size: 16px; }
.text-2xl { font-size: 24px; }
.font-semibold { font-weight: 600; }
.font-bold { font-weight: 700; }
.font-extrabold { font-weight: 800; }
.font-mono { font-family: monospace; }
.text-center { text-align: center; }
.text-right { text-align: right; }
.text-left { text-align: left; }
.sticky { position: sticky; }
.fixed { position: fixed; }
.inset-0 { top: 0; right: 0; bottom: 0; left: 0; }
.top-0 { top: 0; }
.top-20 { top: 80px; }
.bottom-0 { bottom: 0; }
.z-20 { z-index: 20; }
.z-30 { z-index: 30; }
.z-40 { z-index: 40; }
.z-50 { z-index: 50; }
button, select, input { color: inherit; font-family: inherit; outline: none; }
button { border: none; cursor: pointer; background: transparent; }
`;

export default function RootLayout({ children }) {
    return React.createElement(
        "html",
        { lang: "en" },
        React.createElement(
            "head",
            null,
            React.createElement("style", { dangerouslySetInnerHTML: { __html: UPSTOX_CSS } })
        ),
        React.createElement("body", null, children)
    );
}
