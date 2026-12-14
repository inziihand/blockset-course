import { useId, useRef, useState, type ReactNode } from 'react';
import { CirclePlay, Ellipsis } from 'lucide-react';
import { useAppEffect } from '../../../shared/lifecycle/AppActivity';

export default function LabToolbar({ children, onTutorial }: { children: ReactNode; onTutorial: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const more = useRef<HTMLButtonElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const controlsId = useId();

  useAppEffect(() => {
    if (!expanded) return;
    const closeOutside = (event: Event) => {
      const target = event.target as Node;
      if (!controls.current?.contains(target) && !more.current?.contains(target)) setExpanded(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setExpanded(false);
      more.current?.focus();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [expanded]);

  return (
    <div className="toolbar lab-actions">
      <button type="button" className="tutorial-button" aria-label="使用教學" title="使用教學"
        aria-haspopup="dialog" onClick={onTutorial}>
        <CirclePlay size={18} aria-hidden="true" />
        <span>使用教學</span>
      </button>
      <button type="button" className="lab-more" aria-label="更多工具" title="更多工具" ref={more}
        aria-controls={controlsId} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <Ellipsis size={20} aria-hidden="true" />
      </button>
      <div className="toolbar lab-controls" id={controlsId} ref={controls} data-expanded={expanded}
        onClick={(event) => {
          const button = (event.target as Element).closest('button');
          if (button && !button.hasAttribute('aria-expanded')) setExpanded(false);
        }}>
        {children}
      </div>
    </div>
  );
}
