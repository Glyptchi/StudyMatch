import "server-only";
import catalog from "@/data/education/catalog.json";
import priorities from "@/data/education/priorities.json";
import { isUniversityLevel, universityLevels, type ProgramOption, type UniversityOption } from "@/lib/education-options";

type University = UniversityOption & { programs: string[][] };
const universities: University[] = catalog;
const byId = new Map(universities.map(university => [university.id, university]));
const normalize = (value: string) => value.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
// An editable starting order, not an official ranking or a count of our users.
const preferred = new Map(priorities.map((university, index) => [university.id, { index, aliases: university.aliases.map(normalize) }]));
const indexed = universities.map(university => {
  const search = normalize(university.name);
  const counts: Record<string, number> = {};
  for (const program of university.programs) counts[program[2]] = (counts[program[2]] ?? 0) + 1;
  return { university, search, counts, acronym: search.split(" ").map(word => word[0]).join(""), preferred: preferred.get(university.id) };
});

export function searchUniversities(level: string, query: string) {
  if (!isUniversityLevel(level)) return { items: [], total: 0 };
  const search = normalize(query);
  const tokens = search.split(" ").filter(Boolean);
  const matches = indexed.flatMap(entry => {
    const count = universityLevels[level].reduce((sum, programLevel) => sum + (entry.counts[programLevel] ?? 0), 0);
    const haystack = `${entry.search} ${entry.preferred?.aliases.join(" ") ?? ""}`;
    if (!count || (search && !tokens.every(token => haystack.includes(token)) && entry.acronym !== search)) return [];
    const relevance = !search ? 4 : entry.search === search ? 0 : entry.preferred?.aliases.includes(search) ? 1 : entry.acronym === search ? 2 : entry.search.startsWith(search) ? 3 : 4;
    return [{ ...entry, count, relevance }];
  });
  matches.sort((a, b) => a.relevance - b.relevance
    || (a.preferred?.index ?? Number.MAX_SAFE_INTEGER) - (b.preferred?.index ?? Number.MAX_SAFE_INTEGER)
    || b.count - a.count
    || a.university.name.localeCompare(b.university.name, "id")
    || a.university.id.localeCompare(b.university.id));
  return { items: matches.slice(0, 25).map(({ university: { id, name, province } }) => ({ id, name, province })), total: matches.length };
}

export function getUniversityPrograms(level: string, id: string) {
  const university = byId.get(id);
  if (!university || !isUniversityLevel(level)) return null;
  const items: ProgramOption[] = university.programs.filter(program => universityLevels[level].includes(program[2]))
    .map(([code, name, programLevel]) => ({ id: `${id}:${code}:${programLevel}`, name, level: programLevel }));
  return { items, total: items.length };
}
