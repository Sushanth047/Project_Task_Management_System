import React from "react";

export default function CardBox({
  title,
  value,
  icon,
  color = "from-indigo-500 to-blue-500",
  onClick,
  testId
}) {
  return (
    <div
      onClick={onClick}
      data-testid={testId}
      className={`rounded-xl p-5 text-white shadow-lg bg-gradient-to-r ${color}
        cursor-pointer transition transform hover:scale-[1.03] hover:shadow-2xl`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm opacity-90">{title}</div>
          <div className="text-3xl font-bold mt-2">{value}</div>
        </div>
        <div className="text-4xl opacity-90">{icon}</div>
      </div>
    </div>
  );
}
