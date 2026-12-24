// Publishes due scheduled posts at 9:00 AM Singapore time (01:00 UTC).
// GitHub's scheduled workflow (cron-publish-scheduled.yml) runs hours late,
// so it stays only as a backup. Runs on the live (production) deploy only.
export default async () => {
  const res = await fetch(`${process.env.URL}/api/cron/publish-scheduled`, {
    headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
  });
  console.log(res.status, await res.text());
};

export const config = { schedule: "0 1 * * *" };
