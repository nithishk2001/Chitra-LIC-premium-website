from __future__ import annotations

import re
from datetime import date, datetime, timezone
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator

MOBILE = re.compile(r"^[6-9]\d{9}$")
# Aadhaar (12 digits), PAN, or bank-account-like runs of 9-18 digits are refused so they are never stored.
SENSITIVE = [re.compile(r"\b\d{4}\s?\d{4}\s?\d{4}\b"), re.compile(r"\b[A-Z]{5}\d{4}[A-Z]\b", re.I), re.compile(r"\b\d{9,18}\b")]
CATEGORIES = {"individual", "pension", "ulip", "health", "micro", "rider", "group", "gift-city", "existing"}
POLICY_CATEGORIES = {"individual", "pension", "ulip", "micro", "rider", "group", "gift-city", "withdrawn"}
POLICY_STATUSES = {"active", "verification", "withdrawn", "discontinued", "unavailable"}
ENQUIRY_STATUSES = ("new", "contacted", "follow-up", "converted", "closed")
# SQLite drops the timezone; every stored time is UTC, so say so in the API output.
Utc = Annotated[datetime, AfterValidator(lambda d: d if d.tzinfo else d.replace(tzinfo=timezone.utc))]
CONTROL = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


def clean_text(v: str | None) -> str | None:
    if v is None:
        return None
    v = CONTROL.sub("", v).strip()
    return v or None


class EnquiryIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=2, max_length=80)
    mobile: str = Field(min_length=10, max_length=16)
    category: str | None = None
    policy_id: str | None = Field(default=None, max_length=160)
    language: Literal["en", "ta"] = "ta"
    preferred_time: Literal["morning", "afternoon", "evening", "any"] = "any"
    question: str | None = Field(default=None, max_length=1000)
    consent: bool
    website: str = Field(default="", max_length=200)  # honeypot

    @field_validator("name")
    @classmethod
    def _name(cls, v: str) -> str:
        v = clean_text(v) or ""
        if len(v) < 2:
            raise ValueError("Enter a name of at least 2 characters.")
        if any(ch.isdigit() for ch in v):
            raise ValueError("Name should not contain numbers.")
        return v

    @field_validator("mobile")
    @classmethod
    def _mobile(cls, v: str) -> str:
        d = re.sub(r"\D", "", v)
        if len(d) == 12 and d.startswith("91"):
            d = d[2:]
        elif len(d) == 11 and d.startswith("0"):
            d = d[1:]
        if not MOBILE.match(d):
            raise ValueError("Enter a 10-digit Indian mobile number.")
        return d

    @field_validator("category")
    @classmethod
    def _category(cls, v: str | None) -> str | None:
        if v in (None, ""):
            return None
        if v not in CATEGORIES:
            raise ValueError("Unknown category.")
        return v

    @field_validator("question")
    @classmethod
    def _question(cls, v: str | None) -> str | None:
        v = clean_text(v)
        if v and any(r.search(v) for r in SENSITIVE):
            raise ValueError("Please remove Aadhaar, PAN or account numbers from your question.")
        return v

    @field_validator("consent")
    @classmethod
    def _consent(cls, v: bool) -> bool:
        if not v:
            raise ValueError("Consent is required.")
        return v


class NoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    author: str
    body: str
    created_at: Utc


class EnquiryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: Utc
    name: str
    mobile: str
    category: str | None
    policy_id: str | None
    language: str
    preferred_time: str
    question: str | None
    status: str
    follow_up_on: date | None


class EnquiryDetail(EnquiryOut):
    notes: list[NoteOut]


class EnquiryPatch(BaseModel):
    model_config = ConfigDict(extra="forbid")
    status: Literal["new", "contacted", "follow-up", "converted", "closed"] | None = None
    follow_up_on: date | None = None


class NoteIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    body: str = Field(min_length=1, max_length=2000)


class LoginIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    username: str = Field(min_length=1, max_length=40)
    password: str = Field(min_length=1, max_length=256)


class UserIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    username: str = Field(min_length=3, max_length=40, pattern=r"^[a-zA-Z0-9_.\-]+$")
    password: str = Field(min_length=12, max_length=256)
    role: Literal["viewer", "editor", "admin"] = "editor"


class UserPatch(BaseModel):
    model_config = ConfigDict(extra="forbid")
    active: bool | None = None
    role: Literal["viewer", "editor", "admin"] | None = None


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    username: str
    role: str
    active: bool
    created_at: Utc
    last_login_at: Utc | None


class ContentIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    en: str = Field(default="", max_length=2000)
    ta: str = Field(default="", max_length=2000)


# Fields an editor may change on a policy. Anything else in the request is ignored.
POLICY_TEXT_FIELDS = ("name", "planNo", "uin", "version", "productType", "channel", "summary", "summaryTa", "statusNote", "loan", "surrender",
                      "gracePeriod", "riskCommencement", "riderPremium", "ridersNote", "effectiveDate", "lastVerified", "subcategory")
POLICY_LIST_FIELDS = ("keyFeatures", "audience", "exclusions", "riders", "goals", "tags")
ELIGIBILITY_KEYS = ("minEntryAge", "maxEntryAge", "maturityAge", "minSumAssured", "maxSumAssured", "policyTerm", "premiumPaymentTerm", "premiumFrequency")
BENEFIT_KEYS = ("death", "maturity", "survival", "guaranteed", "nonGuaranteed")
SOURCE_KEYS = ("productUrl", "brochureUrl", "policyDocUrl", "cisUrl")
OFFICIAL_URL = re.compile(r"^https://(www\.)?licindia\.in/")
