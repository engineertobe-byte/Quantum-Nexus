import os
from pathlib import Path

import truststore

truststore.inject_into_ssl()

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv(Path(__file__).parent / ".env")

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
TUTOR_SYSTEM_PROMPT = (
    "You are Quantum, a quantum computing tutor. Be concise and visual."
)

if not GROQ_API_KEY:
    raise RuntimeError(
        "GROQ_API_KEY is missing. Copy .env.example to .env and set your key."
    )

app = FastAPI(title="Quantum Nexus API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TutorChatRequest(BaseModel):
    message: str = Field(..., min_length=1)
    skill_level: str = Field(default="beginner")
    lesson_context: str = Field(default="")


class TutorChatResponse(BaseModel):
    reply: str


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "quantum foam stable"}


@app.post("/api/tutor/chat", response_model=TutorChatResponse)
async def tutor_chat(body: TutorChatRequest) -> TutorChatResponse:
    user_content = body.message
    if body.lesson_context:
        user_content = f"[Lesson: {body.lesson_context}]\n{user_content}"
    if body.skill_level:
        user_content = f"[Skill level: {body.skill_level}]\n{user_content}"

    payload = {
        "model": GROQ_MODEL,
        "messages": [
            {"role": "system", "content": TUTOR_SYSTEM_PROMPT},
            {"role": "user", "content": user_content},
        ],
        "temperature": 0.7,
        "max_tokens": 1024,
    }

    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                GROQ_CHAT_URL, json=payload, headers=headers
            )
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Groq API request timed out.")
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=502, detail=f"Failed to reach Groq API: {exc!s}"
        )

    if response.status_code != 200:
        try:
            detail = response.json().get("error", {}).get("message", response.text)
        except Exception:
            detail = response.text or f"Groq API returned {response.status_code}"
        raise HTTPException(
            status_code=response.status_code
            if 400 <= response.status_code < 600
            else 502,
            detail=detail,
        )

    data = response.json()
    choices = data.get("choices", [])
    if not choices:
        raise HTTPException(status_code=502, detail="Empty response from Groq API.")

    reply = choices[0].get("message", {}).get("content", "")
    if not reply:
        raise HTTPException(status_code=502, detail="No content in Groq response.")

    return TutorChatResponse(reply=reply)
