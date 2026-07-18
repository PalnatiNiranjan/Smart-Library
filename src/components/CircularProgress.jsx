import { motion } from "framer-motion";

/**
 * CircularProgress
 * value / max drives the animated ring fill.
 * Default color changed from blue (#2563eb) to the app's primary emerald
 * so it matches the rest of the dashboard when no explicit color is passed —
 * StudentDashboard.jsx currently calls this without a color prop.
 */
export default function CircularProgress({ value = 0, max = 5, size = 96, strokeWidth = 9, color = "#166B4E" }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = max > 0 ? Math.min(value / max, 1) : 0;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#F1F1F1"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - pct) }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-semibold leading-none">{value}/{max}</span>
        <span className="text-[10px] text-gray-400 mt-1">completed</span>
      </div>
    </div>
  );
}