import os
import re
from openai import OpenAI
from dotenv import load_dotenv
import requests

# Load environment variables
load_dotenv()

HF_TOKEN = os.environ.get("HF_TOKEN")
if not HF_TOKEN:
    raise ValueError("HF_TOKEN environment variable is missing!")

# Initialize Hugging Face OpenAI-compatible client
client = OpenAI(
    base_url="https://router.huggingface.co/v1",
    api_key=HF_TOKEN,
)


def get_ai_response(user_input: str) -> str:
    """
    Get AI response to user input.
    Returns a friendly, empathetic response.
    Provides fallback if API fails.
    """
    try:
        completion = client.chat.completions.create(
            model="deepseek-ai/DeepSeek-V3.1:together",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a friendly and empathetic mental health assistant. "
                        "Respond directly to the user with kind, supportive language. "
                        "Do NOT include internal thoughts or <think> tags."
                    ),
                },
                {"role": "user", "content": user_input},
            ],
            max_tokens=200,
            temperature=0.7,
        )

        # Extract text safely
        raw_text = ""
        if completion.choices and len(completion.choices) > 0:
            raw_text = completion.choices[0].message.content.strip()

        # Clean internal tags and zero-width characters
        cleaned_text = re.sub(r"<think>.*?</think>", "", raw_text, flags=re.DOTALL)
        cleaned_text = re.sub(r"[\u200b-\u200d\uFEFF]", "", cleaned_text).strip()

        return cleaned_text or (
            "I may not fully understand right now, but I want you to know you matter."
        )

    except requests.ConnectionError:
        print("⚠️ Cannot reach the API. Check your network or Hugging Face endpoint.")
        return f"[Offline reply] I hear you: {user_input[:50]}"
    except Exception as e:
        print("⚠️ API Error:", e)
        return (
            "I may not fully understand right now, "
            "but I want you to know you matter and it's okay to take things one step at a time."
        )


def generate_topic_from_message(user_input: str) -> str:
    """
    Generate a concise topic/title for the conversation.
    Max 5 words. Uses the first user message.
    """
    try:
        completion = client.chat.completions.create(
            model="deepseek-ai/DeepSeek-V3.1:together",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are an AI that creates concise, meaningful titles for mental health "
                        "conversations based on the user's first message. Max 5 words."
                    ),
                },
                {"role": "user", "content": user_input},
            ],
            max_tokens=20,
            temperature=0.5,
        )

        topic_text = ""
        if completion.choices and len(completion.choices) > 0:
            topic_text = completion.choices[0].message.content.strip()

        topic_text = re.sub(r"[\n\r]", " ", topic_text).strip()
        return topic_text or user_input[:50] or "New Conversation"

    except requests.ConnectionError:
        print("⚠️ Cannot reach the API. Using offline topic.")
        return user_input[:50] or "New Conversation"
    except Exception as e:
        print("⚠️ Topic Generation Error:", e)
        return user_input[:50] or "New Conversation"

