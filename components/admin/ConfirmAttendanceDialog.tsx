"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { CountryPhoneInput } from "@/components/ui/CountryPhoneInput";

interface Guest {
  id: string;
  firstName: string;
  lastName: string | null;
  phone: string | null;
}

interface Props {
  guest: Guest | null;
  onClose: () => void;
  onSaved: (whatsappSent: boolean | null) => void;
}

export function ConfirmAttendanceDialog({ guest, onClose, onSaved }: Props) {
  const [phone, setPhone] = useState(guest?.phone ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPhone(guest?.phone ?? "");
  }, [guest?.id, guest?.phone]);

  if (!guest) return null;
  const selectedGuest = guest;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/guests/${selectedGuest.id}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim() || null }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Impossible de confirmer cette présence.");
        setSubmitting(false);
        return;
      }
      onSaved(data.whatsappSent);
    } catch {
      setError("Impossible de contacter le serveur. Réessayez.");
      setSubmitting(false);
    }
  }

  const fullName = `${guest.firstName} ${guest.lastName ?? ""}`.trim();
  const inputClass =
    "mt-1 w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="w-full max-w-md bg-white rounded-lg shadow-xl">
        <form onSubmit={onSubmit} className="p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Confirmer la présence
          </h2>
          <p className="mt-1 text-sm text-slate-600">{fullName}</p>
          <div className="mt-5">
            <label
              htmlFor="confirm-guest-phone"
              className="text-xs text-slate-500 uppercase tracking-wide"
            >
              Téléphone WhatsApp (facultatif)
            </label>
            <CountryPhoneInput
              key={guest.id}
              id="confirm-guest-phone"
              value={phone}
              onChange={setPhone}
              className={inputClass}
            />
            <p className="mt-1 text-xs text-slate-500">
              Sélectionnez le pays puis saisissez le numéro national. Le QR sera
              envoyé sur WhatsApp si un numéro est renseigné.
            </p>
          </div>
          {error && <p className="mt-4 text-xs text-red-600">{error}</p>}
          <div className="flex justify-end gap-2 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 text-sm text-slate-600 hover:text-slate-900"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-10 px-4 bg-slate-900 text-white text-sm rounded-md hover:bg-slate-800 disabled:opacity-50 inline-flex items-center gap-2"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              Confirmer et envoyer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
