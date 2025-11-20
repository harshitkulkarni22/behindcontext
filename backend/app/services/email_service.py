"""
Resend email service for sending emails (free tier: 100 emails/day).
Simple API-based email service, no SMTP setup required.
"""
import httpx
import os

try:
    from app.core.config import settings
except ImportError:
    from app.core.config import settings


async def send_contact_email(name: str, email: str, description: str, recipient_email: str = "harshitkulkarni22@gmail.com") -> bool:
    """
    Send contact form email via Resend API (free service).
    
    Args:
        name: Sender's name
        email: Sender's email
        description: Message content
        recipient_email: Recipient email (default: harshitkulkarni22@gmail.com)
    
    Returns:
        True if email sent successfully, False otherwise
    """
    try:
        # Get Resend API key from environment or config
        api_key = os.getenv("RESEND_API_KEY") or getattr(settings, "RESEND_API_KEY", None)
        
        if not api_key:
            raise ValueError(
                "Resend API key not configured. Please set RESEND_API_KEY in .env file.\n"
                "Get your free API key at: https://resend.com/api-keys (100 emails/day free)"
            )
        
        # Get sender email (can be any email, but should be verified in Resend for best deliverability)
        sender_email = os.getenv("RESEND_SENDER_EMAIL") or getattr(settings, "RESEND_SENDER_EMAIL", None)
        if not sender_email:
            # Default to recipient email if not configured
            sender_email = recipient_email
        
        # Email content
        subject = f"Contact Form Submission from {name}"
        
        html_content = f"""
        <html>
        <head></head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #1e40af;">New Contact Form Submission</h2>
                <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <p><strong>Name:</strong> {name}</p>
                    <p><strong>Email:</strong> <a href="mailto:{email}" style="color: #1e40af;">{email}</a></p>
                </div>
                <div style="margin: 20px 0;">
                    <h3 style="color: #1e40af;">Message:</h3>
                    <p style="white-space: pre-wrap; background: #f9f9f9; padding: 15px; border-radius: 8px;">{description}</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        text_content = f"""
New Contact Form Submission

Name: {name}
Email: {email}

Message:
{description}
        """
        
        # Send email via Resend API
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.resend.com/emails",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "from": f"Contact Form <{sender_email}>",
                    "to": [recipient_email],
                    "reply_to": email,
                    "subject": subject,
                    "html": html_content,
                    "text": text_content
                },
                timeout=10.0
            )
            
            if response.status_code == 200:
                result = response.json()
                print(f"✅ Email sent successfully. ID: {result.get('id')}")
                return True
            else:
                error_data = response.json() if response.headers.get("content-type", "").startswith("application/json") else {}
                error_msg = error_data.get("message", f"HTTP {response.status_code}: {response.text}")
                raise Exception(f"Resend API error: {error_msg}")
        
    except httpx.HTTPError as e:
        raise Exception(f"Network error connecting to Resend API: {str(e)}")
    except ValueError as e:
        raise Exception(str(e))
    except Exception as e:
        print(f"❌ Error sending email: {str(e)}")
        raise Exception(f"Failed to send email: {str(e)}")
