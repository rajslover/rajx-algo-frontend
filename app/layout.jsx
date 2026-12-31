
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "RAJX_ALGO Terminal",
    description: "Personal Algorithmic & Manual Trading Terminal",
    manifest: "/manifest.json",
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
