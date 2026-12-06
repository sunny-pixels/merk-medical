"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import type { CustomerDetails } from "@/types/invoice";
import type { PublicUser } from "@/types/order";
import { api } from "@/lib/api";
import { EMPTY_CUSTOMER } from "@/lib/stores";
import { validateCustomer } from "@/lib/validation";
import { useSession } from "@/context/SessionContext";
import { CustomerDetailsForm } from "@/components/billing/CustomerDetails";

/** Create / edit the signed-in customer's shop details (printed on every bill). */
export function ShopProfileForm({ submitLabel, onSaved }: { submitLabel: string; onSaved?: (u: PublicUser) => void }) {
  const { user, setUser } = useSession();
  const [draft, setDraft] = useState<CustomerDetails>(() => ({ ...EMPTY_CUSTOMER, ...user?.profile }));
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);
  const errors = useMemo(() => validateCustomer(draft), [draft]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(errors).length) {
      setShowErrors(true);
      toast.error(Object.values(errors)[0]);
      return;
    }
    setSaving(true);
    try {
      const r = await api<{ user: PublicUser }>("/api/profile", { method: "PATCH", json: draft });
      setUser(r.user);
      toast.success("Shop details saved");
      onSaved?.(r.user);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} noValidate>
      <CustomerDetailsForm
        value={draft}
        onChange={setDraft}
        errors={errors}
        showErrors={showErrors}
        hideFields={["previousBalance"]}
        title="Shop details"
        subtitle="Printed on your bills from Merk Medical"
      />
      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="flex h-11 items-center gap-2 rounded-lg bg-navy px-6 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-60"
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} {submitLabel}
        </button>
      </div>
    </form>
  );
}
