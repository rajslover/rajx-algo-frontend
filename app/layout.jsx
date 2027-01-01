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
