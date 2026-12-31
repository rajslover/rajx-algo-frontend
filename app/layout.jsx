export const dynamic = "force-dynamic";

export const metadata = {
    title: "RAJX_ALGO Terminal",
    description: "Personal Algorithmic & Manual Trading Terminal",
    manifest: "/manifest.json",
};

export default function RootLayout({ children }) {
    const twUrl = "https://" + "https://tailwindcss.com";
    return (
        <html lang="en">
            <head>
                <script src={twUrl}></script>
            </head>
            <body style={{ backgroundColor: "#090B10", color: "#F8FAFC", margin: 0, padding: 0 }}>
                {children}
            </body>
        </html>
    );
}
