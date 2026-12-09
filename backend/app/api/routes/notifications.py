from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel, EmailStr
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
import httpx
import asyncio

router = APIRouter()

class NotificationRequest(BaseModel):
    email: EmailStr
    phone: str
    message: str
    username: str

# CONFIGURATION
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASS = os.getenv("SMTP_PASS", "")

TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID", "")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN", "")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER", "")

async def send_real_notification_task(request: NotificationRequest):
    """Background task to send notifications without blocking the UI."""
    target_phone = request.phone.strip()
    if not target_phone.startswith('+'):
        if len(target_phone) == 10: target_phone = f"+91{target_phone}"
        else: target_phone = f"+{target_phone}"

    # 1. EMAIL
    if SMTP_USER and SMTP_PASS:
        try:
            msg = MIMEMultipart()
            msg['From'] = SMTP_USER
            msg['To'] = request.email
            msg['Subject'] = "Siddha Update"
            msg.attach(MIMEText(f"Hello {request.username}, {request.message}", 'plain'))
            
            with smtplib.SMTP(SMTP_SERVER, SMTP_PORT, timeout=5) as server:
                server.starttls()
                server.login(SMTP_USER, SMTP_PASS)
                server.send_message(msg)
            print(f"Email sent to {request.email}")
        except Exception as e:
            print(f"Email failed: {e}")

    # 2. SMS (Async with Timeout)
    async with httpx.AsyncClient(timeout=5.0) as client:
        # Try Twilio first
        if TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN:
            try:
                url = f"https://api.twilio.com/2010-04-01/Accounts/{TWILIO_ACCOUNT_SID}/Messages.json"
                data = {"To": target_phone, "From": TWILIO_PHONE_NUMBER, "Body": f"Siddha AI: {request.message}"}
                auth = (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
                resp = await client.post(url, data=data, auth=auth)
                if resp.status_code == 201:
                    print(f"Twilio SMS sent to {target_phone}")
                    return
            except Exception as e:
                print(f"Twilio error: {e}")

        # Try Textbelt Fallback
        try:
            print(f"Attempting Textbelt fallback for {target_phone}...")
            resp = await client.post('https://textbelt.com/text', data={
                'phone': target_phone,
                'message': f"Siddha AI: {request.message}",
                'key': 'textbelt',
            })
            print(f"Textbelt response: {resp.text}")
        except Exception as e:
            print(f"SMS Gateway error: {e}")

@router.post("/send")
async def send_notification(request: NotificationRequest, background_tasks: BackgroundTasks):
    # Start the sending process in the background immediately
    background_tasks.add_task(send_real_notification_task, request)
    
    # Respond to the user immediately so the UI doesn't hang
    return {
        "status": "dispatched",
        "message": "Real-time notification is being transmitted in the background.",
        "target": request.phone
    }
