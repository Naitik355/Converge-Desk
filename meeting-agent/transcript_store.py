import os

import httpx
from dotenv import load_dotenv

load_dotenv()


async def save_transcript(segment):
    django_api_url = (os.getenv("DJANGO_API_URL") or "").rstrip("/")

    if not django_api_url:
        print("DJANGO_API_URL is not set, cannot save transcript.")
        return

    async with httpx.AsyncClient(timeout=30.0) as http:
        response = await http.post(
            f"{django_api_url}/api/projects/ai/meeting-transcripts/",
            json=segment,
            headers={
                "X-Internal-API-Key": os.getenv("DJANGO_INTERNAL_API_KEY", ""),
            },
        )

        if response.is_error:
            print(
                "Could not save transcript:",
                response.status_code,
                response.text[:300],
            )
        response.raise_for_status()

    print("Transcript saved successfully!")
