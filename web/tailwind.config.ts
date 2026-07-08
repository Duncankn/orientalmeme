import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "#0b0c15", // Deep dark blue/black
                surface: "#12131f", // Slightly lighter card bg
                primary: "#00ffc8ff", // Cyan/Teal from design
                secondary: "#7c3aed", // Purple accent
                accent: "#fbbf24", // Gold
                orientalGreen: "#3C7167", // New Green theme color
                text: "#ffffff",
                subtext: "#9ca3af",
                neutral: {
                    primary: "#0b0c15",
                    secondary: "#12131f",
                },
                default: "rgba(255, 255, 255, 0.1)", // For borders
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "gradient-conic":
                    "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
            },
        },
    },
    plugins: [],
};
export default config;
