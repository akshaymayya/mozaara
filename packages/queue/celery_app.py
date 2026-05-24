import os
import logging
from celery import Celery
from kombu import Queue, Exchange

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("REIntelligenceQueue")

# Retrieve redis URL from Upstash Redis or local redis docker service
REDIS_URL = os.environ.get("UPSTASH_REDIS_URL", "redis://localhost:6379/0")

# Setup celery client
app = Celery(
    "re_intelligence_queue",
    broker=REDIS_URL,
    backend=REDIS_URL
)

# ── QUEUES SEGREGATION & ROUTING ──
# Isolate traffic to protect financial calculators from heavy OCR scrapes
app.conf.task_queues = (
    Queue("financial_queue", routing_key="financial.#"),
    Queue("ai_queue", routing_key="ai.#"),
    Queue("newsletter_queue", routing_key="newsletter.#"),
    Queue("scraper_queue", routing_key="scraper.#"),
    Queue("export_queue", routing_key="export.#"),
    Queue("dead_letter_queue", routing_key="dlq.#"), # SOC2 compliant failure queue
)

app.conf.task_routes = {
    "packages.queue.tasks.financial.*": {"queue": "financial_queue"},
    "packages.queue.tasks.ai.*": {"queue": "ai_queue"},
    "packages.queue.tasks.newsletter.*": {"queue": "newsletter_queue"},
    "packages.queue.tasks.scraper.*": {"queue": "scraper_queue"},
    "packages.queue.tasks.export.*": {"queue": "export_queue"},
}

# ── FAILURE RECOVERIES & POLICY ──
app.conf.task_publish_retry = True
app.conf.task_publish_retry_policy = {
    "max_retries": 3,
    "interval_start": 2,
    "interval_step": 2,
    "interval_max": 10,
}

app.conf.timezone = "Asia/Kolkata"
app.conf.worker_prefetch_multiplier = 1 # Fair-trade model: workers pull exactly 1 task at a time

logger.info("Celery Task Engine successfully initialized.")
