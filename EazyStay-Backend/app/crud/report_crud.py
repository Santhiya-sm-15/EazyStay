import io
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse, StreamingResponse
from sqlalchemy import Date, cast
from sqlalchemy.orm import Session
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
import os
from datetime import datetime

from app.core.dependencies import get_db
from app.models.booking_model import Booking, booked_rooms
from app.models.user_model import User

REPORT_DIR = "app/reports"
os.makedirs(REPORT_DIR, exist_ok=True)

def downloadUsersReport(status:List[str],from_date :datetime,to_date:datetime,db: Session):
    users = db.query(User)
    if status:
        users=users.filter(User.status.in_(status))
    if from_date:
        users=users.filter(cast(User.created_at, Date)>=from_date)
    if to_date:
        users=users.filter(cast(User.created_at, Date)<=to_date)
    users=users.all()

    # Create a new PDF file
    filename = f"user_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    filepath = os.path.join(REPORT_DIR, filename)

    c = canvas.Canvas(filepath, pagesize=A4)
    width, height = A4

    # Title
    c.setFont("Helvetica-Bold", 16)
    c.drawString(200, height - 50, "User Report")

    # Table header
    y = height - 100
    c.setFont("Helvetica-Bold", 12)
    c.drawString(50, y, "ID")
    c.drawString(100, y, "Name")
    c.drawString(250, y, "Email")
    c.drawString(450, y, "Created At")

    # Table rows
    c.setFont("Helvetica", 11)
    y -= 20

    if not users:
        c.drawString(250,y,"No users")
    else:
        for user in users:
            c.drawString(50, y, str(user.id))
            c.drawString(100, y, user.name or "")
            c.drawString(250, y, user.email or "")
            c.drawString(450, y, user.created_at.strftime("%Y-%m-%d") if user.created_at else "")
            y -= 20
            if y < 50:  # next page if needed
                c.showPage()
                y = height - 50

    c.save()

    # Return as downloadable file
    return FileResponse(
        path=filepath,
        filename=filename,
        media_type="application/pdf"
    )

def downloadBookingsReport(status:List[str],from_date :datetime,to_date:datetime,db: Session):
    bookings = db.query(Booking)
    if status:
        bookings=bookings.filter(Booking.status.in_(status))
    if from_date:
        bookings=bookings.filter(cast(Booking.created_at, Date)>=from_date)
    if to_date:
        bookings=bookings.filter(cast(Booking.created_at, Date)<=to_date)
    bookings=bookings.all()

    # Create a new PDF file
    filename = f"bookings_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    filepath = os.path.join(REPORT_DIR, filename)

    c = canvas.Canvas(filepath, pagesize=A4)
    width, height = A4

    # Title
    c.setFont("Helvetica-Bold", 16)
    c.drawString(200, height - 50, "Bookings Report")

    # Table header
    y = height - 100
    c.setFont("Helvetica-Bold", 12)
    headers = ["ID", "User Email", "Check-in", "Check-out", "Rooms", "Amount", "Status"]
    x_positions = [50, 100, 220, 300, 380, 460, 520]

    for x, header in zip(x_positions, headers):
        c.drawString(x, y, header)

    # Table rows
    c.setFont("Helvetica", 11)
    y -= 20

    if not bookings:
        c.drawCentredString(width / 2, y, "No bookings found.")
    else:
        for booking in bookings:
            # Extract data safely
            booking_id = str(booking.id)
            user_email = getattr(booking.user, "email", "N/A")
            checkin = booking.checkin.strftime("%Y-%m-%d") 
            checkout = booking.checkout.strftime("%Y-%m-%d") if booking.checkout else "-"
            room_ids = [r.room_id for r in db.query(booked_rooms).filter(booked_rooms.c.booking_id==booking.id).all()]
            amount = sum(p.amount for p in booking.payments)
            status_value = booking.status

            # Draw row
            row_data = [booking_id, user_email, checkin, checkout, room_ids, amount, status_value]
            for x, value in zip(x_positions, row_data):
                c.drawString(x, y, str(value))
            y -= 20
            if y < 50:  # next page if needed
                c.showPage()
                y = height - 50

    c.save()

    # Return as downloadable file
    return FileResponse(
        path=filepath,
        filename=filename,
        media_type="application/pdf"
    )
