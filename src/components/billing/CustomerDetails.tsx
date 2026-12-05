"use client";

import { Building2, CheckCircle2 } from "lucide-react";
import type { CustomerDetails as Customer } from "@/types/invoice";
import type { CustomerErrors } from "@/lib/validation";
import { cn } from "@/lib/utils";

const FIELDS: {
  key: keyof Customer;
  label: string;
  placeholder: string;
  required?: boolean;
  span?: boolean;
  multiline?: boolean;
  inputMode?: "tel" | "text" | "decimal";
  autoComplete?: string;
  upper?: boolean;
}[] = [
  { key: "shopName", label: "Party / shop name (M/s.)", placeholder: "e.g. City Care Pharmacy", required: true, autoComplete: "organization" },
  { key: "ownerName", label: "Contact person", placeholder: "Owner or pharmacist name", autoComplete: "name" },
  { key: "phone", label: "Contact number", placeholder: "10-digit mobile number", required: true, inputMode: "tel", autoComplete: "tel" },
  { key: "gstin", label: "GSTIN", placeholder: "Optional · 15 characters", upper: true },
  { key: "address", label: "Billing address", placeholder: "Shop no., street, area, city, PIN", required: true, span: true, multiline: true, autoComplete: "street-address" },
  { key: "pan", label: "PAN No.", placeholder: "Optional · e.g. ABCDE1234F", upper: true },
  { key: "drugLicence", label: "Drug Lic No. (20B)", placeholder: "Optional", upper: true },
  { key: "drugLicence2", label: "Drug Lic No. (21B)", placeholder: "Optional", upper: true },
  { key: "previousBalance", label: "Previous balance (₹)", placeholder: "Optional · shows Party Closing Balance", inputMode: "decimal" },
];

export function CustomerDetailsForm({
  value,
  onChange,
  errors,
  showErrors,
  hideFields = [],
  title = "Party details",
  subtitle = "Printed on the bill",
  bare = false,
}: {
  value: Customer;
  onChange: (next: Customer) => void;
  errors: CustomerErrors;
  showErrors: boolean;
  hideFields?: (keyof Customer)[];
  title?: string;
  subtitle?: string;
  /** Render only the fields (no card chrome) */
  bare?: boolean;
}) {
  const update = (key: keyof Customer, v: string) => onChange({ ...value, [key]: v });
  const complete = Object.keys(errors).length === 0;
  const fields = FIELDS.filter((f) => !hideFields.includes(f.key));

  return (
    <section id={bare ? undefined : "customer-details"} className={bare ? undefined : "scroll-mt-28 rounded-xl border border-line bg-white shadow-card"}>
      {!bare && (
      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <Building2 className="size-4.5" />
          </span>
          <div>
            <h2 className="text-base font-bold">{title}</h2>
            <p className="text-xs text-subtle">{subtitle}</p>
          </div>
        </div>
        {complete && (
          <span className="flex items-center gap-1.5 rounded-md bg-success-soft px-2 py-1 text-xs font-semibold text-success">
            <CheckCircle2 className="size-3.5" /> Complete
          </span>
        )}
      </header>
      )}
      <div className={cn("grid gap-x-4 gap-y-4 sm:grid-cols-2", !bare && "p-5")}>
        {fields.map((f) => {
          const err = showErrors ? errors[f.key] : undefined;
          const id = `cust-${f.key}`;
          const common = {
            id,
            value: value[f.key],
            placeholder: f.placeholder,
            "aria-invalid": !!err,
            "aria-describedby": err ? `${id}-err` : undefined,
            autoComplete: f.autoComplete ?? "off",
            className: cn(
              "w-full rounded-lg border bg-white px-3 text-sm text-ink outline-none transition-[border-color,box-shadow] placeholder:text-subtle/70",
              "focus:border-medteal focus:ring-4 focus:ring-medteal/12",
              err ? "border-danger/60 bg-danger-soft/30" : "border-input hover:border-[#c5d0dc]",
              f.upper && "uppercase placeholder:normal-case",
            ),
          };
          return (
            <div key={f.key} className={cn(f.span && "sm:col-span-2")}>
              <label htmlFor={id} className="mb-1.5 flex items-center gap-1 text-[13px] font-medium text-ink">
                {f.label}
                {f.required ? <span className="text-danger">*</span> : <span className="text-xs font-normal text-subtle">(optional)</span>}
              </label>
              {f.multiline ? (
                <textarea {...common} rows={2} className={cn(common.className, "resize-none py-2.5")} onChange={(e) => update(f.key, e.target.value)} />
              ) : (
                <input
                  {...common}
                  inputMode={f.inputMode}
                  className={cn(common.className, "h-10")}
                  onChange={(e) => update(f.key, f.upper ? e.target.value.toUpperCase() : e.target.value)}
                />
              )}
              {err && (
                <p id={`${id}-err`} className="mt-1 text-xs font-medium text-danger">
                  {err}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
