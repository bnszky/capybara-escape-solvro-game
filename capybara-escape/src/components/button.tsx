export default function Button({
  theme,
  type,
  children,
  onClick = () => {},
  disabled = false,
}: {
  theme: "violet" | "green";
  type: "submit" | "button";
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  let themeClasses = "";
  switch (theme) {
    case "violet":
      themeClasses =
        "bg-indigo-500 hover:bg-indigo-600 focus-visible:outline-indigo-500 text-white";
      break;
    case "green":
      themeClasses =
        "bg-green-500 hover:bg-green-600 focus-visible:outline-green-500 text-white";
      break;
  }

  const disabledClasses = disabled ? "opacity-50 cursor-not-allowed" : "";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-md px-6 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer ${themeClasses} ${disabledClasses}`}
    >
      {children}
    </button>
  );
}
