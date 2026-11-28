// Static class strings with dark: variants, so every component works in both modes without a theme prop.
export const T = {
  page: "bg-gray-50 text-gray-900 dark:bg-[#0e0e0f] dark:text-gray-100",
  header: "bg-white dark:bg-black",
  panel: "bg-white dark:bg-[#151515]",
  card: "bg-white dark:bg-[#1a1816]",
  menu: "bg-white dark:bg-[#1c1c1c]",
  field: "bg-gray-100 dark:bg-white/5",
  bar: "bg-gray-100 dark:bg-[#141417]",
  border: "border-gray-200 dark:border-white/10",
  muted: "text-gray-500 dark:text-gray-400",
  text: "text-gray-700 dark:text-gray-200",
  hover: "hover:bg-gray-100 dark:hover:bg-white/5",
  primaryText: "text-yellow-600 dark:text-yellow-400",
  neutralBtn: "bg-gray-200 text-gray-900 hover:bg-gray-300 dark:bg-[#2a2a2a] dark:text-white dark:hover:bg-[#333]",
} as const;