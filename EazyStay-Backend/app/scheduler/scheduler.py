from apscheduler.schedulers.background import BackgroundScheduler
from app.scheduler.jobs import daily_job

scheduler = BackgroundScheduler()

def start_scheduler():
    scheduler.add_job(daily_job)
    scheduler.start()