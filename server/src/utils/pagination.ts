// Pagination helpers shared by every list endpoint.
//
// Two styles are used:
//  - cursor (keyset): feed + "my posts" - stable while new posts arrive.
//  - offset: small per-user lists (followers, saved, liked, profile posts).
//
// Invalid input never throws; it falls back to sensible defaults so a bad
// query string can't take an endpoint down.

const toInt = (value: unknown): number | undefined => {
    if (typeof value !== 'string' || value.trim() === '') return undefined;
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : undefined;
};

export const parseLimit = (value: unknown, fallback = 10, max = 50) => {
    const limit = toInt(value) ?? fallback;
    return Math.min(Math.max(limit, 1), max);
};

export const parseOffset = (value: unknown) => Math.max(toInt(value) ?? 0, 0);

export type OffsetPage<T> = {
    items: T[];
    nextOffset: number | null;
};

// Callers fetch `limit + 1` rows; the extra row only proves another page
// exists and is never returned.
export const toOffsetPage = <T>(rows: T[], limit: number, offset: number): OffsetPage<T> => {
    const hasMore = rows.length > limit;
    return {
        items: hasMore ? rows.slice(0, limit) : rows,
        nextOffset: hasMore ? offset + limit : null,
    };
};

export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (value: unknown): value is string => typeof value === 'string' && UUID_REGEX.test(value);
