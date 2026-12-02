import { InfoIcon } from "@/components/ui/icons";
import { DEMO_DATA_NOTICE } from "@/data/demo";

export function DemoNotice() {
  return (
    <div
      role="note"
      className="flex items-start gap-2 border-b border-warning/20 bg-warning-soft px-4 py-2.5 text-sm font-medium text-warning sm:px-6"
    >
      <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
      <p>{DEMO_DATA_NOTICE}</p>
    </div>
  );
}