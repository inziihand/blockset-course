import { useCallback, useId, useRef, useState } from 'react';
import { useAppActive, useAppLayoutEffect } from '../../../shared/lifecycle/AppActivity';
import { createPortal } from 'react-dom';
import { portalHost } from '../portalHost';
import { HelpCircle } from 'lucide-react';
import { cx } from '../shared/utils/format';
import CourseLink from './CourseLink';
import './FieldHelp.css';

function InfoPopover({ label, text, triggerText }: { label: string; text: string; triggerText?: string }) {
  const active = useAppActive();
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, arrowLeft: 16, placement: 'bottom' as 'top' | 'bottom' });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLSpanElement | null>(null);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;

    const rect = trigger.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const { width: panelWidth, height: panelHeight } = panel.getBoundingClientRect();
    const gap = 10;
    const margin = 12;
    const centerX = rect.left + rect.width / 2;

    const left = Math.min(
      Math.max(centerX - panelWidth / 2, margin),
      Math.max(margin, viewportWidth - panelWidth - margin),
    );

    const spaceBelow = viewportHeight - rect.bottom - gap - margin;
    const spaceAbove = rect.top - gap - margin;
    const placement = spaceBelow >= panelHeight || spaceBelow >= spaceAbove ? 'bottom' : 'top';
    const preferredTop = placement === 'bottom' ? rect.bottom + gap : rect.top - gap - panelHeight;
    const top = Math.max(margin, Math.min(preferredTop, viewportHeight - panelHeight - margin));

    setPosition({
      top,
      left,
      arrowLeft: Math.min(Math.max(centerX - left, 16), panelWidth - 16),
      placement,
    });
  }, []);

  useAppLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    panelRef.current?.focus({ preventScroll: true });

    const dismissOutside = (event: Event) => {
      const target = event.target as Node | null;
      if (target && (triggerRef.current?.contains(target) || panelRef.current?.contains(target))) return;
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      }
    };

    const handleLayoutChange = () => updatePosition();

    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleLayoutChange);
    window.addEventListener('scroll', handleLayoutChange, true);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleLayoutChange);
      window.removeEventListener('scroll', handleLayoutChange, true);
    };
  }, [open, updatePosition]);

  const panel = active && open
    ? createPortal(
        <span
          id={panelId}
          className={cx('info-popover-panel', position.placement === 'top' && 'above')}
          ref={panelRef}
          role="dialog"
          aria-label={label}
          aria-describedby={`${panelId}-text`}
          tabIndex={-1}
          style={{
            top: position.top,
            left: position.left,
            '--arrow-left': `${position.arrowLeft}px`,
          } as React.CSSProperties}
        >
          <span className="field-help-content">
            <span id={`${panelId}-text`}>{text}</span>
            <CourseLink source="tool_help" className="field-help-link">免費看第 2-6 單元操作示範</CourseLink>
          </span>
        </span>,
        portalHost(),
      )
    : null;

  return (
    <span className="info-popover">
      <button
        ref={triggerRef}
        className={cx('info-popover-trigger', triggerText && 'field-help-labeled', open && 'active')}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-controls={open ? panelId : undefined}
        aria-expanded={open}
        onClick={(event) => {
          event.stopPropagation();
          setOpen((prev) => !prev);
        }}
      >
        {triggerText}
        <HelpCircle size={15} aria-hidden="true" />
      </button>
      {panel}
    </span>
  );
}

export default InfoPopover;
