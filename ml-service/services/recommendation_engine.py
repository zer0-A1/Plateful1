"""
Recommendation Engine - Core ML logic for food recommendations
Uses collaborative filtering and content-based filtering approaches
"""

import numpy as np
from typing import List, Dict, Any
from datetime import datetime, timedelta
import random


class RecommendationEngine:
    """
    Main recommendation engine for personalized food suggestions
    """
    
    def __init__(self):
        """Initialize the recommendation engine"""
        self.food_groups = ['protein', 'vegetables', 'carbs', 'fruit', 'dairy', 'fats']
        self.experience_levels = ['never', 'rarely', 'sometimes', 'often']
        self.experience_scores = {
            'never': 0,
            'rarely': 1,
            'sometimes': 2,
            'often': 3
        }
        
        # Food database (in production, this would come from MongoDB)
        self.food_database = self._load_food_database()
    
    def _load_food_database(self) -> Dict[str, List[Dict]]:
        """
        Load food database grouped by food groups
        In production, this would query MongoDB
        """
        return {
            'protein': [
                {'name': 'Chicken', 'difficulty': 'easy', 'allergens': []},
                {'name': 'Fish', 'difficulty': 'medium', 'allergens': ['fish']},
                {'name': 'Eggs', 'difficulty': 'easy', 'allergens': ['eggs']},
                {'name': 'Tofu', 'difficulty': 'medium', 'allergens': ['soy']},
                {'name': 'Lentils', 'difficulty': 'easy', 'allergens': []},
                {'name': 'Beans', 'difficulty': 'easy', 'allergens': []},
            ],
            'vegetables': [
                {'name': 'Carrots', 'difficulty': 'easy', 'allergens': []},
                {'name': 'Broccoli', 'difficulty': 'medium', 'allergens': []},
                {'name': 'Sweet Potato', 'difficulty': 'easy', 'allergens': []},
                {'name': 'Spinach', 'difficulty': 'medium', 'allergens': []},
                {'name': 'Peas', 'difficulty': 'easy', 'allergens': []},
                {'name': 'Bell Peppers', 'difficulty': 'medium', 'allergens': []},
            ],
            'carbs': [
                {'name': 'Rice', 'difficulty': 'easy', 'allergens': []},
                {'name': 'Pasta', 'difficulty': 'easy', 'allergens': ['wheat']},
                {'name': 'Bread', 'difficulty': 'easy', 'allergens': ['wheat']},
                {'name': 'Quinoa', 'difficulty': 'medium', 'allergens': []},
                {'name': 'Oats', 'difficulty': 'easy', 'allergens': []},
            ],
            'fruit': [
                {'name': 'Banana', 'difficulty': 'easy', 'allergens': []},
                {'name': 'Apple', 'difficulty': 'easy', 'allergens': []},
                {'name': 'Berries', 'difficulty': 'easy', 'allergens': []},
                {'name': 'Orange', 'difficulty': 'medium', 'allergens': []},
                {'name': 'Mango', 'difficulty': 'medium', 'allergens': []},
            ],
            'dairy': [
                {'name': 'Yogurt', 'difficulty': 'easy', 'allergens': ['dairy']},
                {'name': 'Cheese', 'difficulty': 'easy', 'allergens': ['dairy']},
                {'name': 'Milk', 'difficulty': 'easy', 'allergens': ['dairy']},
            ],
            'fats': [
                {'name': 'Avocado', 'difficulty': 'medium', 'allergens': []},
                {'name': 'Olive Oil', 'difficulty': 'easy', 'allergens': []},
                {'name': 'Nuts', 'difficulty': 'medium', 'allergens': ['tree nuts']},
            ],
        }
    
    def get_food_recommendations(
        self,
        child_id: str,
        age: str,
        baseline_experience: Dict[str, str],
        meal_history: List[Dict],
        dietary_restrictions: Dict[str, List[str]]
    ) -> List[Dict[str, Any]]:
        """
        Generate personalized food recommendations
        
        Args:
            child_id: Child's unique identifier
            age: Child's age (e.g., "18mons")
            baseline_experience: Food group experience levels
            meal_history: Historical meal data
            dietary_restrictions: Allergies, cultural, preferences
        
        Returns:
            List of recommended foods with scores and reasons
        """
        recommendations = []
        allergens = dietary_restrictions.get('allergies', [])
        
        # Score each food group
        food_group_scores = self._score_food_groups(baseline_experience, meal_history)
        
        # For each food group, recommend foods
        for food_group, group_score in food_group_scores.items():
            foods = self.food_database.get(food_group, [])
            
            for food in foods:
                # Skip if allergen present
                if any(allergen.lower() in food['allergens'] for allergen in allergens):
                    continue
                
                # Calculate food score
                food_score = self._calculate_food_score(
                    food=food,
                    food_group=food_group,
                    group_score=group_score,
                    meal_history=meal_history,
                    age=age
                )
                
                # Generate recommendation reason
                reason = self._generate_recommendation_reason(
                    food=food,
                    food_group=food_group,
                    baseline_experience=baseline_experience,
                    meal_history=meal_history
                )
                
                recommendations.append({
                    'foodName': food['name'],
                    'foodGroup': food_group,
                    'score': round(food_score, 2),
                    'difficulty': food['difficulty'],
                    'reason': reason,
                    'priority': self._get_priority(food_score)
                })
        
        # Sort by score
        recommendations.sort(key=lambda x: x['score'], reverse=True)
        
        # Return top 10
        return recommendations[:10]
    
    def _score_food_groups(
        self,
        baseline_experience: Dict[str, str],
        meal_history: List[Dict]
    ) -> Dict[str, float]:
        """
        Score food groups based on experience and meal history
        Higher score = higher priority for recommendations
        """
        scores = {}
        
        for food_group in self.food_groups:
            # Get baseline experience score
            experience_level = baseline_experience.get(food_group, 'never')
            base_score = self.experience_scores.get(experience_level, 0)
            
            # Inverse score: less experience = higher priority
            priority_score = 3 - base_score
            
            # Check recent meal history
            recent_exposure = self._count_recent_exposure(meal_history, food_group)
            
            # Boost score if not recently served
            if recent_exposure == 0:
                priority_score += 2
            elif recent_exposure == 1:
                priority_score += 1
            
            scores[food_group] = max(0, priority_score)
        
        return scores
    
    def _count_recent_exposure(
        self,
        meal_history: List[Dict],
        food_group: str,
        days: int = 7
    ) -> int:
        """Count how many times a food group appeared in recent meals"""
        if not meal_history:
            return 0
        
        count = 0
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        for meal in meal_history:
            meal_date = meal.get('dateTime')
            if isinstance(meal_date, str):
                meal_date = datetime.fromisoformat(meal_date.replace('Z', '+00:00'))
            
            if meal_date and meal_date >= cutoff_date:
                # Check if food group is in this meal
                for food in meal.get('foodsServed', []):
                    if food.get('foodGroup') == food_group:
                        count += 1
                        break
        
        return count
    
    def _calculate_food_score(
        self,
        food: Dict,
        food_group: str,
        group_score: float,
        meal_history: List[Dict],
        age: str
    ) -> float:
        """
        Calculate individual food recommendation score
        """
        score = group_score
        
        # Difficulty adjustment (easier foods get higher scores for younger kids)
        if food['difficulty'] == 'easy':
            score += 2
        elif food['difficulty'] == 'medium':
            score += 1
        
        # Check if food was recently served (penalty)
        food_recently_served = self._was_food_recently_served(meal_history, food['name'])
        if food_recently_served:
            score -= 2
        
        # Age-appropriate bonus
        age_months = self._parse_age_to_months(age)
        if age_months < 12 and food['difficulty'] == 'easy':
            score += 1
        
        # Add some randomness to avoid always recommending same foods
        score += random.uniform(-0.5, 0.5)
        
        return max(0, score)
    
    def _was_food_recently_served(
        self,
        meal_history: List[Dict],
        food_name: str,
        days: int = 7
    ) -> bool:
        """Check if a specific food was recently served"""
        if not meal_history:
            return False
        
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        for meal in meal_history:
            meal_date = meal.get('dateTime')
            if isinstance(meal_date, str):
                meal_date = datetime.fromisoformat(meal_date.replace('Z', '+00:00'))
            
            if meal_date and meal_date >= cutoff_date:
                for food in meal.get('foodsServed', []):
                    if food.get('foodName', '').lower() == food_name.lower():
                        return True
        
        return False
    
    def _parse_age_to_months(self, age: str) -> int:
        """Parse age string to months"""
        if 'mons' in age:
            return int(age.replace('mons', ''))
        elif 'years' in age:
            return int(age.replace('years', '')) * 12
        return 18  # Default
    
    def _generate_recommendation_reason(
        self,
        food: Dict,
        food_group: str,
        baseline_experience: Dict[str, str],
        meal_history: List[Dict]
    ) -> str:
        """Generate human-readable reason for recommendation"""
        experience_level = baseline_experience.get(food_group, 'never')
        recent_exposure = self._count_recent_exposure(meal_history, food_group)
        
        if experience_level == 'never':
            return f"New food to introduce from {food_group} group"
        elif experience_level == 'rarely':
            return f"Building experience with {food_group}"
        elif recent_exposure == 0:
            return f"Great time to reintroduce {food_group}"
        else:
            return f"Recommended based on eating patterns"
    
    def _get_priority(self, score: float) -> str:
        """Convert score to priority level"""
        if score >= 5:
            return 'high'
        elif score >= 3:
            return 'medium'
        else:
            return 'low'
    
    def get_next_food_to_introduce(
        self,
        baseline_experience: Dict[str, str],
        meal_history: List[Dict],
        goal: str = 'balanced'
    ) -> Dict[str, Any]:
        """
        Get the single best next food to introduce
        
        Args:
            baseline_experience: Food group experience levels
            meal_history: Historical meal data
            goal: 'expand_vegetables', 'increase_protein', or 'balanced'
        
        Returns:
            Dict with recommended food and rationale
        """
        # Get all recommendations
        recommendations = self.get_food_recommendations(
            child_id='temp',
            age='18mons',
            baseline_experience=baseline_experience,
            meal_history=meal_history,
            dietary_restrictions={'allergies': []}
        )
        
        if not recommendations:
            return {
                'foodName': 'No recommendations available',
                'reason': 'Try logging more meals to get better recommendations'
            }
        
        # Filter by goal if specified
        if goal == 'expand_vegetables':
            veg_recs = [r for r in recommendations if r['foodGroup'] == 'vegetables']
            if veg_recs:
                return veg_recs[0]
        elif goal == 'increase_protein':
            protein_recs = [r for r in recommendations if r['foodGroup'] == 'protein']
            if protein_recs:
                return protein_recs[0]
        
        # Return top recommendation
        return recommendations[0]
