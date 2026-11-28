export type ChangelogEntry = { hash: string; date: string; message: string }

export type BuildInfo = {
  version: string
  commit: string
  builtAt: string
  changelog: ChangelogEntry[]
}

export const buildInfo: BuildInfo = {
  version: '2.1.7',
  commit: '173c058',
  builtAt: '2026-11-28T08:55:19.906Z',
  changelog: [
    {
      "hash": "173c058",
      "date": "2026-11-28",
      "message": "fix: replace main native scrollbar with overlay rail and polish global scrollbars"
    },
    {
      "hash": "8529c08",
      "date": "2026-11-22",
      "message": "docs: update README for v2.1 features, architecture, and deployment"
    },
    {
      "hash": "a23d5ee",
      "date": "2026-11-21",
      "message": "chore: release 2.1.6"
    },
    {
      "hash": "046b91f",
      "date": "2026-11-21",
      "message": "feat: redesign dashboard KPI row with Bento cards, segmented bar, and donut gauge"
    },
    {
      "hash": "009b238",
      "date": "2026-11-21",
      "message": "chore: release 2.1.5"
    },
    {
      "hash": "28388c4",
      "date": "2026-11-21",
      "message": "fix: clip sticky layers to card radius and add jump-to-date picker"
    },
    {
      "hash": "c34fd7d",
      "date": "2026-11-21",
      "message": "chore: release 2.1.4"
    },
    {
      "hash": "457179b",
      "date": "2026-11-21",
      "message": "fix: replace native SideNav scrollbar with overlay rail"
    },
    {
      "hash": "acd3614",
      "date": "2026-11-21",
      "message": "chore: release 2.1.3"
    },
    {
      "hash": "ab04879",
      "date": "2026-11-21",
      "message": "feat: prevent chamber schedule overlap and redesign timeline header & sidebar"
    },
    {
      "hash": "efad1f0",
      "date": "2026-11-21",
      "message": "chore: release 2.1.2"
    },
    {
      "hash": "1b1341a",
      "date": "2026-11-21",
      "message": "fix: overlay timeline scrollbars and align sidebar controls"
    },
    {
      "hash": "13ba38a",
      "date": "2026-11-21",
      "message": "chore: release 2.1.1"
    },
    {
      "hash": "00c719d",
      "date": "2026-11-21",
      "message": "fix: restore 2.0.0 dashboard and schedule"
    },
    {
      "hash": "597aa2d",
      "date": "2026-11-21",
      "message": "chore: release 2.1.0"
    },
    {
      "hash": "e2f7c3e",
      "date": "2026-11-21",
      "message": "feat: complete 12-point UI optimization upgrade"
    },
    {
      "hash": "74a07c8",
      "date": "2026-11-20",
      "message": "chore: release 2.0.0"
    },
    {
      "hash": "2041744",
      "date": "2026-11-20",
      "message": "refactor: complete 4-phase security, performance, architecture, and CI upgrades"
    },
    {
      "hash": "9c545dd",
      "date": "2026-07-17",
      "message": "Merge remote-tracking branch 'origin/main'"
    },
    {
      "hash": "b13dfae",
      "date": "2026-07-17",
      "message": "chore: release 0.2.0"
    },
    {
      "hash": "ce5f94d",
      "date": "2026-07-17",
      "message": "chore: release 0.1.19"
    },
    {
      "hash": "d5e7f0b",
      "date": "2026-07-17",
      "message": "docs: add vibe coding disclaimer"
    },
    {
      "hash": "d07f98b",
      "date": "2026-07-08",
      "message": "chore: release 0.1.18"
    },
    {
      "hash": "4178a21",
      "date": "2026-04-02",
      "message": "feat: implement backend service for chamber usage logs with cost snapshotting and validation"
    },
    {
      "hash": "53a0dc2",
      "date": "2026-03-20",
      "message": "build: 更新版本号至0.1.16并添加测试配置"
    },
    {
      "hash": "4ad9c8c",
      "date": "2026-03-20",
      "message": "build: 更新版本号至 0.1.15"
    },
    {
      "hash": "dbd779a",
      "date": "2026-03-20",
      "message": "build: 在 tsconfig.json 中排除测试文件"
    },
    {
      "hash": "8a6cbfb",
      "date": "2026-03-20",
      "message": "feat: Introduce a new backend project with its own TypeScript configuration and dependencies, and increment the root package version."
    },
    {
      "hash": "c20f621",
      "date": "2026-03-20",
      "message": "feat: Initialize backend project with dedicated package and TypeScript configurations."
    },
    {
      "hash": "409aa49",
      "date": "2026-03-20",
      "message": "feat: Add new ScrollingTimeline component with its styles."
    }
  ],
}
