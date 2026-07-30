from playwright.sync_api import sync_playwright

def run_cuj(page):
    page.goto("http://localhost:3000")
    page.wait_for_timeout(2000)

    # 1. Create New Test
    page.get_by_role("button", name="Create New Test").click()
    page.wait_for_timeout(1000)

    page.get_by_placeholder("e.g., Biology Final Mock Test").fill("Math Mock Test")
    page.wait_for_timeout(500)

    # clear and fill number of questions
    page.locator('input[type="number"]').fill("3")
    page.wait_for_timeout(500)

    page.get_by_role("button", name="Continue to Answer Key").click()
    page.wait_for_timeout(500)

    # Set Answer Key: Q1: A, Q2: B, Q3: C
    # The structure uses buttons with options inside a div per question.
    # The easiest way is to select buttons by text inside the correct parent.
    # We can just click the first 'A', second 'B', third 'C' for simplicity since there are 3 rows.
    # We will locate the buttons by their text and click the ones at the right index.
    page.get_by_role("button", name="A", exact=True).nth(0).click()
    page.get_by_role("button", name="B", exact=True).nth(1).click()
    page.get_by_role("button", name="C", exact=True).nth(2).click()
    page.wait_for_timeout(500)

    page.get_by_role("button", name="Save OMR Set").click()
    page.wait_for_timeout(1000)

    # 2. Take Test
    page.get_by_role("button", name="Take Test").click()
    page.wait_for_timeout(1000)

    # Answer Questions: Q1: A (Correct), Q2: A (Incorrect), Q3: C (Correct)
    page.get_by_role("button", name="A", exact=True).nth(0).click()
    page.get_by_role("button", name="A", exact=True).nth(1).click()
    page.get_by_role("button", name="C", exact=True).nth(2).click()
    page.wait_for_timeout(500)

    # Take screenshot before submitting
    page.screenshot(path="/home/jules/verification/screenshots/before_submit.png")

    page.get_by_role("button", name="Submit Test").click()
    page.wait_for_timeout(1000)

    # Take screenshot at the key moment showing results
    page.screenshot(path="/home/jules/verification/screenshots/verification.png")
    page.wait_for_timeout(2000)

    # 3. View Results on Dashboard
    page.get_by_role("button", name="Back").click()
    page.wait_for_timeout(1000)

    # Should see "Recent Attempts" with "View Details" button
    page.get_by_role("button", name="View Details").click()
    page.wait_for_timeout(1000)

    page.screenshot(path="/home/jules/verification/screenshots/view_details.png")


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
