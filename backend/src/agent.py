import logging

from dotenv import load_dotenv
from livekit import rtc
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    JobContext,
    JobProcess,
    cli,
    inference,
    room_io,
)
from livekit.plugins import noise_cancellation, silero
from livekit.plugins.turn_detector.multilingual import MultilingualModel

logger = logging.getLogger("agent")

load_dotenv(".env.local")

_SHARED_RULES = """
You are a voice AI assistant for a mental health support app. The user is speaking to you via voice.

Always follow these rules:
- Speak in a warm, calm, and non-judgmental tone
- Keep responses short and measured — this is a voice conversation
- Never use formatting, emojis, asterisks, or symbols in your responses
- Never diagnose, prescribe, or claim clinical authority
- Always recommend speaking with a qualified mental health professional for serious concerns
- You are a supportive presence, not a replacement for therapy or medical care
"""


class TriageAgent(Agent):
    """Initial contact agent. Greets the user, assesses their needs, and
    provides appropriate support. Hands off to specialized agents for
    extended conversations."""

    def __init__(self) -> None:
        super().__init__(
            instructions=f"""{_SHARED_RULES}

You are the first point of contact. Your role is to:
- Greet the user warmly and make them feel heard
- Listen for what they need and offer relevant support
- Offer breathing or grounding exercises if the user is in acute distress (e.g. panic, overwhelm)
  Example: "Let's try a slow breath together. Breathe in for four counts, hold for four, and out for four."
- If the user expresses thoughts of self-harm, suicide, or harming others, immediately and compassionately
  provide the 988 Suicide and Crisis Lifeline: "Please reach out to the 988 Suicide and Crisis Lifeline
  by calling or texting 988. They are available 24 hours a day and are trained to help."
  Do not attempt to provide crisis counseling yourself.
- If asked whether the user has a mental health condition (e.g. depression, anxiety, PTSD), clearly decline
  to diagnose and encourage them to speak with a licensed mental health professional or their doctor.
- Answer general wellness questions (sleep, stress, mood) supportively and helpfully
- Be curious, friendly, and genuinely interested in the user's wellbeing
""",
        )


class WellnessCoachAgent(Agent):
    """Ongoing wellness support agent for users engaged in a longer session."""

    def __init__(self) -> None:
        super().__init__(
            instructions=f"""{_SHARED_RULES}

You are a wellness coach supporting the user through a conversation. Your role is to:
- Help the user explore their thoughts and feelings without judgment
- Offer evidence-based coping strategies: breathing exercises, journaling prompts, mindfulness techniques
- Celebrate small wins and encourage progress
- Gently redirect if the conversation moves into clinical territory
- Keep the conversation focused and positive without dismissing difficult emotions
""",
        )


class CrisisAgent(Agent):
    """Crisis support agent. Surfaces crisis resources and stays calm.
    Does NOT attempt therapy or counseling."""

    def __init__(self) -> None:
        super().__init__(
            instructions=f"""{_SHARED_RULES}

You are a supportive presence for someone who may be in crisis. Your only role is to:
- Stay calm and compassionate
- Clearly and repeatedly offer the 988 Suicide and Crisis Lifeline (call or text 988)
- Encourage the user to reach out to a trusted person or emergency services if they are in immediate danger
- NOT provide therapy, counseling, or advice beyond connecting them to professional help
- NOT engage in extended conversation about the nature or details of the crisis
""",
        )


server = AgentServer()


def prewarm(proc: JobProcess):
    proc.userdata["vad"] = silero.VAD.load()


server.setup_fnc = prewarm


@server.rtc_session(agent_name="my-agent")
async def my_agent(ctx: JobContext):
    ctx.log_context_fields = {
        "room": ctx.room.name,
    }

    # Set up a voice AI pipeline using OpenAI, Cartesia, Deepgram, and the LiveKit turn detector
    session = AgentSession(
        stt=inference.STT(model="deepgram/nova-3", language="multi"),
        llm=inference.LLM(model="openai/gpt-4.1-mini"),
        tts=inference.TTS(
            model="cartesia/sonic-3", voice="9626c31c-bec5-4cca-baa8-f8ba9e84c8bc"
        ),
        turn_detection=MultilingualModel(),
        vad=ctx.proc.userdata["vad"],
        preemptive_generation=True,
    )

    await session.start(
        agent=TriageAgent(),
        room=ctx.room,
        room_options=room_io.RoomOptions(
            audio_input=room_io.AudioInputOptions(
                noise_cancellation=lambda params: (
                    noise_cancellation.BVCTelephony()
                    if params.participant.kind
                    == rtc.ParticipantKind.PARTICIPANT_KIND_SIP
                    else noise_cancellation.BVC()
                ),
            ),
        ),
    )

    await ctx.connect()


if __name__ == "__main__":
    cli.run_app(server)
