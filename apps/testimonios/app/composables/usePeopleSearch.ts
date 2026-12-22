import type { Protagonist } from "#layers/catalog/shared/types/Protagonist";

/** The people whose name or role holds `query`, accents and case aside; everyone when it is blank. */
export const usePeopleSearch = <T extends Protagonist>(
    people: MaybeRefOrGetter<T[]>,
    query: MaybeRefOrGetter<string>,
) => {
    // Normalised once per list, not once per person on every keystroke
    const keyed = computed(() =>
        toValue(people).map((person) => ({
            person,
            key: normalizeText(`${person.name} ${person.role ?? ""}`),
        })),
    );

    return computed(() => {
        const term = normalizeText(toValue(query).trim());

        return term
            ? keyed.value.filter(({ key }) => key.includes(term)).map(({ person }) => person)
            : toValue(people);
    });
};
