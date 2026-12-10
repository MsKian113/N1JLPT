"""Crawler hỗ trợ cả trang tĩnh (httpx) và trang động (Playwright) có kiểm tra robots.txt."""

from __future__ import annotations

import asyncio
from typing import Optional

import httpx
from bs4 import BeautifulSoup

from compliance import USER_AGENT, check_url_allowed


async def fetch_html(url: str, use_playwright: bool = False) -> Optional[str]:
    allowed, reason = check_url_allowed(url)
    if not allowed:
        print(f"[BLOCKED] {reason}")
        return None

    if not use_playwright:
        async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}, follow_redirects=True, timeout=15) as client:
            resp = await client.get(url)
            resp.raise_for_status()
            return resp.text

    from playwright.async_api import async_playwright

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        try:
            page = await browser.new_page(user_agent=USER_AGENT)
            await page.goto(url, wait_until="networkidle", timeout=30000)
            return await page.content()
        finally:
            await browser.close()


def extract_text_blocks(html: str, css_selector: str = "article, main") -> list[str]:
    soup = BeautifulSoup(html, "html.parser")
    nodes = soup.select(css_selector) or [soup]
    return [n.get_text("\n", strip=True) for n in nodes if n.get_text(strip=True)]


if __name__ == "__main__":
    import sys

    if len(sys.argv) < 2:
        print("Cách dùng: python pipeline/crawler.py <URL> [--playwright]")
        raise SystemExit(1)

    target_url = sys.argv[1]
    dynamic = "--playwright" in sys.argv
    html = asyncio.run(fetch_html(target_url, use_playwright=dynamic))
    if html:
        blocks = extract_text_blocks(html)
        print(f"Đã tải {len(html)} bytes, trích được {len(blocks)} khối nội dung.")
