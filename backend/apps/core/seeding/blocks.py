"""Tiny constructors for StreamField block data."""


def p(text: str) -> dict:
    return {"type": "paragraph", "value": f"<p>{text}</p>"}


def h(text: str) -> dict:
    return {"type": "heading", "value": text}
