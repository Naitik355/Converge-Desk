import json
import os
import re

import httpx
from google import genai

MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")


def _strip_code_fence(text):
    text = (text or "").strip()
    match = re.match(r"^```(?:json)?\s*(.*?)\s*```$", text, re.DOTALL)
    return match.group(1) if match else text


async def generate_meeting_notes(meeting_id, project_id, segments):
    print("Starting meeting analysis...")
    print("Transcript segments received:", len(segments))

    transcript = "\n".join(
        f'{segment.get("participant_name") or segment.get("participant_identity", "Speaker")}: '
        f'{segment.get("text", "")}'
        for segment in segments
        if segment.get("text", "").strip()
    )

    if not transcript.strip():
        print("No transcript text to analyse, skipping meeting notes.")
        return None

    django_api_url = os.getenv("DJANGO_API_URL", "").rstrip("/")
    internal_api_key = os.getenv("DJANGO_INTERNAL_API_KEY", "")
    gemini_api_key = os.getenv("GEMINI_API_KEY", "")

    if not gemini_api_key:
        print("GEMINI_API_KEY is not set, skipping meeting notes.")
        return None

    prompt = f"""
    You are an expert meeting analyst.

    Analyze this meeting transcript.

    Generate:
    1. A concise meeting summary.
    2. Important discussion points.
    3. Decisions made.
    4. Action items with responsible people if identifiable.
    5. Unresolved questions.
    6. Professional Minutes of Meeting in Markdown.

    Do not invent decisions or action items.
    If information is missing, explicitly mention it.

    Respond with JSON only, using exactly these two keys:
    {{
      "summary": "a short plain-text summary of the meeting",
      "mom": "the full Minutes of Meeting in Markdown"
    }}

    Transcript:
    {transcript}
    """

    client = genai.Client(api_key=gemini_api_key)
    response = await client.aio.models.generate_content(
        model=MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"},
    )

    text = _strip_code_fence(response.text)
    result = json.loads(text)

    summary = result.get("summary")
    mom = result.get("mom")

    if not isinstance(summary, str) or not summary.strip():
        raise ValueError("Gemini response did not include a summary.")
    if not isinstance(mom, str) or not mom.strip():
        raise ValueError("Gemini response did not include minutes of meeting.")

    payload = {
        "meeting_id": meeting_id,
        "project_id": project_id,
        "summary": summary.strip(),
        "mom": mom.strip(),
    }

    async with httpx.AsyncClient(timeout=60.0) as http:

        response = await http.post(
            f"{django_api_url}/api/projects/ai/meetings/finalize/",
            json=payload,
            headers={"X-Internal-API-Key": internal_api_key},
        )

        print("Saving meeting summary and MoM to Django:", response.status_code)
        response.raise_for_status()

    print("Meeting summary and MoM saved successfully!")
    return result
