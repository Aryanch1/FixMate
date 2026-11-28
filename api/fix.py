"""FixMate Fix endpoint — Vercel Python serverless function.

POST /api/fix  { "description": str, "category": str | null }
  -> { "title", "description", "category", "cause", "difficulty",
       "time", "tools": [...], "parts": [...], "steps": [...],
       "safety": [...], "callAPro": bool, "proReason": str | null,
       "source": "live" }

The key (GEMINI_API_KEY) lives server-side only, as an environment
variable. It never appears in app code, the repo, or a response.

Behaviour:
  * GET  -> 405 (this endpoint only answers POSTed descriptions)
  * missing/empty description, or shorter than 4 characters -> 400
  * no GEMINI_API_KEY configured -> 501 (the app then uses its honest
    on-device demo guide generator and labels the guide DEMO)
  * Gemini errors / unparsable answer -> 502 with a plain message

Safety is part of the contract: the model must put safety warnings
first, must never give DIY steps for gas lines or the electrical
panel (callAPro instead), and every guide ends with the disclaimer
that it is general help, not a substitute for a professional.

The model is gemini-3.5-flash-lite through the OpenAI-compatible
endpoint at https://generativelanguage.googleapis.com/v1beta/openai/
"""

import json
import os
import re
import urllib.request
import urllib.error
from http.server import BaseHTTPRequestHandler

GEMINI_MODEL = "gemini-3.5-flash-lite"
GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/"
SYSTEM_PROMPT = (
    "You are FixMate, a careful repair helper for broken household things. "
    "Given a short description of what is broken, reply with ONE JSON object only, "
    "no other text, with exactly these fields: "
    "title (short, plain), category (one of plumbing, furniture, electronics, "
    "appliance, bike, home), cause (one plain sentence, the likely cause), "
    "difficulty (one of Easy, Medium, Hard), time (an estimate like '20 min'), "
    "tools (array of short tool names), parts (array of short part names), "
    "steps (array of 5 to 8 short numbered steps in order), "
    "safety (array of 2 to 4 short safety warnings, first), "
    "callAPro (true when the fix is beyond a safe DIY job), "
    "proReason (a short reason when callAPro is true, else null). "
    "Safety rules: always warn to unplug the item or shut off water first; "
    "for gas lines or the electrical panel, set callAPro true, give no DIY "
    "steps beyond 'do not attempt this', and explain why in proReason. "
    "Use plain language a non-expert can follow."
)

MIN_DESC_LEN = 4
MAX_DESC_LEN = 1000
VALID_CATEGORIES = {"plumbing", "furniture", "electronics", "appliance", "bike", "home"}
VALID_DIFFICULTIES = {"Easy", "Medium", "Hard"}


def validate_description(raw):
    """Return a clean description string, or None when it is unusable."""
    if not isinstance(raw, str):
        return None
    description = raw.strip()
    if len(description) < MIN_DESC_LEN or len(description) > MAX_DESC_LEN:
        return None
    return description


def build_messages(description, category):
    """Chat messages sent to the model."""
    user_text = description
    if isinstance(category, str) and category.strip().lower() in VALID_CATEGORIES:
        user_text = "Category: %s. %s" % (category.strip().lower(), description)
    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user_text},
    ]


def call_gemini(api_key, messages, timeout=25):
    """Call the model and return the answer text (raises on failure)."""
    payload = json.dumps(
        {
            "model": GEMINI_MODEL,
            "messages": messages,
            "max_tokens": 1200,
            "temperature": 0.4,
        }
    ).encode("utf-8")
    request = urllib.request.Request(
        GEMINI_BASE_URL + "chat/completions",
        data=payload,
        headers={
            "Authorization": "Bearer " + api_key,
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        body = json.loads(response.read().decode("utf-8"))
    choices = body.get("choices") or []
    if not choices:
        raise ValueError("empty response from model")
    content = (choices[0].get("message") or {}).get("content") or ""
    return content.strip()


def parse_guide(text, description):
    """Parse the model's JSON into a complete guide dict, or None."""
    if not text:
        return None
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        return None
    try:
        data = json.loads(match.group(0))
    except Exception:
        return None
    if not isinstance(data, dict):
        return None
    steps = data.get("steps")
    safety = data.get("safety")
    tools = data.get("tools")
    parts = data.get("parts")
    title = data.get("title")
    if not isinstance(title, str) or not title.strip():
        return None
    if not isinstance(steps, list) or len(steps) < 3:
        return None
    if not isinstance(safety, list) or len(safety) < 1:
        return None
    if not isinstance(tools, list) or not isinstance(parts, list):
        return None
    category = data.get("category")
    if category not in VALID_CATEGORIES:
        category = "home"
    difficulty = data.get("difficulty")
    if difficulty not in VALID_DIFFICULTIES:
        difficulty = "Medium"
    call_a_pro = bool(data.get("callAPro"))
    pro_reason = data.get("proReason")
    if not isinstance(pro_reason, str):
        pro_reason = None
    return {
        "title": title.strip(),
        "description": description,
        "category": category,
        "cause": str(data.get("cause") or "").strip(),
        "difficulty": difficulty,
        "time": str(data.get("time") or "30 min").strip(),
        "tools": [str(t).strip() for t in tools if str(t).strip()],
        "parts": [str(p).strip() for p in parts if str(p).strip()],
        "steps": [str(s).strip() for s in steps if str(s).strip()],
        "safety": [str(s).strip() for s in safety if str(s).strip()],
        "callAPro": call_a_pro,
        "proReason": pro_reason,
        "source": "live",
    }


def handle_fix(body):
    """Pure request handling, kept separate so it can be tested locally.

    Returns (status_code, response_dict).
    """
    if not isinstance(body, dict):
        return 400, {"error": "Send a JSON body with a description."}
    description = validate_description(body.get("description"))
    if description is None:
        return 400, {"error": "Please describe what is broken in at least 4 characters."}
    api_key = os.environ.get("GEMINI_API_KEY") or ""
    if not api_key:
        return 501, {"error": "Repair guides are not configured yet."}
    try:
        text = call_gemini(api_key, build_messages(description, body.get("category")))
    except urllib.error.HTTPError:
        return 502, {"error": "The repair service could not answer right now."}
    except Exception:
        return 502, {"error": "The repair service could not answer right now."}
    guide = parse_guide(text, description)
    if guide is None:
        return 502, {"error": "The repair service could not answer right now."}
    return 200, guide


class handler(BaseHTTPRequestHandler):
    """Vercel Python runtime entry point."""

    def _send_json(self, status, payload):
        data = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):  # noqa: N802 - BaseHTTPRequestHandler naming
        self._send_json(405, {"error": "Use POST with a description."})

    def do_POST(self):  # noqa: N802 - BaseHTTPRequestHandler naming
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            body = json.loads(raw.decode("utf-8"))
        except Exception:
            self._send_json(400, {"error": "Send a JSON body with a description."})
            return
        status, payload = handle_fix(body)
        self._send_json(status, payload)

    def log_message(self, *args):  # keep server logs free of user text
        pass
