"""
Logger - Logging configuration for ML service
"""

import logging
import sys
from datetime import datetime


def setup_logger(name: str, level: str = 'INFO') -> logging.Logger:
    """
    Setup logger with consistent formatting
    
    Args:
        name: Logger name
        level: Log level (DEBUG, INFO, WARNING, ERROR, CRITICAL)
    
    Returns:
        Configured logger instance
    """
    # Create logger
    logger = logging.getLogger(name)
    logger.setLevel(getattr(logging, level.upper(), logging.INFO))
    
    # Remove existing handlers
    logger.handlers = []
    
    # Create console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(getattr(logging, level.upper(), logging.INFO))
    
    # Create formatter
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        datefmt='%Y-%m-%d %H:%M:%S'
    )
    
    console_handler.setFormatter(formatter)
    logger.addHandler(console_handler)
    
    return logger


class RequestLogger:
    """Log HTTP requests and responses"""
    
    def __init__(self, logger: logging.Logger):
        self.logger = logger
    
    def log_request(self, method: str, path: str, data: dict = None):
        """Log incoming request"""
        self.logger.info(f"Request: {method} {path}")
        if data:
            self.logger.debug(f"Request data: {data}")
    
    def log_response(self, status_code: int, path: str, duration_ms: float = None):
        """Log response"""
        duration_str = f" ({duration_ms:.2f}ms)" if duration_ms else ""
        self.logger.info(f"Response: {status_code} {path}{duration_str}")
    
    def log_error(self, error: Exception, path: str):
        """Log error"""
        self.logger.error(f"Error in {path}: {str(error)}", exc_info=True)
