type Props = {
  text: string;
};

export default function InfoTooltip({ text }: Props) {
  return (
    <span className="relative inline-flex group">
      <button
        type="button"
        className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-border text-faint text-[10px] leading-none hover:border-accent hover:text-accent focus:border-accent focus:text-accent focus:outline-none"
        aria-label="Informazioni"
      >
        i
      </button>
      <span className="pointer-events-none absolute z-20 bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 rounded-md border border-border bg-surface px-3 py-2 text-xs text-muted shadow-lg opacity-0 scale-95 transition-all group-hover:opacity-100 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:scale-100">
        {text}
      </span>
    </span>
  );
}
