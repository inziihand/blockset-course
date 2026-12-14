import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { OptionsStrategyLab, type OptionsStrategyLabProps } from '../src/apps/options-strategy-lab/OptionsStrategyLab';
import { APP_HEADER_ACTIONS_HOST_ID } from '../src/shared/ui/AppHeaderActions';

function renderLab(props: OptionsStrategyLabProps = {}) {
  render(<>
    <header id={APP_HEADER_ACTIONS_HOST_ID} />
    <OptionsStrategyLab {...props} />
  </>);
  return within(screen.getByRole('banner'));
}

// Inspect each destination without opening a tab or recording a live PPA visit.
function previewUrl(dialog: HTMLElement) {
  const link = within(dialog).getByRole<HTMLAnchorElement>('link', { name: /免費/ });
  expect(link.origin).toBe('https://www.pressplay.cc');
  expect(link.pathname).toMatch(/^\/link\/s\/[0-9A-F]{8}$/);
  expect(link.target).toBe('_blank');
  expect(link.relList.contains('noopener')).toBe(true);
  return link.href;
}

describe('Options strategy course guidance', () => {
  it('separates tutorial, field help and course access links without clearing an unsaved position', async () => {
    const user = userEvent.setup();
    const header = renderLab();
    fireEvent.change(screen.getByLabelText('第 1 列 Call 數量'), { target: { value: '3' } });

    await user.click(header.getByRole('button', { name: /使用教學/ }));
    const tutorial = screen.getByRole('dialog');
    expect(tutorial.textContent).toContain('2-6');
    const tutorialUrl = previewUrl(tutorial);
    // jsdom's showModal stub does not turn Escape into a native cancel event.
    fireEvent(tutorial, new Event('cancel', { cancelable: true }));
    expect(screen.queryByRole('dialog')).toBeNull();

    await user.click(screen.getByLabelText('部位輸入說明'));
    const helpUrl = previewUrl(screen.getByRole('dialog'));
    await user.keyboard('{Escape}');

    await user.click(header.getByRole('button', { name: /課程模板/ }));
    const access = screen.getByRole('dialog');
    const unlockUrl = previewUrl(access);
    expect(new Set([tutorialUrl, helpUrl, unlockUrl]).size).toBe(3);
    await user.click(within(access).getByRole('button', { name: '繼續使用公開版' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByLabelText<HTMLInputElement>('第 1 列 Call 數量').value).toBe('3');
  });

  it('keeps all contextual teaching links on the same tracking source, including the IV calculator', async () => {
    const user = userEvent.setup();
    renderLab();
    const urls = new Set<string>();
    for (const name of ['部位輸入說明', '建倉成本說明', '損益曲線說明', 'Greeks 說明', '開啟 IV 反推計算器']) {
      await user.click(screen.getByLabelText(name));
      urls.add(previewUrl(screen.getByRole('dialog')));
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('dialog')).toBeNull();
    }
    expect(urls.size).toBe(1);
  });

  it('keeps account access available to signed-in users awaiting course access', async () => {
    const onOpenAppMenu = vi.fn();
    const header = renderLab({ isSignedIn: true, onOpenAppMenu });
    await userEvent.click(header.getByRole('button', { name: /課程模板/ }));
    const access = within(screen.getByRole('dialog'));
    await userEvent.click(access.getByRole('button', { name: /會員狀態|查看權限|開通權限/ }));
    expect(onOpenAppMenu).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens templates directly for learners with course access', async () => {
    const header = renderLab({ isSignedIn: true, hasCourseAccess: true });
    await userEvent.click(header.getByRole('button', { name: /課程模板/ }));
    expect(header.getByRole('menu')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
