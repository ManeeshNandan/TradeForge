# Release qualification

## Qualified baseline: v1.0.0 RC5

Commit: 0f4ecaad5e9a1a3f5c1326530ce2043473bc4c15

[GitHub Actions run 67](https://github.com/ManeeshNandan/TradeForge/actions/runs/48766579803): unit, browser and deployed-site jobs all succeeded. Browser checks cover synthetic demo workflows at desktop and mobile Chromium viewports; this does not establish live Binance connectivity or Safari compatibility.

[Browser screenshot archive](https://github.com/ManeeshNandan/TradeForge/actions/runs/48766579803/artifacts/16511998658) (expires March 11, 2027).

## Release procedure

1. Confirm repository-wide licence intent. Preserve existing MIT notices and comply with GPL-marked modules.
2. Review the exact candidate commit and require successful unit, browser and deployment jobs.
3. Manually verify live feed access from the intended user region, including disconnect behavior. Verify mobile Safari if claiming support.
4. Check the deployed version matches the candidate; HTTP asset checks alone do not prove exact deployment revision.
5. After maintainer acceptance, publish the stable tag and release notes. Do not overwrite an existing tag.

## Proposed release notes

TradeForge 1.0 introduces browser-based market charts, scanner, virtual accounts, no-code strategies, historical backtests, risk analytics, journal, theoretical options models and historical replay. No real orders or required demo credentials. See README for model assumptions and known limitations.

## Remaining limitations

Live exchange availability, exact deployed revision, licensing decision and maintainer acceptance remain unverified. Screenshot archives are temporary; repository-embedded screenshots are not yet present.
