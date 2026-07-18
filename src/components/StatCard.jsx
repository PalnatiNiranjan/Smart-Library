import { motion } from "framer-motion";

/**
 * StatCard
 * Same visual language as before (white bg, rounded corners, soft shadow)
 * with a colored icon badge, subtle hover lift, and optional trend text.
 *
 * Props:
 *  - icon: lucide-react icon component
 *  - label: string
 *  - value: string | number
 *  - color: tailwind bg class for the icon badge, e.g. "bg-primary"
 *  - iconColor: tailwind text class for the icon itself, e.g. "text-primary"
 *  - trend: optional small helper text under the value, e.g. "2 due this week"
 */
export default function StatCard({ icon: Icon, label, value, color = "bg-primary", iconColor = "text-white", trend }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="bg-white rounded-[18px] shadow-sm hover:shadow-md transition-shadow p-5 flex items-start justify-between"
    >
      <div>
        <p className="text-xs text-gray-400 font-medium">{label}</p>
        <p className="text-[28px] font-bold mt-1 tracking-tight leading-none">{value}</p>
        {trend && <p className="text-[11px] text-gray-400 mt-1.5">{trend}</p>}
      </div>
      <div className={`w-11 h-11 rounded-2xl ${color} bg-opacity-10 flex items-center justify-center shrink-0`}>
        <Icon size={20} className={iconColor} />
      </div>
    </motion.div>
  );
}