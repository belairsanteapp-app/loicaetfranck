"use client";

import { useEffect, useState } from "react";
import { phoneCountries, type PhoneCountry } from "@/lib/phone-countries";

interface Props {
  id: string;
  value: string;
  onChange: (value: string) => void;
  className: string;
  required?: boolean;
  autoComplete?: string;
}

function getCountryAndNumber(value: string): {
  country: PhoneCountry;
  number: string;
} {
  const digits = value.replace(/\D/g, "");
  const country = [...phoneCountries]
    .sort((a, b) => b.dialCode.length - a.dialCode.length)
    .find((item) => digits.startsWith(item.dialCode));

  if (!country) {
    return {
      country: phoneCountries.find((item) => item.code === "CM")!,
      number: digits,
    };
  }

  return { country, number: digits.slice(country.dialCode.length) };
}

export function CountryPhoneInput({
  id,
  value,
  onChange,
  className,
  required,
  autoComplete = "tel-national",
}: Props) {
  const initial = getCountryAndNumber(value);
  const [country, setCountry] = useState(initial.country);
  const [number, setNumber] = useState(initial.number);

  useEffect(() => {
    if (!value) {
      setNumber("");
      return;
    }
    const parsed = getCountryAndNumber(value);
    setCountry(parsed.country);
    setNumber(parsed.number);
  }, [value]);

  function updatePhone(nextCountry: PhoneCountry, nextNumber: string) {
    const nationalNumber =
      nextCountry.code === "IT" ? nextNumber : nextNumber.replace(/^0/, "");
    onChange(
      nationalNumber ? `+${nextCountry.dialCode}${nationalNumber}` : ""
    );
  }

  return (
    <div className="mt-1 flex gap-2">
      <select
        aria-label="Pays et indicatif téléphonique"
        value={country.code}
        onChange={(event) => {
          const nextCountry = phoneCountries.find(
            (item) => item.code === event.target.value
          );
          if (!nextCountry) return;
          setCountry(nextCountry);
          updatePhone(nextCountry, number);
        }}
        className="max-w-[48%] px-2 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
      >
        {phoneCountries.map((item) => (
          <option key={item.code} value={item.code}>
            {item.name} (+{item.dialCode})
          </option>
        ))}
      </select>
      <input
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete={autoComplete}
        value={number}
        onChange={(event) => {
          const nextNumber = event.target.value.replace(/\D/g, "");
          setNumber(nextNumber);
          updatePhone(country, nextNumber);
        }}
        placeholder="Numéro national"
        required={required}
        className={`${className.replace(/\bmt-1\b/, "")} min-w-0 flex-1`}
      />
    </div>
  );
}
