import { test, expect, devices } from '@playwright/test'

test.use({ ...devices['Pixel 7'], defaultBrowserType: 'chromium' })

for (const url of ['/', '/en/', '/ru/']) {
  test('cold Android load and input under throttling ' + url, async ({ page }) => {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: 1600000 / 8,
      uploadThroughput: 750000 / 8,
    })
    const previews = []
    page.on('request', (request) => {
      if (/\/tasks-\d+\.avif$/.test(request.url())) previews.push(request.url())
    })
    const response = await page.goto(url)
    expect(response.status()).toBe(200)
    await expect(page.locator('.phone-title')).toBeVisible({ timeout: 15000 })
    await page.waitForLoadState('networkidle')
    const bytes = await page.evaluate(() =>
      ['navigation', 'resource']
        .flatMap((t) => performance.getEntriesByType(t))
        .reduce((sum, entry) => sum + entry.transferSize, 0),
    )
    expect(previews.length).toBeLessThanOrEqual(1)
    expect(bytes).toBeGreaterThan(0)
    expect(bytes).toBeLessThanOrEqual(350000)
    await page.locator('#quick-task').fill('Tomorrow 17:25 Test #PDP !high')
    await page.locator('#quick-task').press('Enter')
    await expect(page.locator('.task.inserted')).toContainText('Test')
  })
}
