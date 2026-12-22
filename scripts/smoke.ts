import { readFile } from 'node:fs/promises'
import { runSmoke, smokeChecks } from '../lib/smoke.ts'

const site = JSON.parse(await readFile('src/_data/site.json', 'utf8'))

const results = await runSmoke(smokeChecks(site.url), fetch)

for (const { url, failures } of results) {
  if (failures.length === 0) {
    console.log(`ok   ${url}`)
  } else {
    console.error(`FAIL ${url}: ${failures.join('; ')}`)
  }
}

process.exit(results.some(({ failures }) => failures.length > 0) ? 1 : 0)
