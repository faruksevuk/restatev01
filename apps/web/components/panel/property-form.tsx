"use client";

import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  createProperty,
  updateProperty,
} from "@/app/(panel)/properties/actions";
import type { PropertyInput } from "@emlak/schemas";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { LocationPicker, type ResolvedPlace } from "./location-picker";

type FormValues = {
  title: string;
  type: "konut" | "isyeri" | "arsa";
  price: string;
  currency: string;
  area_m2: string;
  rooms: string;
  district: string;
  city: string;
  address: string;
  description: string;
  lat: number | null;
  lng: number | null;
};

const empty: FormValues = {
  title: "",
  type: "konut",
  price: "",
  currency: "TRY",
  area_m2: "",
  rooms: "",
  district: "",
  city: "",
  address: "",
  description: "",
  lat: null,
  lng: null,
};

function toInput(v: FormValues): PropertyInput {
  const num = (s: string) => (s.trim() === "" ? null : Number(s));
  return {
    title: v.title.trim(),
    type: v.type,
    status: "draft",
    price: num(v.price),
    currency: v.currency || "TRY",
    area_m2: num(v.area_m2),
    rooms: v.rooms.trim() || null,
    district: v.district.trim() || null,
    city: v.city.trim() || null,
    address: v.address.trim() || null,
    description: v.description.trim() || null,
    lat: v.lat,
    lng: v.lng,
  } as PropertyInput;
}

/** Small section label inside the form card. */
function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-faint">
      {children}
    </p>
  );
}

export function PropertyForm({
  mode,
  propertyId,
  defaultValues,
}: {
  mode: "create" | "edit";
  propertyId?: string;
  defaultValues?: Partial<FormValues>;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ defaultValues: { ...empty, ...defaultValues } });

  const lat = watch("lat");
  const lng = watch("lng");

  async function onSubmit(values: FormValues) {
    try {
      const input = toInput(values);
      if (mode === "create") {
        await createProperty(input); // redirects to /properties/[id]
      } else if (propertyId) {
        await updateProperty(propertyId, input);
        toast.success("Kaydedildi");
      }
    } catch (e) {
      // NEXT_REDIRECT is expected on create — rethrow so navigation happens.
      if (e && typeof e === "object" && "digest" in e && String((e as { digest?: string }).digest).startsWith("NEXT_REDIRECT")) {
        throw e;
      }
      toast.error(e instanceof Error ? e.message : "Kaydedilemedi");
    }
  }

  function handlePick(
    coords: { lat: number; lng: number },
    place: ResolvedPlace,
  ) {
    setValue("lat", coords.lat);
    setValue("lng", coords.lng);
    if (place.district) setValue("district", place.district);
    if (place.city) setValue("city", place.city);
    if (place.address) setValue("address", place.address);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-6">
      {/* Basics */}
      <div className="space-y-5">
        <SectionLabel>Temel bilgiler</SectionLabel>

        <Field label="Başlık" htmlFor="title" error={errors.title?.message}>
          <Input
            id="title"
            placeholder="Örn. Deniz Manzaralı 3+1 Daire"
            {...register("title", {
              required: "Başlık gerekli",
              minLength: { value: 3, message: "En az 3 karakter" },
            })}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Tür" htmlFor="type">
            <Select id="type" {...register("type")}>
              <option value="konut">Konut</option>
              <option value="isyeri">İş yeri</option>
              <option value="arsa">Arsa</option>
            </Select>
          </Field>
          <Field label="Fiyat" htmlFor="price">
            <Input id="price" inputMode="numeric" placeholder="8500000" {...register("price")} />
          </Field>
          <Field label="Para birimi" htmlFor="currency">
            <Select id="currency" {...register("currency")}>
              <option value="TRY">₺ TRY</option>
              <option value="USD">$ USD</option>
              <option value="EUR">€ EUR</option>
            </Select>
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="m²" htmlFor="area_m2">
            <Input id="area_m2" inputMode="numeric" placeholder="135" {...register("area_m2")} />
          </Field>
          <Field label="Oda" htmlFor="rooms">
            <Input id="rooms" placeholder="3+1" {...register("rooms")} />
          </Field>
        </div>
      </div>

      <Separator />

      {/* Location */}
      <div className="space-y-5">
        <SectionLabel>Konum</SectionLabel>

        <Field label="Harita" htmlFor="map" hint="Haritaya dokununca ilçe/şehir otomatik dolar.">
          <LocationPicker lat={lat} lng={lng} onPick={handlePick} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="İlçe" htmlFor="district">
            <Input id="district" {...register("district")} />
          </Field>
          <Field label="Şehir" htmlFor="city">
            <Input id="city" {...register("city")} />
          </Field>
        </div>

        <Field label="Adres" htmlFor="address">
          <Input id="address" {...register("address")} />
        </Field>
      </div>

      <Separator />

      {/* Description */}
      <div className="space-y-5">
        <SectionLabel>Açıklama</SectionLabel>

        <Field label="Açıklama" htmlFor="description">
          <Textarea id="description" rows={5} {...register("description")} />
        </Field>
      </div>

      <div className="pt-1">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting
            ? "Kaydediliyor…"
            : mode === "create"
              ? "Oluştur ve devam et"
              : "Kaydet"}
        </Button>
      </div>
    </form>
  );
}
