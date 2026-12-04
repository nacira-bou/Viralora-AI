import { ProjectStatus, projectStatusLabel } from "@/types/project";

const colors: Record<ProjectStatus, string> = {
  draft: "bg-white/8 text-white/65",
  planning: "bg-blue-500/15 text-blue-200",
  script_ready: "bg-cyan-500/15 text-cyan-200",
  in_production: "bg-violet-500/15 text-violet-200",
  completed: "bg-emerald-500/15 text-emerald-200",
  archived: "bg-amber-500/15 text-amber-200",
};

export function ProjectBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${colors[status]}`}>
      {projectStatusLabel[status]}
    </span>
  );
}
