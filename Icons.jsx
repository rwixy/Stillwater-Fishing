export function Icon({ name }) {
  return <svg className="icon" aria-hidden="true"><use href={"#icon-" + name} /></svg>;
}

export function IconLibrary() {
  return (
    <svg className="icon-library" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <symbol id="icon-fish" viewBox="0 0 24 24"><path d="M16.5 12c-2.9-5.5-8.6-5.8-12.5 0 3.9 5.8 9.6 5.5 12.5 0L21 8.7v6.6L16.5 12Z"/><path d="M8 11.8h.01"/></symbol>
      <symbol id="icon-lake" viewBox="0 0 24 24"><path d="m2.5 14 5.2-8 3.1 4.2L14.5 4l7 10M2.5 17.5c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 3-1M2.5 21c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 3-1"/></symbol>
      <symbol id="icon-book" viewBox="0 0 24 24"><path d="M12 6.5C9.7 4.5 6 4 3.5 5v13c2.5-1 6.2-.5 8.5 1.5 2.3-2 6-2.5 8.5-1.5V5c-2.5-1-6.2-.5-8.5 1.5Zm0 0v13"/></symbol>
      <symbol id="icon-help" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.2a2.45 2.45 0 1 1 3.7 2.1c-1 .6-1.3 1-1.3 2M12 16.4h.01"/></symbol>
      <symbol id="icon-sound" viewBox="0 0 24 24"><path d="m11 5-5 4H3.5v6H6l5 4V5Zm4.4 4a4.2 4.2 0 0 1 0 6m2.8-8.8a8.2 8.2 0 0 1 0 11.6"/></symbol>
      <symbol id="icon-muted" viewBox="0 0 24 24"><path d="m11 5-5 4H3.5v6H6l5 4V5Zm4.5 4.5 5 5m0-5-5 5"/></symbol>
      <symbol id="icon-expand" viewBox="0 0 24 24"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></symbol>
      <symbol id="icon-collapse" viewBox="0 0 24 24"><path d="M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5"/></symbol>
      <symbol id="icon-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.3"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5m15 0H22M4.9 4.9l1.8 1.8m10.6 10.6 1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></symbol>
      <symbol id="icon-pin" viewBox="0 0 24 24"><path d="M19 10c0 5.3-7 10-7 10s-7-4.7-7-10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/></symbol>
      <symbol id="icon-move" viewBox="0 0 24 24"><path d="M12 22V2M2 12h20m-13-7 3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3"/></symbol>
      <symbol id="icon-hook" viewBox="0 0 24 24"><path d="M13 5v10a4 4 0 1 1-8 0v-2l3 2m7-12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z"/><path d="M19 5v6m-3-3h6"/></symbol>
      <symbol id="icon-target" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/></symbol>
      <symbol id="icon-trophy" viewBox="0 0 24 24"><path d="M8 4h8v7a4 4 0 0 1-8 0V4Zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 3v5m-4 0h8"/></symbol>
      <symbol id="icon-check" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></symbol>
      <symbol id="icon-close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>
      <symbol id="icon-chevron" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></symbol>
      <symbol id="icon-keyboard" viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M6.5 9.5h.01m3.5 0h.01m3.5 0h.01m3.5 0h.01M6.5 14h.01m11 0h.01m-7.5 0h4"/></symbol>
    </svg>
  );
}
