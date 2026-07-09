export default function Arrow({ open }: { open: boolean }) {
  const cls = open ? 'chevron open no-select' : 'chevron no-select';
  return (
    <svg className={cls} width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 5L16 12L8 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
