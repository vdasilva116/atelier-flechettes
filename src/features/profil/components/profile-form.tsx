"use client";

import { useActionState } from "react";
import { updateProfile } from "../actions";
import type { MyProfile } from "../queries";
import { Button, Field, Input, Textarea } from "@/components/ui";

export function ProfileForm({ profile }: { profile: MyProfile }) {
  const [state, action, pending] = useActionState(updateProfile, undefined);

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nom">
          <Input
            name="name"
            defaultValue={profile.name}
            required
            maxLength={80}
            autoComplete="name"
          />
        </Field>
        <Field label="Email" hint="L’email sert à la connexion, il ne se modifie pas ici.">
          <Input value={profile.email} disabled readOnly />
        </Field>
        <Field label="Ville">
          <Input
            name="city"
            defaultValue={profile.city ?? ""}
            maxLength={80}
            placeholder="Lyon"
            autoComplete="address-level2"
          />
        </Field>
        <Field label="Téléphone">
          <Input
            name="phone"
            type="tel"
            defaultValue={profile.phone ?? ""}
            maxLength={30}
            placeholder="+33 6 12 34 56 78"
            autoComplete="tel"
          />
        </Field>
        <Field label="Site web" className="sm:col-span-2">
          <Input
            name="website"
            type="url"
            defaultValue={profile.website ?? ""}
            maxLength={200}
            placeholder="https://exemple.fr"
            autoComplete="url"
          />
        </Field>
        <Field label="Bio" className="sm:col-span-2">
          <Textarea
            name="bio"
            defaultValue={profile.bio ?? ""}
            maxLength={500}
            rows={4}
            placeholder="Quelques mots sur toi…"
          />
        </Field>
      </div>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        <p role="status" className="text-sm">
          {state?.error && <span className="text-danger">{state.error}</span>}
          {state?.saved && !pending && <span className="text-ink-muted">Profil enregistré ✓</span>}
        </p>
      </div>
    </form>
  );
}
