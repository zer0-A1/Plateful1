"""
Configuration for ML Service
"""

import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


class Config:
    """Base configuration"""
    
    # Flask
    DEBUG = os.getenv('DEBUG', 'False').lower() == 'true'
    PORT = int(os.getenv('PORT', 5000))
    HOST = os.getenv('HOST', '0.0.0.0')
    
    # MongoDB (if needed for accessing food database)
    MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/plateful')
    
    # API Keys (if needed for external services)
    API_KEY = os.getenv('API_KEY', '')
    
    # Logging
    LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')
    
    # Recommendation Engine Settings
    RECOMMENDATION_LIMIT = int(os.getenv('RECOMMENDATION_LIMIT', 10))
    PATTERN_ANALYSIS_DAYS_WEEK = 7
    PATTERN_ANALYSIS_DAYS_MONTH = 30
    
    # Macro Calculator Settings
    DEFAULT_ACTIVITY_LEVEL = 'moderate'
    DEFAULT_GENDER = 'unspecified'
    
    # CORS
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', '*').split(',')


class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True
    LOG_LEVEL = 'DEBUG'


class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    LOG_LEVEL = 'INFO'


class TestingConfig(Config):
    """Testing configuration"""
    TESTING = True
    LOG_LEVEL = 'DEBUG'


# Config dictionary
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}


def get_config(env: str = None) -> Config:
    """
    Get configuration based on environment
    
    Args:
        env: Environment name (development, production, testing)
    
    Returns:
        Config instance
    """
    if env is None:
        env = os.getenv('FLASK_ENV', 'development')
    
    return config.get(env, config['default'])
