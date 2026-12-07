import { plural, when, type Stats } from './api';

const Heading = ({ children }: { children: string }) => (
  <h2 className="border-b border-white/30 pb-3 text-lg font-medium text-white">{children}</h2>
);

export function Audience({ stats }: { stats: Stats }) {
  const { users, visits } = stats;
  const today = visits.days.find((d) => d.day === new Date().toISOString().slice(0, 10))?.visitors ?? 0;
  const month = visits.days.reduce((sum, d) => sum + d.visitors, 0);

  return (
    <div className="space-y-14">
      <section>
        <Heading>Visitors</Heading>
        <p className="mt-4 text-white">{today} today, {month} in the last 30 days</p>
        {visits.pages.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500">Counting starts once the site visits come in.</p>
        ) : (
          <dl className="mt-4 text-sm">
            {visits.pages.map((page) => (
              <div key={page.path} className="flex justify-between border-t border-white/10 py-2">
                <dt className="text-gray-300">{page.path === '/' ? 'Home' : page.path.slice(1)}</dt>
                <dd className="font-mono text-gray-500">{page.views}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section>
        <Heading>Sign-ups</Heading>
        <p className="mt-4 text-white">{plural(users.total, 'account')}, {users.thisWeek} new this week</p>
        <ul className="mt-4 text-sm">
          {users.recent.map((user) => (
            <li key={user.email} className="border-t border-white/10 py-2">
              <p className="break-all text-gray-300">{user.email}</p>
              <p className="text-gray-600">Joined {when(user.joined)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
