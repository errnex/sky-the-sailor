import { cn } from "@/lib/cn";

type PanelProps = React.HTMLAttributes<HTMLElement> & {
  title?: string;
  description?: string;
  action?: React.ReactNode;
};

export function Panel({ title, description, action, className, children, ...props }: PanelProps) {
  return (
    <section
      className={cn("rounded-lg border border-stone-200 bg-white p-4 shadow-line", className)}
      {...props}
    >
      {(title || description || action) && (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            {title && <h2 className="text-base font-semibold text-stone-950">{title}</h2>}
            {description && <p className="mt-1 text-sm text-stone-600">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
