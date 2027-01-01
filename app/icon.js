import React from "react";
import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
    return new ImageResponse(
        React.createElement(
            "div",
            {
                style: {
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#10B981",
                    borderRadius: "110px",
                    color: "#052E16",
                    fontSize: "300px",
                    fontWeight: 900,
                },
            },
            "R"
        ),
        { ...size }
    );
}
