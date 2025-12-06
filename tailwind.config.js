/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./*.{js,ts,jsx,tsx}",
        "./components/**/*.{js,ts,jsx,tsx}",
        "./pages/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                background: "#0D0D0D",
                primary: "#6366f1",
                secondary: "#ec4899",
                accent: "#1f2937",
                "primary-foreground": "#ffffff",
                "secondary-foreground": "#ffffff",
                "accent-foreground": "#ffffff"
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
        }
    },
    plugins: [],
}
