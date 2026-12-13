import type { MyProfile } from "../queries";

const memberSince = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/** Carte de présentation : avatar à initiales et infos principales. */
export function ProfileSummary({ profile }: { profile: MyProfile }) {
  const details = [profile.city, profile.phone].filter(Boolean);

  return (
    <div className="flex flex-col items-center text-center">
      <div className="bg-accent-soft text-accent font-display flex size-20 items-center justify-center rounded-full text-2xl font-semibold">
        {initials(profile.name)}
      </div>
      <p className="font-display mt-4 text-xl font-semibold">{profile.name}</p>
      <p className="text-ink-muted text-sm">{profile.email}</p>
      {details.length > 0 && <p className="text-ink-muted mt-2 text-sm">{details.join(" · ")}</p>}
      {profile.website && (
        <a
          href={profile.website}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent mt-1 text-sm break-all hover:underline"
        >
          {profile.website.replace(/^https?:\/\//, "")}
        </a>
      )}
      {profile.bio && <p className="mt-4 text-sm whitespace-pre-line">{profile.bio}</p>}
      <p className="text-ink-muted mt-4 text-xs">
        Membre depuis {memberSince.format(profile.createdAt)}
      </p>
    </div>
  );
}
