interface IconProps {
  className?: string;
}

function baseProps() {
  return {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
}

export function IconCopy({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M6 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

export function IconDownload({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <path d="M12 4v11" />
      <path d="m7 11 5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  );
}

export function IconEdit({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <path d="M4 20h4l10-10a2.5 2.5 0 0 0-4-4L4 16v4Z" />
      <path d="m13.5 6.5 4 4" />
    </svg>
  );
}

export function IconTrash({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <path d="M4 7h16" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M6 7v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

export function IconPlus({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function IconClose({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </svg>
  );
}

export function IconChevronUp({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <path d="m6 14 6-6 6 6" />
    </svg>
  );
}

export function IconChevronDown({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <path d="m6 10 6 6 6-6" />
    </svg>
  );
}

export function IconSettings({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2M12 19v2M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M3 12h2M19 12h2M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5" />
    </svg>
  );
}

export function IconUpload({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <path d="M12 20V9" />
      <path d="m7 13 5-5 5 5" />
      <path d="M5 4h14" />
    </svg>
  );
}

export function IconRefresh({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <path d="M4 12a8 8 0 0 1 13.7-5.7L20 8" />
      <path d="M20 4v4h-4" />
      <path d="M20 12a8 8 0 0 1-13.7 5.7L4 16" />
      <path d="M4 20v-4h4" />
    </svg>
  );
}

export function IconCheck({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

export function IconArrowUp({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <path d="M12 20V5" />
      <path d="m5 12 7-7 7 7" />
    </svg>
  );
}

export function IconKey({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <circle cx="8" cy="15" r="4" />
      <path d="m10.8 12.2 8-8" />
      <path d="m16 7 2 2" />
      <path d="m13.5 9.5 2 2" />
    </svg>
  );
}

export function IconEye({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function IconEyeOff({ className }: IconProps) {
  return (
    <svg {...baseProps()} className={className}>
      <path d="M4 4l16 16" />
      <path d="M9.9 5.2A9.7 9.7 0 0 1 12 5c6.5 0 10 6 10 6a17 17 0 0 1-2.6 3.2" />
      <path d="M6.3 7.3C3.7 8.9 2 12 2 12s3.5 6 10 6c1.3 0 2.5-.2 3.5-.6" />
    </svg>
  );
}
