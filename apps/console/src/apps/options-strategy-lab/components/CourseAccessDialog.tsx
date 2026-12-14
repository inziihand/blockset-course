import { useId, useRef } from 'react';
import { BookOpen, Calculator, ChartNoAxesCombined, Check, CirclePlay, ListPlus, LogIn, Target, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { portalHost } from '../portalHost';
import { useAppActive, useAppLayoutEffect } from '../../../shared/lifecycle/AppActivity';
import CourseLink from './CourseLink';

type CourseAccessDialogProps = {
  feature?: string;
  isSignedIn: boolean;
  onClose: () => void;
  onOpenAccount?: () => void;
};

export default function CourseAccessDialog({
  feature,
  isSignedIn,
  onClose,
  onOpenAccount,
}: CourseAccessDialogProps) {
  const active = useAppActive();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const tutorial = !feature;
  const Icon = tutorial ? CirclePlay : BookOpen;
  useAppLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  if (!active) return null;
  return createPortal(
    <dialog
      ref={dialog}
      className="modal-card course-access-dialog"
      aria-labelledby={titleId}
      onCancel={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="course-access-content">
        <div className="course-access-mark" aria-hidden="true"><Icon size={26} strokeWidth={2} /></div>
        <div className="course-access-copy">
          <small>{tutorial ? 'PressPlay Academy　·　8 分鐘操作示範' : `課程學員功能　·　${feature}`}</small>
          <h2 id={titleId}>{tutorial ? '第一次使用策略分析工具？' : '解鎖更多策略分析功能'}</h2>
          {tutorial ? (
            <ul className="course-topics">
              <li><ListPlus aria-hidden="true" />輸入 Call 和 Put 數量，建立模擬部位</li>
              <li><Calculator aria-hidden="true" />從市場報價反推隱含波動率（IV）</li>
              <li><Target aria-hidden="true" />設定建倉成本，讓損益從 0 開始</li>
              <li><ChartNoAxesCombined aria-hidden="true" />調整模型參數，觀察損益曲線的變化</li>
            </ul>
          ) : (
            <>
              <ul className="course-topics">
                <li><Check aria-hidden="true" />套用課程模板，重現課堂範例</li>
                <li><Check aria-hidden="true" />查看 Greeks 曲線，理解各項風險</li>
                <li><Check aria-hidden="true" />在同一張圖比較多條曲線</li>
              </ul>
              <p>進階功能已含在學費內。購課後請依 PPA 課程說明申請人工開通，於課程與工具服務存續期間使用。</p>
            </>
          )}
          <CourseLink source={tutorial ? 'tool_tutorial' : 'tool_unlock'} className="primary-button course-preview">
            {tutorial ? '免費觀看第 2-6 單元' : '查看課程與免費試看'}
          </CourseLink>
          <p className="course-access-help">
            {tutorial ? '影片會在新分頁開啟，這裡的模擬設定會保留。' : '公開版可繼續手動建立部位、反推 IV 和查看損益曲線。'}
          </p>
        </div>
        {!tutorial && <div className="modal-actions course-access-actions">
          <button type="button" className="ghost-button" onClick={onClose}>繼續使用公開版</button>
          {onOpenAccount ? (
            <button
              type="button"
              className="ghost-button"
              onClick={() => {
                onClose();
                onOpenAccount();
              }}
            >
              <LogIn size={16} strokeWidth={2} aria-hidden="true" />
              {isSignedIn ? '已購課，查看會員狀態' : '已購課，登入查看權限'}
            </button>
          ) : null}
        </div>}
        <button type="button" className="modal-close course-access-close" onClick={onClose}
          aria-label={tutorial ? '關閉使用教學' : '關閉課程權限說明'}>
          <X size={18} strokeWidth={2} />
        </button>
      </div>
    </dialog>,
    portalHost(),
  );
}
