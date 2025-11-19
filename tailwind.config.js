/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            colors: {
                // We can rely on default Tailwind colors for amber, rose, neutral,
                // but we can alias them if we wanted strict semantic names.
                // For now, the spec uses direct tailwind classes like 'amber-200'.
            }
        },
    },
    plugins: [],
}
