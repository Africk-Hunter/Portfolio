// A bare "Yes" or "No" becomes a pill with a mark; the word stays, so color is never the only signal.
const TableCell: React.FC<{ text: string }> = ({ text }) => {
  if (text !== 'Yes' && text !== 'No') return <>{text}</>;
  const yes = text === 'Yes';
  return (
    <span className={`blogYesNo blogYesNo--${yes ? 'yes' : 'no'}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={yes ? 'M5 12.5l4.5 4.5L19 7.5' : 'M6 6l12 12M18 6L6 18'} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {text}
    </span>
  );
};

export default TableCell;
