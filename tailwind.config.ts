import type { Config } from "tailwindcss";

// Token dari docs/Design-System.md §2–4. Pakai nama token, bukan hex mentah, di komponen.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#0B4F8A",
          hover: "#083F70",
          pressed: "#062F55",
          soft: "#E6F0FA",
        },
        accent: {
          DEFAULT: "#14A3C7",
          strong: "#087C9A",
          soft: "#E8F7FB",
        },
        bg: "#F5F8FC",
        surface: {
          DEFAULT: "#FFFFFF",
          subtle: "#F8FAFC",
        },
        line: {
          DEFAULT: "#DCE5EF",
          strong: "#B8C8D9",
        },
        ink: {
          DEFAULT: "#0F1B2D",
          muted: "#51627A",
          disabled: "#8B98A9",
        },
        status: {
          "diterima-dot": "#64748B",
          "diterima-bg": "#F1F5F9",
          "diterima-fg": "#475569",
          "diverifikasi-dot": "#2F6FDE",
          "diverifikasi-bg": "#EFF6FF",
          "diverifikasi-fg": "#1D4ED8",
          "diproses-dot": "#C77D0A",
          "diproses-bg": "#FFF7ED",
          "diproses-fg": "#854D0E",
          "selesai-dot": "#1B8A5A",
          "selesai-bg": "#ECFDF3",
          "selesai-fg": "#166534",
          "ditolak-dot": "#C23B3B",
          "ditolak-bg": "#FEF2F2",
          "ditolak-fg": "#991B1B",
        },
        success: { DEFAULT: "#1B8A5A", soft: "#ECFDF3" },
        info: { DEFAULT: "#2F6FDE", soft: "#EFF6FF" },
        warning: { DEFAULT: "#C77D0A", soft: "#FFF7ED" },
        danger: { DEFAULT: "#C23B3B", hover: "#A52F2F", soft: "#FEF2F2", ink: "#991B1B" },
      },
      fontFamily: {
        heading: ["var(--font-heading)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      fontSize: {
        xs: ["12px", "18px"],
        sm: ["14px", "21px"],
        base: ["16px", "24px"],
        lg: ["20px", "28px"],
        xl: ["24px", "32px"],
        "2xl": ["32px", "40px"],
      },
      borderRadius: {
        btn: "8px",
        card: "12px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,27,45,0.04)",
        overlay: "0 8px 24px rgba(15,27,45,0.12)",
      },
      width: {
        sidebar: "248px",
      },
      maxWidth: {
        content: "1280px",
      },
    },
  },
  plugins: [],
};

export default config;
