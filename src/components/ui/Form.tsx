import { cn } from "@/lib/cn";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function TextInput({ label, error, className, ...props }: InputProps) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium uppercase tracking-normal text-stone-600">{label}</span>
      <input
        className={cn(
          "h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-950 outline-none",
          "placeholder:text-stone-400 focus:border-stone-900 focus:ring-2 focus:ring-stone-200",
          error && "border-red-500 focus:border-red-600 focus:ring-red-100",
          className
        )}
        {...props}
      />
      {error && <span className="mt-1 block text-xs text-red-700">{error}</span>}
    </label>
  );
}

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
};

export function SelectInput({ label, error, className, children, ...props }: SelectProps) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium uppercase tracking-normal text-stone-600">{label}</span>
      <select
        className={cn(
          "h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-950 outline-none",
          "focus:border-stone-900 focus:ring-2 focus:ring-stone-200",
          error && "border-red-500 focus:border-red-600 focus:ring-red-100",
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <span className="mt-1 block text-xs text-red-700">{error}</span>}
    </label>
  );
}
