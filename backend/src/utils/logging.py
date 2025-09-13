"""Logging utility for the stress analysis application"""

import logging
import os
from datetime import datetime

# Configure logging
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").upper()
LOG_FORMAT = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"

logging.basicConfig(
    level=LOG_LEVEL,
    format=LOG_FORMAT,
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler("stress_analysis.log")
    ]
)

logger = logging.getLogger("stress_analysis")

def log_info(message: str):
    """Log info message"""
    logger.info(message)

def log_warning(message: str):
    """Log warning message"""
    logger.warning(message)

def log_error(message: str):
    """Log error message"""
    logger.error(message)

def log_exception(message: str):
    """Log exception with traceback"""
    logger.exception(message)