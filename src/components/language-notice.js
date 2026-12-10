const dismissalKey = 'guide-jje-rendering-notice-dismissed';
let dismissed = false;
try {
  dismissed = sessionStorage.getItem(dismissalKey) === '1';
} catch {
  // In-memory dismissal also works when browser storage is unavailable.
}

export function languageNotice(language) {
  if (language !== 'jje' || dismissed) return '';
  return `<aside class="language-notice" aria-labelledby="language-notice-title">
    <div>
      <p lang="ko"><strong>한국어</strong> 일부 기기나 브라우저에서는 아래아 같은 제주어 옛한글 글자가 제대로 표시되지 않을 수 있습니다.</p>
      <p lang="jje"><strong id="language-notice-title">제주어</strong> 기기나 브라우저에 따라 제주어 아래아 ᄀᆞᇀ은 옛한글이 제대로 안 보일 수 이수다.</p>
    </div>
    <button type="button" id="dismiss-language-notice" aria-label="옛한글 알림 닫기">×</button>
  </aside>`;
}

export function bindLanguageNotice() {
  document.querySelector('#dismiss-language-notice')?.addEventListener('click', event => {
    dismissed = true;
    try {
      sessionStorage.setItem(dismissalKey, '1');
    } catch {
      // Keep the current-page dismissal.
    }
    event.currentTarget.closest('.language-notice').remove();
    document.querySelector('#language').focus({preventScroll: true});
  });
}
