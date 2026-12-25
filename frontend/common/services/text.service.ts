/** "Mumbai Strikers Club" → "MS". */
export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("") || "?";

/** "Aarav Deshmukh" → "Aarav D." */
export const shortNameOf = (name: string) => {
  const [first, last] = name.trim().split(/\s+/);
  return last ? `${first} ${last[0]!.toUpperCase()}.` : (first ?? name);
};

export const pluralise = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** The backend stores role names in lower case: "goalkeeper" → "Goalkeeper". */
export const roleLabel = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);
