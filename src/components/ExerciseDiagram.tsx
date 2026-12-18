export function ExerciseDiagram({
  muscleGroup,
  className = "",
}: {
  muscleGroup: string;
  className?: string;
}) {
  const mg = muscleGroup.toUpperCase();
  const isUpperPush = mg === "CHEST" || mg === "SHOULDERS" || mg === "TRICEPS";
  const isUpperPull = mg === "BACK" || mg === "BICEPS" || mg === "FOREARMS";
  const isLower = mg === "LEGS" || mg === "GLUTES" || mg === "CALVES";
  const isCore = mg === "CORE";

  return (
    <div
      className={`flex items-center justify-center rounded-lg border border-[#E6E9E5] bg-[#F4F5F2] p-3 ${className}`}
      aria-label={`${muscleGroup} biomechanical target diagram`}
    >
      <svg
        viewBox="0 0 120 120"
        className="h-24 w-24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Minimalist athletic silhouette */}
        <circle cx="60" cy="18" r="8" stroke="#171A19" strokeWidth="2" />
        {/* Torso */}
        <path
          d="M42 32H78L73 66H47L42 32Z"
          stroke="#171A19"
          strokeWidth="2"
          fill={isCore ? "#286B52" : isUpperPush ? "#286B52" : "none"}
          fillOpacity={isCore ? 0.25 : isUpperPush ? 0.2 : 0}
        />
        {/* Shoulders / Upper Push */}
        {isUpperPush && (
          <>
            <rect x="44" y="34" width="32" height="12" rx="3" fill="#286B52" fillOpacity="0.85" />
            <circle cx="38" cy="36" r="5" fill="#286B52" />
            <circle cx="82" cy="36" r="5" fill="#286B52" />
          </>
        )}
        {/* Upper Pull / Back / Biceps */}
        {isUpperPull && (
          <>
            <path d="M44 34L60 54L76 34" fill="#286B52" fillOpacity="0.8" />
            <rect x="28" y="38" width="9" height="22" rx="4" fill="#286B52" />
            <rect x="83" y="38" width="9" height="22" rx="4" fill="#286B52" />
          </>
        )}
        {/* Core highlight */}
        {isCore && (
          <rect x="50" y="44" width="20" height="20" rx="3" fill="#286B52" fillOpacity="0.9" />
        )}
        {/* Arms */}
        <path
          d="M42 34L31 62M78 34L89 62"
          stroke="#171A19"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Legs */}
        <path
          d="M49 66L44 108M71 66L76 108"
          stroke={isLower ? "#286B52" : "#171A19"}
          strokeWidth={isLower ? "6" : "2.5"}
          strokeLinecap="round"
        />
        {isLower && (
          <>
            <rect x="42" y="68" width="12" height="22" rx="4" fill="#286B52" fillOpacity="0.7" />
            <rect x="66" y="68" width="12" height="22" rx="4" fill="#286B52" fillOpacity="0.7" />
          </>
        )}
        {/* Conditioning / Mobility dynamic ring */}
        {(mg === "CONDITIONING" || mg === "MOBILITY") && (
          <circle
            cx="60"
            cy="60"
            r="46"
            stroke="#286B52"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
        )}
      </svg>
    </div>
  );
}
