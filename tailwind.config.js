// tailwind.config.js
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#06b6d4", // cyan-500
        secondary: "#ec4899", // pink-500
        background: "#0f172a", // slate-900
        surface: "#1e293b", // slate-800
        accent: "#10b981", // emerald-500
        warning: "#f59e0b", // amber-500
        danger: "#ef4444", // red-500
      },
    },
  },
  plugins: [],
};
