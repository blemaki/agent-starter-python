import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from livekit import api
from pydantic import BaseModel, field_validator

load_dotenv(".env.local")

app = FastAPI(title="Mental Health Agent Token Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["POST", "GET", "OPTIONS"],
    allow_headers=["*"],
)


class TokenRequest(BaseModel):
    identity: str
    room_name: str
    user_name: str

    @field_validator("identity", "room_name", "user_name")
    @classmethod
    def must_not_be_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("must not be blank")
        return v.strip()


class TokenResponse(BaseModel):
    token: str
    url: str
    room_name: str


@app.post("/token", response_model=TokenResponse)
async def create_token(req: TokenRequest) -> TokenResponse:
    livekit_url = os.environ.get("LIVEKIT_URL")
    api_key = os.environ.get("LIVEKIT_API_KEY")
    api_secret = os.environ.get("LIVEKIT_API_SECRET")

    if not livekit_url or not api_key or not api_secret:
        raise HTTPException(
            status_code=500,
            detail="Server misconfigured: missing LiveKit environment variables",
        )

    token = (
        api.AccessToken(api_key, api_secret)
        .with_identity(req.identity)
        .with_name(req.user_name)
        .with_grants(api.VideoGrants(room_join=True, room=req.room_name))
        .to_jwt()
    )

    return TokenResponse(token=token, url=livekit_url, room_name=req.room_name)


@app.get("/health")
async def health() -> dict:
    return {"status": "ok"}