def downloadInvoice(booking_id: int, db: Session):
    # Fetch booking with all related data
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Gather room details
    rooms_data = []
    for room in booking.rooms:
        amenities = [a.name for a in room.amenities]
        rooms_data.append({
            "room_id": room.id,
            "type_name": room.room_type.type_name,
            "price": room.price,
            "capacity": room.capacity,
            "amenities": amenities,
            "details": room.details,
            "status": room.status
        })
    
    # Calculate pricing
    price = sum([p.amount for p in booking.payments])
    if booking.status != "Cancelled":
        price -= sum([r.amount for r in booking.refunds])
    
    # Calculate nights and subtotals
    nights = (booking.checkout - booking.checkin).days
    total_refunds = sum([r.amount for r in booking.refunds])
    total_payments = sum([p.amount for p in booking.payments])
    
    # Create PDF in memory
    buffer = io.BytesIO()
    c = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    
    # Header Section
    c.setFillColorRGB(0.95, 0.64, 0.0)  # Amber color
    c.rect(0, height - 100, width, 100, fill=True, stroke=False)
    
    c.setFillColorRGB(1, 1, 1)  # White text
    
    # Hotel Name
    c.setFont("Helvetica-Bold", 28)
    c.drawString(50, height - 45, "EazyStay")
    
    # Invoice Title
    c.setFont("Helvetica-Bold", 20)
    c.drawString(50, height - 75, "INVOICE")
    
    c.setFont("Helvetica", 11)
    c.drawString(50, height - 92, f"Invoice #: {booking.id}")
    c.drawRightString(width - 50, height - 92, f"Date: {datetime.now().strftime('%B %d, %Y')}")
    
    # Reset color for rest of document
    c.setFillColorRGB(0, 0, 0)
    
    # Booking Information Section
    y_position = height - 140
    c.setFont("Helvetica-Bold", 14)
    c.drawString(50, y_position, "Booking Details")
    
    y_position -= 25
    
    # Left column - Booking info
    info_items = [
        ("Booking ID:", f"#{booking.id}"),
        ("Guest Name:", booking.user.email if booking.user else "N/A"),
        ("Check-in:", booking.checkin.strftime("%B %d, %Y")),
        ("Check-out:", booking.checkout.strftime("%B %d, %Y")),
        ("Total Nights:", str(nights)),
        ("Status:", booking.status),
        ("Booked On:", booking.booked_at.strftime("%B %d, %Y %I:%M %p") if booking.booked_at else "N/A")
    ]
    
    for label, value in info_items:
        c.setFont("Helvetica-Bold", 11)
        c.setFillColorRGB(0, 0, 0)
        c.drawString(50, y_position, label)
        c.setFont("Helvetica", 11)
        c.drawString(160, y_position, value)
        y_position -= 20
    
    # Room Details Section
    y_position -= 25
    c.setFont("Helvetica-Bold", 14)
    c.setFillColorRGB(0, 0, 0)
    c.drawString(50, y_position, "Room Details")
    
    y_position -= 30
    
    # Table header with strong background
    c.setFillColorRGB(0.95, 0.64, 0.0)  # Solid amber background
    c.rect(40, y_position - 5, width - 80, 25, fill=True, stroke=False)
    
    # White text for headers
    c.setFillColorRGB(1, 1, 1)
    c.setFont("Helvetica-Bold", 11)
    c.drawString(50, y_position, "Room Type")
    c.drawString(200, y_position, "Capacity")
    c.drawString(300, y_position, "Amenities")
    c.drawString(470, y_position, "Price/Night")
    
    y_position -= 25
    
    # BLACK text for room data
    c.setFillColorRGB(0, 0, 0)
    c.setFont("Helvetica", 11)
    
    for idx, room in enumerate(rooms_data):
        # Check if we need a new page
        if y_position < 200:
            c.showPage()
            y_position = height - 50
            c.setFillColorRGB(0, 0, 0)
            c.setFont("Helvetica", 11)
        
        # Add subtle gray background for alternating rows
        if idx % 2 == 0:
            c.setFillColorRGB(0.95, 0.95, 0.95)
            c.rect(40, y_position - 5, width - 80, 30, fill=True, stroke=False)
        
        # BLACK TEXT for all room details
        c.setFillColorRGB(0, 0, 0)
        
        # Room type
        c.setFont("Helvetica-Bold", 11)
        c.drawString(50, y_position, room["type_name"][:25])
        
        # Capacity
        c.setFont("Helvetica", 11)
        c.drawString(200, y_position, f"{room['capacity']} guests")
        
        # Amenities (better formatting)
        amenities_str = ", ".join(room["amenities"][:3])
        if len(room["amenities"]) > 3:
            amenities_str += f" +{len(room['amenities']) - 3}"
        c.drawString(300, y_position, amenities_str[:30])
        
        # Price
        c.setFont("Helvetica-Bold", 11)
        c.drawRightString(width - 50, y_position, f"₹{room['price']:,.2f}")
        
        y_position -= 30
    
    # Payment Breakdown Section
    y_position -= 30
    
    # Check if we need a new page
    if y_position < 250:
        c.showPage()
        y_position = height - 50
    
    c.setFillColorRGB(0, 0, 0)
    c.setFont("Helvetica-Bold", 14)
    c.drawString(50, y_position, "Payment Breakdown")
    
    y_position -= 30
    c.setFont("Helvetica", 11)
    
    # Subtotal calculations
    room_subtotal = sum([r["price"] for r in rooms_data]) * nights
    
    # Draw breakdown table
    breakdown_items = [
        ("Room Charges:", f"₹{room_subtotal:,.2f}"),
    ]
    
    if booking.payments:
        breakdown_items.append(("", ""))
        breakdown_items.append(("Payments Received:", ""))
        for idx, payment in enumerate(booking.payments, 1):
            payment_date = payment.paid_at.strftime("%b %d, %Y") if payment.paid_at else "N/A"
            breakdown_items.append((f"  Payment {idx} ({payment_date}):", f"₹{payment.amount:,.2f}"))
    
    if booking.refunds and booking.status != "Cancelled":
        breakdown_items.append(("", ""))
        breakdown_items.append(("Refunds:", ""))
        for idx, refund in enumerate(booking.refunds, 1):
            breakdown_items.append((f"  Refund {idx}:", f"-₹{refund.amount:,.2f}"))
    
    c.setFillColorRGB(0, 0, 0)
    for label, value in breakdown_items:
        if label == "":
            y_position -= 8
            continue
        c.setFont("Helvetica-Bold" if ":" in label and not label.startswith("  ") else "Helvetica", 11)
        c.drawString(350, y_position, label)
        c.drawRightString(width - 50, y_position, value)
        y_position -= 20
    
    # Total line
    y_position -= 15
    c.setStrokeColorRGB(0.3, 0.3, 0.3)
    c.setLineWidth(2)
    c.line(340, y_position, width - 40, y_position)
    
    y_position -= 30
    c.setFont("Helvetica-Bold", 16)
    c.setFillColorRGB(0.95, 0.64, 0.0)
    c.drawString(350, y_position, "Total Amount:")
    c.drawRightString(width - 50, y_position, f"₹{price:,.2f}")
    
    c.setFillColorRGB(0, 0, 0)
    
    # Footer
    y_position = 70
    c.setFont("Helvetica-Oblique", 9)
    c.setFillColorRGB(0.3, 0.3, 0.3)
    c.drawCentredString(width / 2, y_position, "Thank you for choosing EazyStay!")
    c.setFont("Helvetica", 8)
    c.drawCentredString(width / 2, y_position - 15, 
                       f"Generated on {datetime.now().strftime('%B %d, %Y at %I:%M %p')}")
    
    # Status watermark for cancelled/pending bookings
    if booking.status in ["Cancelled", "Pending"]:
        c.saveState()
        c.setFont("Helvetica-Bold", 70)
        c.setFillColorRGB(0.85, 0.85, 0.85, 0.4)
        c.translate(width / 2, height / 2)
        c.rotate(45)
        c.drawCentredString(0, 0, booking.status.upper())
        c.restoreState()
    
    c.save()
    
    # Reset buffer position to beginning
    buffer.seek(0)
    
    # Generate filename
    filename = f"invoice_{booking.id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    
    # Return as streaming response with download headers
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )