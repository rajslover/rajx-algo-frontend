import React from "react";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "RAJX_ALGO Terminal",
    description: "Personal Algorithmic & Manual Trading Terminal",
    manifest: "/manifest.json",
};

export default function RootLayout({ children }) {
    return React.createElement(
        "html",
        { lang: "en" },
        React.createElement(
            "body",
            { style: { backgroundColor: "#0A0D12", color: "#F8FAFC", margin: 0, padding: 0 } },
            children
        )
    );
}
