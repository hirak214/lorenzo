"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PhotoUpload } from "./photo-upload";
import { createListing, updateListing } from "@/lib/actions/listing-actions";
import { AMENITY_LABELS, ITEM_CATEGORY_LABELS } from "@/lib/constants";
import type { ListingType, HousingCategory, SpotType, GenderPreference, DietaryPreference, ItemCategory, ItemCondition, Amenity } from "@/types";

type Step = "type" | "photos" | "details" | "preview";

interface ListingFormProps {
  existing?: any | null;
}

export function ListingForm({ existing }: ListingFormProps) {
  const router = useRouter();
  const isEditing = !!existing;

  const [step, setStep] = useState<Step>(isEditing ? "details" : "type");
  const [submitting, setSubmitting] = useState(false);

  // Shared fields
  const [type, setType] = useState<ListingType>(existing?.type ?? "housing");
  const [title, setTitle] = useState(existing?.title ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [images, setImages] = useState<string[]>(existing?.images ?? []);

  // Housing fields
  const [housingCategory, setHousingCategory] = useState<HousingCategory>(existing?.housing?.category ?? "sublease");
  const [spotType, setSpotType] = useState<SpotType>(existing?.housing?.spotType ?? "private");
  const [bedrooms, setBedrooms] = useState(existing?.housing?.bedrooms ?? 3);
  const [bathrooms, setBathrooms] = useState(existing?.housing?.bathrooms ?? 3);
  const [rent, setRent] = useState(existing?.housing?.rent ?? 0);
  const [utilitiesIncluded, setUtilitiesIncluded] = useState(existing?.housing?.utilitiesIncluded ?? false);
  const [negotiable, setNegotiable] = useState(existing?.housing?.negotiable ?? false);
  const [gender, setGender] = useState<GenderPreference>(existing?.housing?.gender ?? "any");
  const [dietary, setDietary] = useState<DietaryPreference>(existing?.housing?.dietary ?? "any");
  const [furnished, setFurnished] = useState(existing?.housing?.furnished ?? false);
  const [floor, setFloor] = useState(existing?.housing?.floor ?? 1);
  const [startDate, setStartDate] = useState(existing?.housing?.startDate?.split("T")[0] ?? "");
  const [endDate, setEndDate] = useState(existing?.housing?.endDate?.split("T")[0] ?? "");
  const [parkingAvailable, setParkingAvailable] = useState(existing?.housing?.parking?.available ?? false);
  const [parkingType, setParkingType] = useState(existing?.housing?.parking?.type ?? "fixed");
  const [parkingLevel, setParkingLevel] = useState(existing?.housing?.parking?.level ?? "");
  const [amenities, setAmenities] = useState<Amenity[]>(existing?.housing?.amenities ?? []);

  // Item fields
  const [itemCategory, setItemCategory] = useState<ItemCategory>(existing?.item?.category ?? "furniture");
  const [itemPrice, setItemPrice] = useState(existing?.item?.price ?? 0);
  const [isFree, setIsFree] = useState(existing?.item?.price === 0);
  const [condition, setCondition] = useState<ItemCondition>(existing?.item?.condition ?? "good");
  const [pickupFloor, setPickupFloor] = useState(existing?.item?.pickupFloor ?? 0);

  const maxPhotos = type === "housing" ? 8 : 5;

  const toggleAmenity = (a: Amenity) => {
    setAmenities((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const data: any = { type, title, description, images };

    if (type === "housing") {
      data.housing = {
        category: housingCategory, spotType, bedrooms, bathrooms,
        rent, utilitiesIncluded, negotiable, gender, dietary,
        furnished, floor, startDate: new Date(startDate), endDate: new Date(endDate),
        parking: parkingAvailable ? { available: true, type: parkingType, level: parkingLevel || undefined } : undefined,
        amenities,
      };
    } else {
      data.item = {
        category: itemCategory, price: isFree ? 0 : itemPrice,
        condition, pickupFloor: pickupFloor || undefined,
      };
    }

    if (isEditing) {
      await updateListing(existing._id, data);
      router.push(`/listing/${existing._id}`);
    } else {
      const listing = await createListing(data);
      router.push(`/listing/${listing._id}`);
    }
  };

  // --- Step: Type Selection ---
  if (step === "type") {
    return (
      <div className="grid grid-cols-2 gap-space-5">
        {(["housing", "item"] as const).map((t) => (
          <button
            key={t}
            onClick={() => { setType(t); setStep("photos"); }}
            className={`p-space-8 border text-center transition-all hover:shadow-md ${
              type === t ? "border-accent-cardinal" : "border-border-default"
            }`}
          >
            <div className="font-display text-h2 mb-space-2">
              {t === "housing" ? "Housing" : "Item"}
            </div>
            <div className="text-small text-text-secondary">
              {t === "housing" ? "Sublease, lease transfer, or roommate search" : "Furniture, electronics, or free stuff"}
            </div>
          </button>
        ))}
      </div>
    );
  }

  // --- Step: Photos ---
  if (step === "photos") {
    return (
      <div>
        <h2 className="font-display text-h3 mb-space-5">Photos</h2>
        <PhotoUpload images={images} onChange={setImages} maxPhotos={maxPhotos} />
        <div className="flex gap-space-3 mt-space-6">
          {!isEditing && <Button variant="secondary" onClick={() => setStep("type")}>Back</Button>}
          <Button onClick={() => setStep("details")}>Continue</Button>
        </div>
      </div>
    );
  }

  // --- Step: Details ---
  if (step === "details") {
    return (
      <div>
        <h2 className="font-display text-h3 mb-space-5">Details</h2>

        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={type === "housing" ? "e.g. Private Room" : "e.g. IKEA Desk"} className="mb-space-4" />

        {type === "housing" ? (
          <div className="space-y-space-4">
            {/* Category */}
            <div>
              <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Category</label>
              <div className="flex gap-space-2">
                {(["sublease", "lease-transfer", "roommate-search"] as const).map((c) => (
                  <button key={c} onClick={() => setHousingCategory(c)} className={`px-space-4 py-space-2 text-caption uppercase tracking-[1px] border ${housingCategory === c ? "bg-text-primary text-text-inverse border-text-primary" : "border-border-default text-text-secondary"}`}>
                    {c.replace("-", " ")}
                  </button>
                ))}
              </div>
            </div>

            {/* Spot type */}
            <div>
              <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Room Type</label>
              <div className="flex gap-space-2">
                {(["private", "shared", "hall"] as const).map((s) => (
                  <button key={s} onClick={() => setSpotType(s)} className={`px-space-4 py-space-2 text-caption uppercase tracking-[1px] border ${spotType === s ? "bg-text-primary text-text-inverse border-text-primary" : "border-border-default text-text-secondary"}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-space-4">
              <Input label="Bedrooms" type="number" min={1} max={6} value={bedrooms} onChange={(e) => setBedrooms(Number(e.target.value))} />
              <Input label="Bathrooms" type="number" min={1} max={6} value={bathrooms} onChange={(e) => setBathrooms(Number(e.target.value))} />
            </div>

            <div className="grid grid-cols-2 gap-space-4">
              <Input label="Monthly Rent ($)" type="number" min={0} value={rent} onChange={(e) => setRent(Number(e.target.value))} />
              <Input label="Floor" type="number" min={1} max={30} value={floor} onChange={(e) => setFloor(Number(e.target.value))} />
            </div>

            <div className="flex gap-space-5 flex-wrap">
              {[
                { label: "Utilities Included", value: utilitiesIncluded, set: setUtilitiesIncluded },
                { label: "Negotiable", value: negotiable, set: setNegotiable },
                { label: "Furnished", value: furnished, set: setFurnished },
              ].map(({ label, value, set }) => (
                <label key={label} className="flex items-center gap-space-2 text-small text-text-secondary cursor-pointer">
                  <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} className="accent-accent-cardinal" />
                  {label}
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-space-4">
              <div>
                <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Gender Preference</label>
                <select value={gender} onChange={(e) => setGender(e.target.value as GenderPreference)} className="w-full border border-border-default bg-surface-primary p-space-3 text-body">
                  <option value="any">Any</option>
                  <option value="female">Female only</option>
                  <option value="male">Male only</option>
                </select>
              </div>
              <div>
                <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Dietary</label>
                <select value={dietary} onChange={(e) => setDietary(e.target.value as DietaryPreference)} className="w-full border border-border-default bg-surface-primary p-space-3 text-body">
                  <option value="any">Any</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="non-vegetarian">Non-vegetarian</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-space-4">
              <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              <Input label="End Date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>

            {/* Parking */}
            <label className="flex items-center gap-space-2 text-small text-text-secondary cursor-pointer">
              <input type="checkbox" checked={parkingAvailable} onChange={(e) => setParkingAvailable(e.target.checked)} className="accent-accent-cardinal" />
              Parking Available
            </label>
            {parkingAvailable && (
              <div className="grid grid-cols-2 gap-space-4 pl-space-5">
                <div>
                  <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Parking Type</label>
                  <select value={parkingType} onChange={(e) => setParkingType(e.target.value)} className="w-full border border-border-default bg-surface-primary p-space-3 text-body">
                    <option value="fixed">Fixed</option>
                    <option value="tandem">Tandem</option>
                  </select>
                </div>
                <Input label="Parking Level" value={parkingLevel} onChange={(e) => setParkingLevel(e.target.value)} placeholder="e.g. B1" />
              </div>
            )}

            {/* Amenities */}
            <div>
              <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Amenities</label>
              <div className="flex flex-wrap gap-space-2">
                {(Object.keys(AMENITY_LABELS) as Amenity[]).map((a) => (
                  <button key={a} onClick={() => toggleAmenity(a)} className={`text-caption px-space-3 py-[4px] border ${amenities.includes(a) ? "bg-accent-cardinal text-text-inverse border-accent-cardinal" : "border-border-default text-text-secondary"}`}>
                    {AMENITY_LABELS[a]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Item fields */
          <div className="space-y-space-4">
            <div>
              <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Category</label>
              <select value={itemCategory} onChange={(e) => setItemCategory(e.target.value as ItemCategory)} className="w-full border border-border-default bg-surface-primary p-space-3 text-body">
                {(Object.entries(ITEM_CATEGORY_LABELS)).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-space-4">
              <label className="flex items-center gap-space-2 text-small text-text-secondary cursor-pointer">
                <input type="checkbox" checked={isFree} onChange={(e) => { setIsFree(e.target.checked); if (e.target.checked) setItemPrice(0); }} className="accent-accent-cardinal" />
                Free
              </label>
              {!isFree && <Input label="Price ($)" type="number" min={0} value={itemPrice} onChange={(e) => setItemPrice(Number(e.target.value))} />}
            </div>

            <div>
              <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Condition</label>
              <div className="flex gap-space-2">
                {(["new", "like-new", "good", "fair"] as const).map((c) => (
                  <button key={c} onClick={() => setCondition(c)} className={`px-space-4 py-space-2 text-caption uppercase tracking-[1px] border ${condition === c ? "bg-text-primary text-text-inverse border-text-primary" : "border-border-default text-text-secondary"}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <Input label="Pickup Floor" type="number" min={0} value={pickupFloor} onChange={(e) => setPickupFloor(Number(e.target.value))} />
          </div>
        )}

        {/* Description (shared) */}
        <div className="mt-space-4">
          <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Tell potential roommates or buyers about this listing..." className="w-full border border-border-default bg-surface-primary p-space-4 text-body text-text-primary resize-none outline-none focus:border-accent-cardinal" />
        </div>

        <div className="flex gap-space-3 mt-space-6">
          <Button variant="secondary" onClick={() => setStep("photos")}>Back</Button>
          <Button onClick={() => setStep("preview")}>Preview</Button>
        </div>
      </div>
    );
  }

  // --- Step: Preview ---
  return (
    <div>
      <h2 className="font-display text-h3 mb-space-5">Preview</h2>

      {/* Photo preview */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-[2px] mb-space-5 h-[200px]">
          {images.slice(0, 3).map((url, i) => (
            <img key={url} src={url} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
          ))}
        </div>
      )}

      <h3 className="font-display text-h2 mb-space-2">{title || "Untitled"}</h3>

      {type === "housing" && (
        <div className="space-y-space-2 mb-space-4">
          <div className="flex gap-space-2">
            <Badge>{housingCategory.replace("-", " ")}</Badge>
            <Badge>{spotType}</Badge>
          </div>
          <div className="text-price text-accent-cardinal">${rent}<span className="text-small text-text-tertiary">/mo</span></div>
          <div className="text-small text-text-secondary">{bedrooms}B{bathrooms}B &middot; Floor {floor} &middot; {gender}</div>
        </div>
      )}

      {type === "item" && (
        <div className="space-y-space-2 mb-space-4">
          <Badge>{ITEM_CATEGORY_LABELS[itemCategory]}</Badge>
          <div className="text-price text-accent-cardinal">{isFree ? "Free" : `$${itemPrice}`}</div>
          <div className="text-small text-text-secondary">{condition} &middot; Floor {pickupFloor}</div>
        </div>
      )}

      {description && <p className="text-body text-text-secondary whitespace-pre-line mb-space-6">{description}</p>}

      <div className="flex gap-space-3">
        <Button variant="secondary" onClick={() => setStep("details")}>Edit</Button>
        <Button onClick={handleSubmit} disabled={submitting || !title}>
          {submitting ? "Publishing..." : isEditing ? "Save Changes" : "Publish"}
        </Button>
      </div>
    </div>
  );
}
