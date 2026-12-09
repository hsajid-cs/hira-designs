// Small 24×24 stroke icons for the canvas UI.
const S = ({ children, size = 24, ...rest }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>{children}</svg>;

export const Icon = {
  move: p => <S {...p}><path d="M6.5 4.5l11 6.4-4.9 1.2-2.3 4.6z" fill="currentColor" stroke="none" /><path d="M6.5 4.5l11 6.4-4.9 1.2-2.3 4.6z" /></S>,
  hand: p => <S {...p}><path d="M8.5 12V6.8a1.3 1.3 0 012.6 0V11m0-5.6a1.3 1.3 0 012.6 0V11m0-4.4a1.3 1.3 0 012.6 0V12m0-3.6a1.3 1.3 0 012.6 0v5.4a6 6 0 01-6 6h-.6a5.6 5.6 0 01-4.4-2.1l-3.1-4a1.4 1.4 0 012.1-1.8l1.6 1.6" /></S>,
  frame: p => <S {...p}><path d="M8 4v16M16 4v16M4 8h16M4 16h16" /></S>,
  rect: p => <S {...p}><rect x="5" y="5" width="14" height="14" rx="1" /></S>,
  pen: p => <S {...p}><path d="M12 4l6 9-3 6H9l-3-6z" /><circle cx="12" cy="12" r="1.4" /><path d="M12 4v6.6" /></S>,
  text: p => <S {...p}><path d="M6 6h12M12 6v13M9.5 19h5" /></S>,
  comment: p => <S {...p}><path d="M12 4.5a7.5 7.5 0 11-6.7 10.9L4.5 19.5l4.1-.8A7.5 7.5 0 1012 4.5z" /></S>,
  play: p => <S {...p}><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" /></S>,
  chevron: p => <S size={12} {...p} viewBox="0 0 12 12"><path d="M3 4.5L6 7.5l3-3" /></S>,
  caret: p => <S size={12} {...p} viewBox="0 0 12 12"><path d="M4.5 3L7.5 6l-3 3" /></S>,
  sidebar: p => <S {...p}><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M9.5 5v14" /></S>,
  help: p => <S {...p}><circle cx="12" cy="12" r="8" /><path d="M9.8 9.6a2.3 2.3 0 114 1.6c-.8.6-1.8 1-1.8 2.2" /><circle cx="12" cy="16.3" r=".5" fill="currentColor" /></S>,
  close: p => <S {...p}><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></S>,
  external: p => <S {...p}><path d="M13.5 5.5H18.5V10.5M18.5 5.5l-8 8M16 13.5v4a1 1 0 01-1 1H6.5a1 1 0 01-1-1V9a1 1 0 011-1h4" /></S>,
  desktop: p => <S {...p}><rect x="3.5" y="5" width="17" height="11" rx="1.5" /><path d="M9 19.5h6M12 16v3.5" /></S>,
  phone: p => <S {...p}><rect x="7" y="3.5" width="10" height="17" rx="2.2" /><path d="M11 17.5h2" /></S>,
  sticky: p => <S {...p}><path d="M5 5h14v9l-5 5H5z" /><path d="M14 19v-5h5" /></S>,
  section: p => <S {...p}><rect x="4" y="6" width="16" height="13" rx="1.5" /><path d="M4 9.5h7V6" /></S>,
  overview: p => <S {...p}><rect x="4.5" y="4.5" width="6" height="6" rx="1" /><rect x="13.5" y="4.5" width="6" height="6" rx="1" /><rect x="4.5" y="13.5" width="6" height="6" rx="1" /><rect x="13.5" y="13.5" width="6" height="6" rx="1" /></S>,
  prev: p => <S {...p}><path d="M14.5 6l-6 6 6 6" /></S>,
  next: p => <S {...p}><path d="M9.5 6l6 6-6 6" /></S>,
  link: p => <S {...p}><path d="M10 14a3.5 3.5 0 005 0l3-3a3.5 3.5 0 00-5-5l-1 1M14 10a3.5 3.5 0 00-5 0l-3 3a3.5 3.5 0 005 5l1-1" /></S>,
};
