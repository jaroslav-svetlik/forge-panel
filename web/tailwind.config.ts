import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#f6efe8",
        night: "#0f1720",
        dune: "#d7c4a9",
        ember: "#c96a3d",
        moss: "#335b4c",
        slate: "#97a3b5"
      },
      boxShadow: {
        panel: "0 18px 60px rgba(8, 15, 23, 0.22)"
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(215, 196, 169, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(215, 196, 169, 0.08) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};

export default config;

