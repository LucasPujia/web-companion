interface Props {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}

export default function Toggle({ checked, onChange, disabled }: Props) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={checked ? 'toggle toggled' : 'toggle'}
      onClick={(e) => {
        // prevent parent row click handlers from also toggling
        e.stopPropagation();
        if (!disabled) onChange(!checked);
      }}
    >
      <span className="knob" />
    </button>
  );
}
