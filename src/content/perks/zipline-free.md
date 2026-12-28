---
company: Zipline
title: "Zipline free plan"
summary: "Run GitHub Actions jobs on hosted Linux runners with a monthly allowance that works on every machine size."
perkType: "free"
amountDisplay: "12,000 vCPU-minutes per month"
eligibility: "Available through the public plan to GitHub organizations and personal accounts, without a startup application."
fundingStages: ["Bootstrapped", "Pre-seed", "Seed", "Series A", "Series B"]
regions:
  - Global
categories:
  - Developer Tools
  - DevOps
  - CI/CD
applyUrl: https://zipline.fast/app
sourceUrl: https://zipline.fast/pricing
lastVerified: 2026-12-28
verified: false
isActive: true
changedAt: 2026-12-28
---

**How to start**

Sign in with GitHub and choose the repositories Zipline may serve. Then set `runs-on: zipline` for the Linux jobs you want to move. No payment card is needed for the free minutes.

**Limits and costs**

A job uses one vCPU-minute per vCPU for each minute it runs. 12,000 vCPU-minutes cover 6,000 minutes on the 2 vCPU size or 1,500 on 8 vCPU. The allowance starts again each month and has no end date.

After it, each vCPU-minute costs $0.001, billed by the millisecond. The first 500 GiB of Actions cache per organization are free, then $0.030 per GiB a month. Docker layer caching is off by default and always billed. Jobs on macOS, Windows, Arm or GPUs stay on other runners.
