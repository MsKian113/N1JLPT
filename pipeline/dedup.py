"""Chuẩn hóa văn bản tiếng Nhật và tạo mã băm SHA-256 chống trùng lặp câu hỏi."""

import hashlib
import re
import unicodedata


def normalize_japanese(text: str) -> str:
    text = unicodedata.normalize("NFKC", text or "")
    text = re.sub(r"\s+", "", text)
    return text.strip()


def compute_content_hash(question: str, options: list[str]) -> str:
    norm_q = normalize_japanese(question)
    norm_opts = "|".join(normalize_japanese(o) for o in options)
    payload = f"{norm_q}|{norm_opts}".encode("utf-8")
    return hashlib.sha256(payload).hexdigest()
