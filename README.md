# Maestro for Activepieces

Create a narrated video from a text brief through Ace Data Cloud and pass the result to later flow steps. [Public Maestro API](https://docs.acedata.cloud/openapi/maestro.json)

## Quick start

1. Install `@acedatacloud/piece-maestro` at the version you want to run in Activepieces CE 0.94.0 or later.
2. Add **Submit narrated video**. Configure an application API key with Maestro access, choose a language, aspect ratio and duration from 5 to 300 seconds, and confirm the billable generation. Keep step retries off for this create operation. [Applications](https://platform.acedata.cloud/console/applications?utm_source=activepieces&utm_medium=referral&utm_campaign=evergreen)
3. Store the returned `taskId`, then map it into **Get Maestro task** with the same application key. This action returns the current status and progress. When the original task succeeds, it returns an HTTPS `videoUrl`.

If submission times out, check application history before submitting again. Import the manual quickstart to see the action mapping. It starts with an empty connection and billing confirmation disabled. [Quickstart flow](examples/maestro-quickstart.json)

## Development

Use Node.js 24. Run `npm ci`, `npm test`, and `npm pack --dry-run`. The test suite uses fixtures. [MIT license](LICENSE)
