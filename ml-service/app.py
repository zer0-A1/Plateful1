from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from datetime import datetime
import numpy as np
from pymongo import MongoClient

app = Flask(__name__)
CORS(app)

# MongoDB connection
MONGO_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/plateful')
client = MongoClient(MONGO_URI)
db = client.get_database()

# Health check endpoint
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'success': True,
        'message': 'Plateful ML Service is running',
        'timestamp': datetime.now().isoformat()
    }), 200

# Food acceptance prediction
@app.route('/ml/acceptance/predict', methods=['POST'])
def predict_acceptance():
    """
    Predict food acceptance score based on consumption history
    
    Expected input:
    {
        "child_id": "string",
        "food_id": "string",
        "consumption_history": [
            {"date": "2025-10-01", "served": 100, "consumed": 0},
            ...
        ]
    }
    """
    try:
        data = request.json
        child_id = data.get('child_id')
        food_id = data.get('food_id')
        history = data.get('consumption_history', [])
        
        if not history:
            return jsonify({
                'success': False,
                'message': 'No consumption history provided'
            }), 400
        
        # Calculate acceptance score (simplified algorithm)
        acceptance_score = calculate_acceptance_score(history)
        trend = determine_trend(history)
        
        return jsonify({
            'success': True,
            'food_id': food_id,
            'acceptance_score': acceptance_score,
            'trend': trend,
            'confidence': 0.85,
            'prediction': {
                'likely_accepted_by': predict_acceptance_date(history, acceptance_score),
                'suggested_strategy': get_acceptance_strategy(acceptance_score, trend)
            },
            'model_version': 'v1.0.0'
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

# Pattern recognition
@app.route('/ml/patterns/analyze', methods=['POST'])
def analyze_patterns():
    """
    Analyze food consumption patterns to identify struggles and preferences
    
    Expected input:
    {
        "child_id": "string",
        "analysis_period_days": 30
    }
    """
    try:
        data = request.json
        child_id = data.get('child_id')
        period_days = data.get('analysis_period_days', 30)
        
        # Get meal data from MongoDB
        meals = list(db.meals.find({
            'childId': child_id,
            'status': 'completed'
        }).sort('mealDate', -1).limit(period_days * 3))  # ~3 meals per day
        
        if not meals:
            return jsonify({
                'success': False,
                'message': 'No meal data found for analysis'
            }), 400
        
        # Analyze patterns
        patterns = {
            'food_struggles': identify_food_struggles(meals),
            'texture_issues': identify_texture_issues(meals),
            'food_group_preferences': calculate_food_group_preferences(meals)
        }
        
        return jsonify({
            'success': True,
            'patterns': patterns
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

# Recommendation generation
@app.route('/ml/recommendations/generate', methods=['POST'])
def generate_recommendations():
    """
    Generate meal recommendations based on current macros and history
    
    Expected input:
    {
        "child_id": "string",
        "current_macros": {...},
        "recent_meals": [...],
        "dietary_restrictions": {...},
        "food_preferences": {...}
    }
    """
    try:
        data = request.json
        child_id = data.get('child_id')
        current_macros = data.get('current_macros', {})
        recent_meals = data.get('recent_meals', [])
        
        # Generate recommendations
        recommendations = {
            'next_meal_suggestions': generate_meal_suggestions(
                current_macros, 
                recent_meals,
                data.get('dietary_restrictions', {}),
                data.get('food_preferences', {})
            ),
            'macro_adjustments': calculate_macro_adjustments(current_macros),
            'weekly_meal_plan': generate_weekly_plan(current_macros, recent_meals)
        }
        
        return jsonify({
            'success': True,
            'recommendations': recommendations,
            'model_version': 'v1.0.0',
            'confidence': 0.80
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

# Helper functions
def calculate_acceptance_score(history):
    """Calculate food acceptance score (0-100)"""
    if not history:
        return 0
    
    # Calculate average consumption percentage
    percentages = []
    for entry in history:
        served = entry.get('served', 0)
        consumed = entry.get('consumed', 0)
        if served > 0:
            percentages.append((consumed / served) * 100)
    
    if not percentages:
        return 0
    
    # Weight recent entries more heavily
    weights = np.linspace(0.5, 1.0, len(percentages))
    weighted_avg = np.average(percentages, weights=weights)
    
    return round(min(100, max(0, weighted_avg)), 2)

def determine_trend(history):
    """Determine if acceptance is improving, declining, or stable"""
    if len(history) < 3:
        return 'stable'
    
    percentages = []
    for entry in history:
        served = entry.get('served', 0)
        consumed = entry.get('consumed', 0)
        if served > 0:
            percentages.append((consumed / served) * 100)
    
    # Compare first half to second half
    mid = len(percentages) // 2
    first_half_avg = np.mean(percentages[:mid])
    second_half_avg = np.mean(percentages[mid:])
    
    diff = second_half_avg - first_half_avg
    
    if diff > 10:
        return 'improving'
    elif diff < -10:
        return 'declining'
    else:
        return 'stable'

def predict_acceptance_date(history, current_score):
    """Predict when food will be accepted (simplified)"""
    if current_score >= 70:
        return 'Already accepted'
    
    # Estimate based on current trend
    trend = determine_trend(history)
    
    if trend == 'improving':
        return '2-3 weeks'
    elif trend == 'stable':
        return '4-6 weeks'
    else:
        return 'More time needed'

def get_acceptance_strategy(score, trend):
    """Get strategy recommendation based on acceptance score"""
    if score < 20:
        return 'Continue offering in small portions alongside preferred foods'
    elif score < 50:
        return 'Gradually increase portion sizes as child shows interest'
    elif score < 70:
        return 'Maintain current approach, acceptance is progressing well'
    else:
        return 'Food is well accepted, continue regular offerings'

def identify_food_struggles(meals):
    """Identify foods the child is struggling with"""
    struggles = []
    
    # Simplified analysis - needs real ML model
    food_consumption = {}
    
    for meal in meals:
        for food in meal.get('foodsServed', []):
            food_id = str(food.get('foodId'))
            if food_id not in food_consumption:
                food_consumption[food_id] = {'served': 0, 'consumed': 0, 'count': 0}
            
            food_consumption[food_id]['count'] += 1
    
    # Identify foods with low consumption rates
    for food_id, data in food_consumption.items():
        if data['count'] >= 3:  # At least 3 servings
            rate = 0 if data['served'] == 0 else (data['consumed'] / data['served']) * 100
            if rate < 30:  # Less than 30% consumption
                struggles.append({
                    'type': 'ingredient',
                    'food_item': food_id,
                    'confidence': 0.85,
                    'occurrences': data['count'],
                    'pattern_description': 'Consistently low consumption'
                })
    
    return struggles

def identify_texture_issues(meals):
    """Identify potential texture sensitivities"""
    # Placeholder - needs real implementation
    return []

def calculate_food_group_preferences(meals):
    """Calculate acceptance rates by food group"""
    food_groups = ['protein', 'carbs', 'fruit', 'dairy', 'vegetables', 'fats']
    preferences = {}
    
    for group in food_groups:
        total_served = 0
        total_consumed = 0
        
        for meal in meals:
            consumption = meal.get('consumption', {}).get(group, {})
            total_served += consumption.get('served', 0)
            total_consumed += consumption.get('consumed', 0)
        
        preferences[group] = 0 if total_served == 0 else round((total_consumed / total_served), 2)
    
    return preferences

def generate_meal_suggestions(current_macros, recent_meals, dietary_restrictions, food_preferences):
    """Generate next meal suggestions"""
    suggestions = []
    
    # Identify what needs to increase
    target_macros = {'protein': 25, 'vegetables': 30, 'carbs': 25, 'fruit': 10, 'dairy': 5, 'fats': 5}
    
    for group, target in target_macros.items():
        current = current_macros.get(group, 0)
        if current < target - 5:  # 5 percentage point tolerance
            suggestions.append({
                'food_group': group,
                'priority': 'high',
                'reason': f'Increase {group} intake to meet nutritional goals'
            })
    
    return suggestions

def calculate_macro_adjustments(current_macros):
    """Calculate recommended macro adjustments"""
    adjustments = {'increase': {}, 'decrease': {}}
    
    target_macros = {'protein': 25, 'vegetables': 30, 'carbs': 25, 'fruit': 10, 'dairy': 5, 'fats': 5}
    
    for group, target in target_macros.items():
        current = current_macros.get(group, 0)
        diff = current - target
        
        if diff < -5:
            adjustments['increase'][group] = {
                'target_increase': abs(diff),
                'priority': 'high' if abs(diff) > 10 else 'medium'
            }
        elif diff > 5:
            adjustments['decrease'][group] = {
                'target_decrease': diff,
                'priority': 'medium'
            }
    
    return adjustments

def generate_weekly_plan(current_macros, recent_meals):
    """Generate weekly meal plan (simplified)"""
    # Placeholder - needs real implementation
    return []

if __name__ == '__main__':
    port = int(os.getenv('ML_API_PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
