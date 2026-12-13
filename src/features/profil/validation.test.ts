import { describe, expect, it } from "vitest";
import { profileInput } from "./validation";

const base = { name: "Vincent", bio: "", city: "", phone: "", website: "" };

describe("profileInput", () => {
  it("accepte un profil minimal et transforme les champs vides en null", () => {
    const result = profileInput.safeParse(base);
    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      name: "Vincent",
      bio: null,
      city: null,
      phone: null,
      website: null,
    });
  });

  it("accepte un profil complet", () => {
    const result = profileInput.safeParse({
      name: "  Vincent  ",
      bio: "Bricoleur du dimanche",
      city: "Lyon",
      phone: "+33 6 12 34 56 78",
      website: "https://exemple.fr",
    });
    expect(result.success).toBe(true);
    expect(result.data?.name).toBe("Vincent");
  });

  it("refuse un nom vide ou fait d'espaces", () => {
    expect(profileInput.safeParse({ ...base, name: "   " }).success).toBe(false);
  });

  it("refuse une bio trop longue", () => {
    expect(profileInput.safeParse({ ...base, bio: "a".repeat(501) }).success).toBe(false);
  });

  it("refuse un téléphone ou un site invalides", () => {
    expect(profileInput.safeParse({ ...base, phone: "abc" }).success).toBe(false);
    expect(profileInput.safeParse({ ...base, website: "pas un site" }).success).toBe(false);
    expect(profileInput.safeParse({ ...base, website: "javascript:alert(1)" }).success).toBe(false);
  });
});
