import 'server-only';
import { serverEnv } from '@/config/server-env';

export type VisitCount = { visitors: number; pageviews: number };
export type VisitGroup = VisitCount & { name: string };
// Why there are no numbers: nothing set up, or what Vercel answered.
export type VisitProblem = 'missing' | 'token' | 'project' | 'failed';

class VisitError extends Error {
  constructor(readonly problem: VisitProblem) {
    super(`Vercel Web Analytics: ${problem}`);
  }
}

const dayMs = 24 * 60 * 60 * 1000;
export const daysShown = 30;

async function ask<Data>(
  what: 'count' | 'aggregate',
  params: Record<string, string>,
): Promise<Data> {
  const token = serverEnv.ANALYTICS_TOKEN;
  const projectId = serverEnv.ANALYTICS_PROJECT_ID;
  const teamId = serverEnv.ANALYTICS_TEAM_ID;
  if (!token || !projectId) throw new VisitError('missing');

  const query = new URLSearchParams({
    projectId,
    ...(teamId && { teamId }),
    ...params,
  });
  const response = await fetch(
    `https://api.vercel.com/v1/query/web-analytics/visits/${what}?${query}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    },
  );
  if (response.status === 401 || response.status === 403)
    throw new VisitError('token');
  if (response.status === 404) throw new VisitError('project');
  if (!response.ok) throw new VisitError('failed');
  return ((await response.json()) as { data: Data }).data;
}

type Row = Partial<VisitCount> & Record<string, unknown>;

const countOf = (row: Partial<VisitCount>): VisitCount => ({
  visitors: row.visitors ?? 0,
  pageviews: row.pageviews ?? 0,
});

// Who visited the live site in the last 30 days, or why that can't be shown.
export async function visits() {
  const now = Date.now();
  const back = (days: number) => ({
    since: new Date(now - days * dayMs).toISOString(),
    until: new Date(now).toISOString(),
  });
  const total = async (days: number) =>
    countOf(await ask<Partial<VisitCount>>('count', back(days)));
  const groups = async (by: string, limit: number): Promise<VisitGroup[]> =>
    (
      await ask<Row[]>('aggregate', {
        ...back(daysShown),
        by,
        limit: String(limit),
      })
    )
      .map((row) => ({
        // Empty for what Vercel doesn't know, or puts together as "Others".
        name:
          typeof row[by] === 'string' && row[by] !== 'Others' ? row[by] : '',
        ...countOf(row),
      }))
      .toSorted(
        (a, b) =>
          Number(b.name !== '') - Number(a.name !== '') ||
          b.visitors - a.visitors,
      );

  try {
    const [day, week, month, days, countries, devices, systems, pages] =
      await Promise.all([
        total(1),
        total(7),
        total(daysShown),
        ask<Row[]>('aggregate', {
          ...back(daysShown),
          by: 'day',
          limit: '100',
        }),
        groups('country', 8),
        groups('deviceType', 5),
        // Android, iOS, Windows...
        groups('osName', 6),
        groups('requestPath', 10),
      ]);
    // Vercel may leave out days without visits.
    const byDay = new Map(
      days.map((row) => [String(row.timestamp).slice(0, 10), countOf(row)]),
    );
    return {
      problem: null,
      day,
      week,
      month,
      // The oldest first, as a chart reads.
      days: Array.from({ length: daysShown }, (_, index) => {
        const date = new Date(now - (daysShown - 1 - index) * dayMs)
          .toISOString()
          .slice(0, 10);
        return { date, ...(byDay.get(date) ?? countOf({})) };
      }),
      countries,
      devices,
      systems,
      pages,
    };
  } catch (error) {
    if (error instanceof VisitError) return { problem: error.problem };
    // The server log is the only place the owner can see why.
    // oxlint-disable-next-line no-console
    console.error('Visits not read', error);
    return { problem: 'failed' as const };
  }
}
