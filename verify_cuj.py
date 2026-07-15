from playwright.sync_api import sync_playwright

def run_cuj(page):
    page.goto("http://localhost:3003")
    page.wait_for_timeout(1000)

    # Fill out the form
    page.get_by_placeholder("Our first date...").fill("Our First Date")
    page.wait_for_timeout(500)

    page.locator('input[type="datetime-local"]').fill("2024-02-14T19:00")
    page.wait_for_timeout(500)

    page.get_by_placeholder("It was a magical evening...").fill("We had dinner at a lovely Italian restaurant.")
    page.wait_for_timeout(500)

    # Check the alarm checkbox
    page.locator('input[type="checkbox"]').check()
    page.wait_for_timeout(500)

    page.get_by_role("button", name="Save Memory").click()
    page.wait_for_timeout(2000)

    # Take screenshot at the key moment
    page.screenshot(path="/home/jules/verification/screenshots/verification.png")
    page.wait_for_timeout(2000)

if __name__ == "__main__":
    import os
    os.makedirs("/home/jules/verification/videos", exist_ok=True)
    os.makedirs("/home/jules/verification/screenshots", exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            record_video_dir="/home/jules/verification/videos"
        )
        page = context.new_page()
        try:
            run_cuj(page)
        finally:
            context.close()
            browser.close()