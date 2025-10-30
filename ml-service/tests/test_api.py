"""
Tests for ML Service Endpoints
"""

import pytest
import json
from app import app


@pytest.fixture
def client():
    """Create test client"""
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client


def test_health_check(client):
    """Test health check endpoint"""
    response = client.get('/health')
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert data['status'] == 'healthy'
    assert data['service'] == 'plateful-ml-service'


def test_food_recommendations(client):
    """Test food recommendations endpoint"""
    payload = {
        'childId': 'test123',
        'age': '18mons',
        'baselineFoodExperience': {
            'protein': 'rarely',
            'vegetables': 'sometimes',
            'carbs': 'often',
            'fruit': 'sometimes',
            'dairy': 'often',
            'fats': 'rarely'
        },
        'mealHistory': [],
        'dietaryRestrictions': {
            'allergies': [],
            'cultural': [],
            'preferences': []
        }
    }
    
    response = client.post(
        '/api/recommendations/foods',
        data=json.dumps(payload),
        content_type='application/json'
    )
    
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert data['success'] is True
    assert 'recommendations' in data
    assert len(data['recommendations']) > 0


def test_macro_calculation(client):
    """Test macro calculation endpoint"""
    payload = {
        'childId': 'test123',
        'age': '18mons',
        'gender': 'male',
        'activityLevel': 'moderate'
    }
    
    response = client.post(
        '/api/recommendations/macros',
        data=json.dumps(payload),
        content_type='application/json'
    )
    
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert data['success'] is True
    assert 'macroTargets' in data
    assert 'dailyCalories' in data['macroTargets']
    assert data['macroTargets']['dailyCalories'] > 0


def test_pattern_analysis(client):
    """Test pattern analysis endpoint"""
    payload = {
        'childId': 'test123',
        'mealHistory': [
            {
                'dateTime': '2025-10-28T08:00:00Z',
                'mealType': 'breakfast',
                'foodsServed': [
                    {
                        'foodName': 'Banana',
                        'foodGroup': 'fruit',
                        'consumptionLevel': 'all'
                    }
                ]
            }
        ],
        'timeframe': 'week'
    }
    
    response = client.post(
        '/api/recommendations/patterns',
        data=json.dumps(payload),
        content_type='application/json'
    )
    
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert data['success'] is True
    assert 'patterns' in data


def test_next_food_recommendation(client):
    """Test next food recommendation endpoint"""
    payload = {
        'childId': 'test123',
        'baselineFoodExperience': {
            'protein': 'rarely',
            'vegetables': 'never',
            'carbs': 'often'
        },
        'mealHistory': [],
        'goal': 'expand_vegetables'
    }
    
    response = client.post(
        '/api/recommendations/next-food',
        data=json.dumps(payload),
        content_type='application/json'
    )
    
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert data['success'] is True
    assert 'nextFood' in data


def test_batch_recommendations(client):
    """Test batch recommendations endpoint"""
    payload = {
        'childId': 'test123',
        'age': '18mons',
        'gender': 'male',
        'baselineFoodExperience': {
            'protein': 'rarely',
            'vegetables': 'sometimes'
        },
        'mealHistory': [],
        'dietaryRestrictions': {'allergies': []}
    }
    
    response = client.post(
        '/api/recommendations/batch',
        data=json.dumps(payload),
        content_type='application/json'
    )
    
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert data['success'] is True
    assert 'recommendations' in data
    assert 'foods' in data['recommendations']
    assert 'macros' in data['recommendations']
    assert 'patterns' in data['recommendations']


def test_invalid_age_format(client):
    """Test invalid age format returns 400"""
    payload = {
        'age': 'invalid',
        'baselineFoodExperience': {}
    }
    
    response = client.post(
        '/api/recommendations/foods',
        data=json.dumps(payload),
        content_type='application/json'
    )
    
    assert response.status_code == 400


def test_missing_required_field(client):
    """Test missing required field returns 400"""
    payload = {
        'childId': 'test123'
        # Missing 'age' field
    }
    
    response = client.post(
        '/api/recommendations/foods',
        data=json.dumps(payload),
        content_type='application/json'
    )
    
    assert response.status_code == 400


def test_404_endpoint(client):
    """Test non-existent endpoint returns 404"""
    response = client.get('/api/nonexistent')
    assert response.status_code == 404
