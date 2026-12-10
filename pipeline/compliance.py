"""Kiểm tra bản quyền & robots.txt trước khi thu thập bất kỳ URL nào."""

from urllib.parse import urlparse
from urllib.robotparser import RobotFileParser

import httpx

USER_AGENT = "N1JLPTStudyBot/1.0 (+personal-educational-research)"

# Chỉ cho phép crawl các domain đã kiểm tra giấy phép và cho phép thu thập
ALLOWED_DOMAINS: set[str] = {
    # Thêm domain đã kiểm tra bản quyền & ToS vào đây trước khi chạy crawler
}


def check_url_allowed(url: str, timeout: float = 10.0) -> tuple[bool, str]:
    parsed = urlparse(url)
    domain = parsed.netloc.lower()
    if domain not in ALLOWED_DOMAINS:
        return False, f"Domain '{domain}' chưa nằm trong ALLOWED_DOMAINS (cần kiểm tra bản quyền/ToS trước)."

    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    rp = RobotFileParser()
    try:
        resp = httpx.get(robots_url, headers={"User-Agent": USER_AGENT}, timeout=timeout, follow_redirects=True)
        if resp.status_code == 200:
            rp.parse(resp.text.splitlines())
            if not rp.can_fetch(USER_AGENT, url):
                return False, f"robots.txt không cho phép thu thập URL: {url}"
        elif resp.status_code in (401, 403):
            return False, f"Không truy cập được robots.txt ({resp.status_code}) — dừng để tuân thủ."
    except Exception as exc:
        return False, f"Lỗi kiểm tra robots.txt: {exc}"

    return True, "OK"
