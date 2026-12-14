import type { ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';

// Separate PPA reports for the two lesson entry points and the course overview.
const destinations = {
  tool_tutorial: 'https://www.pressplay.cc/link/s/FB2BAB74',
  tool_help: 'https://www.pressplay.cc/link/s/7CCF207D',
  tool_unlock: 'https://www.pressplay.cc/link/s/A8155ABA',
} as const;

type CourseLinkProps = {
  source: keyof typeof destinations;
  children: ReactNode;
  className?: string;
};

export default function CourseLink({ source, children, className }: CourseLinkProps) {
  return (
    <a href={destinations[source]} target="_blank" rel="noopener noreferrer" className={className}
      title="在新分頁開啟 PressPlay Academy">
      {children}
      <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
    </a>
  );
}
