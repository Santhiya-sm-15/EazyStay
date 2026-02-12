from typing import Optional
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

# Email configuration
conf = ConnectionConfig(
    MAIL_USERNAME=settings.mail_username,
    MAIL_PASSWORD=settings.mail_password,
    MAIL_FROM=settings.mail_from,
    MAIL_PORT=settings.mail_port,
    MAIL_SERVER=settings.mail_server,
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)

fm = FastMail(conf)

async def send_otp(to_email: str, otp_code: str,message:str) -> bool:
    """Send OTP email to user."""
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background-color: #4CAF50; color: white; padding: 20px; text-align: center; }}
            .content {{ background-color: #f9f9f9; padding: 30px; border-radius: 5px; margin-top: 20px; }}
            .otp-box {{ background-color: #fff; border: 2px dashed #4CAF50; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; }}
            .warning {{ color: #f44336; font-size: 14px; margin-top: 20px; }}
            .footer {{ text-align: center; margin-top: 30px; font-size: 12px; color: #777; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Email Verification</h1>
            </div>
            <div class="content">
                <p>Hi,</p>
                <p>We received a request to {message} for your EazyStay account.</p>
                <p>Your One-Time Password (OTP) is:</p>
                <div class="otp-box">{otp_code}</div>
                <p class="warning">⚠ This OTP is valid for only 2 minutes.</p>
                <p class="warning">⚠ Do not share this OTP with anyone.</p>
                <p>If you didn't request this, please ignore this email or contact support if you have concerns.</p>
            </div>
            <div class="footer">
                <p>&copy; 2025 EazyStay. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    message = MessageSchema(
        subject=f"{message} EazyStay",
        recipients=[to_email],
        body=html_content,
        subtype="html"
    )
    
    try:
        await fm.send_message(message)
        logger.info(f"OTP email sent successfully to {to_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send email to {to_email}: {str(e)}")
        raise

async def send_query_to_admin(user_email: str, user_name: str, message_text: str):
    admin_email = settings.mail_from  # receiver (fixed)

    html_content = f"""
    <html>
    <body>
        <h3>User Query</h3>
        <p><strong>Name:</strong> {user_name}</p>
        <p><strong>Email:</strong> {user_email}</p>
        <p><strong>Message:</strong></p>
        <p>{message_text}</p>
    </body>
    </html>
    """

    message = MessageSchema(
        subject=f"Query from {user_name}",
        recipients=[admin_email],         # send to admin
        body=html_content,
        subtype="html",
        from_=user_email,                 # show user as sender
        reply_to=[user_email]             # admin can reply directly
    )

    try:
        await fm.send_message(message)
        return True
    except Exception as e:
        logger.error(f"Failed to send query email: {e}")
        return False

async def send_booking_confirmation_email(to_email: str, user_name: str, booking_id: str, check_in: str, check_out: str, rooms: list[int], total_amount: float):
    """Send booking confirmation email."""
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background-color: #4CAF50; color: white; padding: 20px; text-align: center; }}
            .content {{ background-color: #f9f9f9; padding: 30px; border-radius: 5px; margin-top: 20px; }}
            .details {{ background-color: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 5px; margin-top: 10px; }}
            .details p {{ margin: 5px 0; }}
            .footer {{ text-align: center; margin-top: 30px; font-size: 12px; color: #777; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Booking Confirmation</h1>
            </div>
            <div class="content">
                <p>Hi {user_name},</p>
                <p>🎉 Your booking has been successfully confirmed!</p>
                <div class="details">
                    <p><strong>Booking ID:</strong> {booking_id}</p>
                    <p><strong>Room:</strong>{", ".join(map(str, rooms))}</p>
                    <p><strong>Check-In:</strong> {check_in}</p>
                    <p><strong>Check-Out:</strong> {check_out}</p>
                    <p><strong>Total Amount:</strong> ₹{total_amount:.2f}</p>
                </div>
                <p>We look forward to hosting you. If you have any questions, feel free to contact our support team.</p>
                <p>Have a pleasant stay!</p>
            </div>
            <div class="footer">
                <p>&copy; 2025 EazyStay. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """

    message = MessageSchema(
        subject=f"Booking Confirmation - #{booking_id}",
        recipients=[to_email],
        body=html_content,
        subtype="html"
    )

    try:
        await fm.send_message(message)
        logger.info(f"✅ Booking confirmation email sent to {to_email}")
    except Exception as e:
        logger.error(f"❌ Failed to send booking confirmation email to {to_email}: {e}")

async def send_resetpassword_link(to_email: str, token: str, user_name: str) -> bool:
    """Send OTP email to user."""
    reset_url = f"http://127.0.0.1:4200/reset-password?token={token}"
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background-color: amber; color: white; padding: 20px; text-align: center; }}
            .button {{ display: inline-block; padding: 12px 24px; margin: 20px 0; font-size: 16px; color: white; background-color: #4CAF50; text-decoration: none; border-radius: 5px; font-weight: bold; }}
            .content {{ background-color: #f9f9f9; padding: 30px; border-radius: 5px; margin-top: 20px; }}
            .warning {{ color: #f44336; font-size: 14px; margin-top: 20px; }}
            .footer {{ text-align: center; margin-top: 30px; font-size: 12px; color: #777; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Password Reset Request</h1>
            </div>

            <div class="content">
                <p>Hi {user_name},</p>
                <p>We received a request to reset your password for your EazyStay account.</p>
                <a href="{reset_url}" class="button">Reset Password</a>
                <p class="warning">⚠ This link is valid for only 10 minutes.</p>
                <p class="warning">⚠ Do not share this mail with anyone.</p>
                <p>If you didn't request this password reset, please ignore this email or contact support if you have concerns.</p>
            </div>
            <div class="footer">
                <p>&copy; 2025 EazyStay. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    message = MessageSchema(
        subject="Password Reset Link - EazyStay",
        recipients=[to_email],
        body=html_content,
        subtype="html"
    )
    
    try:
        await fm.send_message(message)
        logger.info(f"Email sent successfully to {to_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send email to {to_email}: {str(e)}")
        raise

async def send_remainder(to_email:str,name:str,booking_id:int):
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background-color: #4CAF50; color: white; padding: 20px; text-align: center; }}
            .content {{ background-color: #f9f9f9; padding: 30px; border-radius: 5px; margin-top: 20px; }}
            .details {{ background-color: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 5px; margin-top: 10px; }}
            .details p {{ margin: 5px 0; }}
            .footer {{ text-align: center; margin-top: 30px; font-size: 12px; color: #777; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Check-in Remainder</h1>
            </div>
            <div class="content">
                <p>Hi {name},</p>
                <p>🎉 Remainder for your booking #{booking_id}</p>
                
                <p>Your check-in is in tomorrow</p>
                <p>Have a pleasant stay!</p>
            </div>
            <div class="footer">
                <p>&copy; 2025 EazyStay. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """

    message = MessageSchema(
        subject=f"Check-in Remainder - #{booking_id}",
        recipients=[to_email],
        body=html_content,
        subtype="html"
    )

    try:
        await fm.send_message(message)
        logger.info(f"✅ Booking confirmation email sent to {to_email}")
    except Exception as e:
        logger.error(f"❌ Failed to send booking confirmation email to {to_email}: {e}")
