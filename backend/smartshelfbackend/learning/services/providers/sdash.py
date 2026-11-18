from __future__ import annotations

import logging
from typing import Any

import requests
from django.conf import settings

from learning.services.providers.aloc import AlocQuestionNormalizerMixin
from learning.services.providers.aloc_errors import AlocProviderError
from learning.services.providers.base import BaseQuestionProvider

logger = logging.getLogger(__name__)

SESSION_LIMIT = 40


def parse_sdash_years(payload: Any) -> list[int]:
    """Read a year list from GET /v1/years. The bank returns integers, newest first."""
    rows: Any = payload.get("data") if isinstance(payload, dict) else payload
    if isinstance(rows, dict):
        rows = rows.get("years") or rows.get("data")
    if not isinstance(rows, list):
        return []
    years: list[int] = []
    for row in rows:
        raw = row.get("year") or row.get("examyear") if isinstance(row, dict) else row
        try:
            year = int(str(raw).strip())
        except (TypeError, ValueError):
            continue
        if 1980 <= year <= 2100 and year not in years:
            years.append(year)
    years.sort(reverse=True)
    return years


def questions_from_payload(payload: Any) -> list[dict[str, Any]]:
    """Turn a /v1/q body into the generic dicts the practice normalizer already accepts."""
    if isinstance(payload, list):
        rows = payload
    elif isinstance(payload, dict):
        inner = payload.get("data")
        if isinstance(inner, list):
            rows = inner
        elif isinstance(inner, dict):
            rows = [inner]
        else:
            rows = []
    else:
        rows = []

    generic: list[dict[str, Any]] = []
    for index, row in enumerate(rows):
        if not isinstance(row, dict):
            continue
        item = dict(row)
        section = item.get("section")
        question = item.get("question") or ""
        if isinstance(section, str) and section.strip() and isinstance(question, str):
            item["question"] = f"{section.strip()}\n\n{question}".strip()
        generic.append(AlocQuestionNormalizerMixin.to_generic(item, index))
    return generic


class SdashQuestionProvider(BaseQuestionProvider):
    """
    Past questions from SdashAPI (https://www.sdashapi.com/api/).
    The access token stays on this server. The app keeps calling SmartShelf.
    """

    name = "sdash"

    def __init__(self) -> None:
        self.base_url = getattr(
            settings,
            "SDASH_API_BASE_URL",
            "https://www.sdashapi.com/api",
        ).rstrip("/")
        self.token = getattr(settings, "SDASH_ACCESS_TOKEN", "") or ""
        self.timeout = float(getattr(settings, "SDASH_REQUEST_TIMEOUT", 20))

    def _headers(self) -> dict[str, str]:
        return {"Accept": "application/json", "AccessToken": self.token.strip()}

    def _exam_param(self, exam_type: str) -> str:
        et = exam_type.upper()
        if et == "WAEC":
            return "wassce"
        if et == "NECO":
            return "neco"
        if et in {"POST-UTME", "POST_UTME", "POSTUTME"}:
            return "post-utme"
        return "utme"

    def _read_error_message(self, data: Any, status: int) -> str:
        if isinstance(data, dict):
            for key in ("message", "error", "detail"):
                val = data.get(key)
                if isinstance(val, str) and val.strip():
                    return val.strip()
        return f"Sdash request failed (HTTP {status})"

    def _request_json(self, path: str, params: dict[str, Any] | None = None) -> Any:
        if not self.token.strip():
            raise AlocProviderError(
                "SDASH_ACCESS_TOKEN is not set on the SmartShelf server. "
                "Add it to SmartShelfRepo/.env and to the Render smartshelf-api environment."
            )

        url = f"{self.base_url}{path}"
        try:
            resp = requests.get(url, params=params or None, headers=self._headers(), timeout=self.timeout)
        except requests.RequestException as exc:
            logger.warning("Sdash network error %s: %s", url, exc)
            raise AlocProviderError(f"Could not reach Sdash at {self.base_url}.") from exc

        try:
            data = resp.json()
        except ValueError:
            data = None

        body_status = data.get("status") if isinstance(data, dict) else None
        failed = not resp.ok or (isinstance(body_status, int) and body_status >= 400)
        if failed:
            status = body_status if isinstance(body_status, int) else resp.status_code
            raise AlocProviderError(self._read_error_message(data, status))
        return data

    def fetch_available_years(self, *, subject: str, exam_type: str) -> list[int] | None:
        """Years the bank publishes. Sdash's year list is not split by subject."""
        _ = subject
        try:
            data = self._request_json("/v1/years", {"type": self._exam_param(exam_type)})
        except AlocProviderError as exc:
            logger.warning("Sdash year list failed for %s: %s", exam_type, exc)
            return None
        years = parse_sdash_years(data)
        return years or None

    def _fetch(self, *, exam_type: str, subject: str, year: int | None) -> list[dict[str, Any]]:
        params: dict[str, Any] = {
            "subject": subject.lower(),
            "type": self._exam_param(exam_type),
            "limit": SESSION_LIMIT,
        }
        if year and year > 0:
            params["year"] = year
        return questions_from_payload(self._request_json("/v1/q", params))

    @staticmethod
    def _item_year(item: dict[str, Any]) -> int | None:
        raw = item.get("year") or item.get("examyear")
        try:
            year = int(str(raw).strip())
        except (TypeError, ValueError):
            return None
        return year if 1980 <= year <= 2100 else None

    def fetch_questions(
        self,
        *,
        exam_type: str,
        subject: str,
        year: int,
        strict_year: bool = False,
    ) -> list[dict[str, Any]]:
        requested = year if year and year > 0 else None
        items = self._fetch(exam_type=exam_type, subject=subject, year=requested)
        if requested:
            exact = [item for item in items if self._item_year(item) == requested]
            if exact:
                return exact[:SESSION_LIMIT]
            # The bank was asked for this year and did not stamp one on the rows.
            if items and all(self._item_year(item) is None for item in items):
                return items[:SESSION_LIMIT]
            if strict_year:
                raise AlocProviderError(
                    f"No {exam_type} {subject} questions for {year}. Choose another year."
                )
            items = self._fetch(exam_type=exam_type, subject=subject, year=None)

        if not items:
            raise AlocProviderError(
                f"No questions returned for {exam_type} / {subject} / {year}. "
                "Check SDASH_ACCESS_TOKEN on the SmartShelf server."
            )
        return items[:SESSION_LIMIT]
