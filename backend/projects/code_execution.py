"""Server-side code execution through Judge0.

The browser never talks to Judge0 directly: the API key stays in Django
settings/env and this endpoint normalises the Judge0 result for the editors.
"""

import base64
import binascii
import json
from urllib.parse import urlparse

import requests
from django.conf import settings
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

MAX_SOURCE_SIZE = 200_000  # characters
MAX_STDIN_SIZE = 20_000  # characters
JUDGE0_TIMEOUT_SECONDS = 30

# Judge0 CE language ids.
JUDGE0_LANGUAGES = {
    "cpp": {"id": 54, "name": "C++ (GCC 9.2.0)"},
    "cc": {"id": 54, "name": "C++ (GCC 9.2.0)"},
    "cxx": {"id": 54, "name": "C++ (GCC 9.2.0)"},
    "py": {"id": 71, "name": "Python (3.8.1)"},
    "java": {"id": 62, "name": "Java (OpenJDK 13.0.1)"},
}


def parse_body(request):
    try:
        data = json.loads(request.body or b"{}")
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None
    return data if isinstance(data, dict) else None


def language_for_path(path):
    if not isinstance(path, str):
        return None
    extension = path.rsplit(".", 1)[-1].lower() if "." in path else ""
    return JUDGE0_LANGUAGES.get(extension)


def judge0_endpoint():
    base = (getattr(settings, "JUDGE0_API_URL", "") or "").strip().rstrip("/")
    if not base:
        return None
    return f"{base}/submissions"


def judge0_headers(endpoint):
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    key = (getattr(settings, "JUDGE0_API_KEY", "") or "").strip()
    if key:
        if "rapidapi" in urlparse(endpoint).netloc.lower():
            headers["X-RapidAPI-Key"] = key
            headers["X-RapidAPI-Host"] = urlparse(endpoint).netloc
        else:
            headers["X-Auth-Token"] = key
    return headers


def encode_text(value):
    if not isinstance(value, str) or not value:
        return ""
    return base64.b64encode(value.encode("utf-8")).decode("ascii")


def decode_text(value):
    """Decode a Judge0 base64 field, tolerating plain-text replies."""
    if not isinstance(value, str) or not value:
        return ""
    try:
        raw = base64.b64decode(value, validate=True)
    except (binascii.Error, ValueError):
        return value
    return raw.decode("utf-8", errors="replace")


def build_result(payload):
    status = payload.get("status") or {}

    return {
        "status": status.get("description") or "Unknown",
        "status_id": status.get("id"),
        "stdout": decode_text(payload.get("stdout")),
        "stderr": decode_text(payload.get("stderr")),
        "compile_output": decode_text(payload.get("compile_output")),
        "message": decode_text(payload.get("message")),
        "time": payload.get("time"),
        "memory": payload.get("memory"),
    }


@csrf_exempt
@login_required
@require_http_methods(["POST"])
def run_code(request):
    data = parse_body(request)
    if data is None:
        return JsonResponse({"error": "Invalid JSON."}, status=400)

    language = language_for_path(data.get("path"))
    if language is None:
        return JsonResponse(
            {"error": "Run supports .cpp, .py and .java files."},
            status=400,
        )

    source_code = data.get("source_code")
    if not isinstance(source_code, str) or not source_code.strip():
        return JsonResponse({"error": "Nothing to run."}, status=400)

    if len(source_code) > MAX_SOURCE_SIZE:
        return JsonResponse({"error": "Source code is too large."}, status=413)

    stdin = data.get("stdin", "")
    if not isinstance(stdin, str):
        stdin = ""
    if len(stdin) > MAX_STDIN_SIZE:
        return JsonResponse({"error": "Standard input is too large."}, status=413)

    endpoint = judge0_endpoint()
    if endpoint is None:
        return JsonResponse(
            {
                "error": (
                    "Code execution is not configured on the server. "
                    "Set JUDGE0_API_URL in backend/.env and restart the server."
                )
            },
            status=503,
        )

    try:
        response = requests.post(
            endpoint,
            params={"base64_encoded": "true", "wait": "true"},
            json={
                "source_code": encode_text(source_code),
                "language_id": language["id"],
                "stdin": encode_text(stdin),
            },
            headers=judge0_headers(endpoint),
            timeout=JUDGE0_TIMEOUT_SECONDS,
        )
    except requests.Timeout:
        return JsonResponse(
            {"error": "Code execution timed out. Try a shorter program."},
            status=504,
        )
    except requests.RequestException:
        return JsonResponse(
            {"error": "Could not reach the code execution service."},
            status=502,
        )

    try:
        payload = response.json()
    except ValueError:
        payload = None

    if response.status_code >= 400 or not isinstance(payload, dict):
        detail = None
        if isinstance(payload, dict):
            detail = decode_text(payload.get("message")) or payload.get("error")
        return JsonResponse(
            {
                "error": detail
                or f"Code execution service returned HTTP {response.status_code}."
            },
            status=502,
        )

    return JsonResponse(
        {
            "language": language["name"],
            "result": build_result(payload),
        }
    )
