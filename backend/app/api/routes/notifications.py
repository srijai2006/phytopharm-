import os
import re
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import httpx
from fastapi import APIRouter, BackgroundTasks
from pydantic import BaseModel, EmailStr, Field

router = APIRouter()

PHONE_RE = re.compile(r"^\+?[0-9\s\-]{7,20}$")

class NotificationRequest(BaseModel):
    email: EmailStr
    phone: str = Field(..., min_length=7, max_length=20)
    message: str = Field(..., min_length=1, max_length=500)
    username: str = Field(..., min_length=1, max_length=100)

SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASS = os.getenv("SMTP_PASS", "")

TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID", "")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN", "")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER", "")

async def send_real_notification_task(request: NotificationRequest):
    """Background task to send notifications without blocking the UI."""
    target_phone = re.sub(r"[\s\-]", "", request.phone.strip())
    if not target_phone.startswith("+"):
        if len(target_phone) == 10:
            target_phone = f"+91{target_phone}"
        else:
            target_phone = f"+{target_phone}"

    if SMTP_USER and SMTP_PASS:
        try:
            msg = MIMEMultipart()
            msg["From"] = SMTP_USER
            msg["To"] = request.email
            msg["Subject"] = "Siddha Update"
            msg.attach(MIMEText(f"Hello {request.username}, {request.message}", "plain"))

            with smtplib.SMTP(SMTP_SERVER, SMTP_PORT, timeout=5) as server:
                server.starttls()
                server.login(SMTP_USER, SMTP_PASS)
                server.send_message(msg)
        except Exception as exc:
            print(f"Email failed: {exc}")

    async with httpx.AsyncClient(timeout=5.0) as client:
        if TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN:
            try:
                url = f"https://api.twilio.com/2010-04-01/Accounts/{TWILIO_ACCOUNT_SID}/Messages.json"
                data = {"To": target_phone, "From": TWILIO_PHONE_NUMBER, "Body": f"Siddha AI: {request.message}"}
                auth = (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
                resp = await client.post(url, data=data, auth=auth)
                if resp.status_code == 201:
                    return
            except Exception as exc:
                print(f"Twilio error: {exc}")

        try:
            await client.post(
                "https://textbelt.com/text",
                data={
                    "phone": target_phone,
                    "message": f"Siddha AI: {request.message}",
                    "key": "textbelt",
                },
            )
        except Exception as exc:
            print(f"SMS Gateway error: {exc}")

@router.post("/send")
async def send_notification(request: NotificationRequest, background_tasks: BackgroundTasks):
    if not PHONE_RE.match(request.phone.strip()):
        return {"status": "error", "message": "Invalid phone number format"}

    background_tasks.add_task(send_real_notification_task, request)
    return {
        "status": "dispatched",
        "message": "Real-time notification is being transmitted in the background.",
        "target": request.phone,
    }
