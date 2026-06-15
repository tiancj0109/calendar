import time
import threading
import smtplib
from email.mime.text import MIMEText
from email.header import Header
from datetime import datetime, timedelta
from models import db, Event, Settings, Category
from email.utils import formataddr

def send_email(app, event_id, reminder_type):
    with app.app_context():
        event = Event.query.get(event_id)
        settings = Settings.query.first()
        
        if not event or not settings:
            return

        sender = settings.sender_email
        password = settings.auth_code
        receivers = [settings.receiver_email]

        # Construct content
        content = event.description or ""
        prefix = f"【{reminder_type}】"
        
        if event.category and event.category.default_content:
            template = event.category.default_content
            content = template.replace("{name}", event.title) + "\n\n" + content

        final_content = f"{prefix} {content}"

        message = MIMEText(final_content, 'plain', 'utf-8')
        message['From'] = formataddr((str(Header("日历助手", 'utf-8')), sender))
        message['To'] = formataddr((str(Header("用户", 'utf-8')), receivers[0]))
        message['Subject'] = Header(f"{prefix} 日程提醒: {event.title}", 'utf-8')

        try:
            smtp_obj = smtplib.SMTP_SSL('smtp.qq.com', 465)
            smtp_obj.login(sender, password)
            smtp_obj.sendmail(sender, receivers, message.as_string())
            smtp_obj.quit()
            print(f"Email sent for event {event.id} ({reminder_type})")
            return True
        except Exception as e:
            print(f"Error sending email: {e}")
            return False

def scheduler_loop(app):
    while True:
        try:
            with app.app_context():
                now = datetime.now()
                # Find events that haven't completed all notifications (level < 2)
                pending_events = Event.query.filter(Event.notification_level < 2).all()
                
                for event in pending_events:
                    if not event.date or not event.time:
                        continue
                        
                    event_dt = datetime.combine(event.date, event.time)
                    time_diff = (event_dt - now).total_seconds()
                    
                    # Skip and mark as done if event is too old (more than 10 mins past)
                    if time_diff < -600:
                        print(f"Skipping old event {event.id}: {event.title} (Time diff: {time_diff}s)")
                        event.notification_level = 2
                        db.session.commit()
                        continue

                    # Logic:
                    # Level 0 -> 1: Send if <= 5 mins (300s)
                    # Level 1 -> 2: Send if <= 3 mins (180s)
                    
                    # Thresholds
                    THRESHOLD_5_MIN = 5 * 60
                    THRESHOLD_3_MIN = 3 * 60
                    
                    if event.notification_level == 0:
                        if time_diff <= THRESHOLD_5_MIN:
                            if send_email(app, event.id, "5分钟提醒"):
                                event.notification_level = 1
                                db.session.commit()
                                # Continue to next event to avoid sending level 1 immediately
                                continue
                                
                    if event.notification_level == 1:
                        if time_diff <= THRESHOLD_3_MIN:
                            if send_email(app, event.id, "3分钟提醒"):
                                event.notification_level = 2
                                db.session.commit()
        except Exception as e:
            print(f"Error in scheduler loop: {e}")
        
        time.sleep(30) # Check every 30 seconds

def start_scheduler(app):
    thread = threading.Thread(target=scheduler_loop, args=(app,))
    thread.daemon = True
    thread.start()
