"""
Pattern Analyzer - Analyze eating patterns and provide insights
"""

from typing import List, Dict, Any
from datetime import datetime, timedelta
from collections import Counter, defaultdict
import statistics


class PatternAnalyzer:
    """
    Analyze child's eating patterns and generate insights
    """
    
    def __init__(self):
        """Initialize pattern analyzer"""
        self.food_groups = ['protein', 'vegetables', 'carbs', 'fruit', 'dairy', 'fats']
        self.meal_types = ['breakfast', 'lunch', 'dinner', 'snack']
    
    def analyze(
        self,
        meal_history: List[Dict],
        timeframe: str = 'week'
    ) -> Dict[str, Any]:
        """
        Analyze eating patterns
        
        Args:
            meal_history: List of meal records
            timeframe: 'week' or 'month'
        
        Returns:
            Dict with pattern insights
        """
        if not meal_history:
            return self._empty_analysis()
        
        # Filter meals by timeframe
        filtered_meals = self._filter_by_timeframe(meal_history, timeframe)
        
        if not filtered_meals:
            return self._empty_analysis()
        
        # Calculate various patterns
        food_group_distribution = self._analyze_food_group_distribution(filtered_meals)
        meal_type_patterns = self._analyze_meal_type_patterns(filtered_meals)
        consumption_trends = self._analyze_consumption_trends(filtered_meals)
        variety_score = self._calculate_variety_score(filtered_meals)
        consistency_score = self._calculate_consistency_score(filtered_meals)
        
        # Generate insights
        insights = self._generate_insights(
            food_group_distribution,
            meal_type_patterns,
            consumption_trends,
            variety_score,
            consistency_score
        )
        
        # Generate recommendations
        recommendations = self._generate_recommendations(
            food_group_distribution,
            consumption_trends,
            variety_score
        )
        
        return {
            'timeframe': timeframe,
            'totalMeals': len(filtered_meals),
            'foodGroupDistribution': food_group_distribution,
            'mealTypePatterns': meal_type_patterns,
            'consumptionTrends': consumption_trends,
            'varietyScore': variety_score,
            'consistencyScore': consistency_score,
            'insights': insights,
            'recommendations': recommendations
        }
    
    def _filter_by_timeframe(
        self,
        meal_history: List[Dict],
        timeframe: str
    ) -> List[Dict]:
        """Filter meals by timeframe"""
        days = 7 if timeframe == 'week' else 30
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        filtered = []
        for meal in meal_history:
            meal_date = meal.get('dateTime')
            if isinstance(meal_date, str):
                meal_date = datetime.fromisoformat(meal_date.replace('Z', '+00:00'))
            
            if meal_date and meal_date >= cutoff_date:
                filtered.append(meal)
        
        return filtered
    
    def _analyze_food_group_distribution(
        self,
        meals: List[Dict]
    ) -> Dict[str, Any]:
        """Analyze how often each food group appears"""
        group_counts = Counter()
        total_foods = 0
        
        for meal in meals:
            for food in meal.get('foodsServed', []):
                food_group = food.get('foodGroup', 'unknown')
                group_counts[food_group] += 1
                total_foods += 1
        
        distribution = {}
        for group in self.food_groups:
            count = group_counts.get(group, 0)
            percentage = (count / total_foods * 100) if total_foods > 0 else 0
            distribution[group] = {
                'count': count,
                'percentage': round(percentage, 1)
            }
        
        return distribution
    
    def _analyze_meal_type_patterns(
        self,
        meals: List[Dict]
    ) -> Dict[str, Any]:
        """Analyze patterns by meal type"""
        meal_type_data = defaultdict(lambda: {
            'count': 0,
            'food_groups': Counter()
        })
        
        for meal in meals:
            meal_type = meal.get('mealType', 'unknown')
            meal_type_data[meal_type]['count'] += 1
            
            for food in meal.get('foodsServed', []):
                food_group = food.get('foodGroup')
                if food_group:
                    meal_type_data[meal_type]['food_groups'][food_group] += 1
        
        patterns = {}
        for meal_type in self.meal_types:
            data = meal_type_data.get(meal_type, {'count': 0, 'food_groups': Counter()})
            
            # Most common food groups for this meal type
            top_groups = data['food_groups'].most_common(3)
            
            patterns[meal_type] = {
                'count': data['count'],
                'topFoodGroups': [
                    {'group': group, 'count': count}
                    for group, count in top_groups
                ]
            }
        
        return patterns
    
    def _analyze_consumption_trends(
        self,
        meals: List[Dict]
    ) -> Dict[str, Any]:
        """Analyze consumption level trends"""
        consumption_levels = []
        food_acceptance = defaultdict(list)
        
        for meal in meals:
            for food in meal.get('foodsServed', []):
                level = food.get('consumptionLevel', 'none')
                
                # Map consumption level to score
                level_score = {
                    'none': 0,
                    'tasted': 1,
                    'some': 2,
                    'most': 3,
                    'all': 4
                }.get(level, 0)
                
                consumption_levels.append(level_score)
                
                food_group = food.get('foodGroup')
                if food_group:
                    food_acceptance[food_group].append(level_score)
        
        # Calculate average consumption
        avg_consumption = statistics.mean(consumption_levels) if consumption_levels else 0
        
        # Calculate acceptance rate per food group
        group_acceptance = {}
        for group in self.food_groups:
            scores = food_acceptance.get(group, [0])
            avg_score = statistics.mean(scores)
            acceptance_rate = (avg_score / 4) * 100  # Convert to percentage
            
            group_acceptance[group] = {
                'averageScore': round(avg_score, 2),
                'acceptanceRate': round(acceptance_rate, 1)
            }
        
        return {
            'overallConsumption': round(avg_consumption, 2),
            'overallAcceptanceRate': round((avg_consumption / 4) * 100, 1),
            'groupAcceptance': group_acceptance
        }
    
    def _calculate_variety_score(self, meals: List[Dict]) -> Dict[str, Any]:
        """Calculate variety score (0-100)"""
        unique_foods = set()
        food_groups_used = set()
        
        for meal in meals:
            for food in meal.get('foodsServed', []):
                food_name = food.get('foodName', '').lower()
                food_group = food.get('foodGroup')
                
                if food_name:
                    unique_foods.add(food_name)
                if food_group:
                    food_groups_used.add(food_group)
        
        # Calculate score
        # - More unique foods = higher score
        # - More food groups = higher score
        food_variety_score = min(len(unique_foods) * 5, 60)  # Max 60 points
        group_variety_score = len(food_groups_used) * 6.67  # Max 40 points (6 groups)
        
        total_score = food_variety_score + group_variety_score
        
        return {
            'score': round(total_score, 1),
            'uniqueFoods': len(unique_foods),
            'foodGroupsCovered': len(food_groups_used),
            'rating': self._get_rating(total_score)
        }
    
    def _calculate_consistency_score(self, meals: List[Dict]) -> Dict[str, Any]:
        """Calculate meal consistency score (0-100)"""
        if not meals:
            return {'score': 0, 'rating': 'No data'}
        
        # Calculate meals per day
        days_span = (
            (meals[0].get('dateTime') or datetime.utcnow()) -
            (meals[-1].get('dateTime') or datetime.utcnow())
        ).days + 1
        
        meals_per_day = len(meals) / max(days_span, 1)
        
        # Ideal is 4-5 meals/day (3 meals + 1-2 snacks)
        # Score based on how close to ideal
        if 4 <= meals_per_day <= 5:
            score = 100
        elif 3 <= meals_per_day <= 6:
            score = 80
        elif 2 <= meals_per_day <= 7:
            score = 60
        else:
            score = 40
        
        return {
            'score': score,
            'mealsPerDay': round(meals_per_day, 1),
            'rating': self._get_rating(score)
        }
    
    def _generate_insights(
        self,
        food_group_distribution: Dict,
        meal_type_patterns: Dict,
        consumption_trends: Dict,
        variety_score: Dict,
        consistency_score: Dict
    ) -> List[str]:
        """Generate human-readable insights"""
        insights = []
        
        # Variety insights
        if variety_score['score'] >= 70:
            insights.append(f"Great food variety! {variety_score['uniqueFoods']} different foods tried.")
        elif variety_score['score'] >= 40:
            insights.append(f"Good variety with {variety_score['uniqueFoods']} foods. Try adding more options.")
        else:
            insights.append(f"Limited variety. Consider introducing new foods gradually.")
        
        # Acceptance rate insights
        acceptance_rate = consumption_trends['overallAcceptanceRate']
        if acceptance_rate >= 70:
            insights.append(f"Excellent food acceptance at {acceptance_rate}%!")
        elif acceptance_rate >= 50:
            insights.append(f"Good acceptance rate of {acceptance_rate}%. Keep it up!")
        else:
            insights.append(f"Acceptance rate is {acceptance_rate}%. Stay patient and keep offering.")
        
        # Food group insights
        for group, data in food_group_distribution.items():
            if data['percentage'] < 10 and group in ['vegetables', 'protein']:
                insights.append(f"Consider adding more {group} to meals.")
        
        # Consistency insights
        if consistency_score['score'] >= 80:
            insights.append("Consistent meal schedule established!")
        else:
            insights.append("Try maintaining regular meal times.")
        
        return insights
    
    def _generate_recommendations(
        self,
        food_group_distribution: Dict,
        consumption_trends: Dict,
        variety_score: Dict
    ) -> List[str]:
        """Generate actionable recommendations"""
        recommendations = []
        
        # Find underrepresented food groups
        for group, data in food_group_distribution.items():
            if data['percentage'] < 15:
                recommendations.append(f"Add more {group} to upcoming meals")
        
        # Acceptance-based recommendations
        group_acceptance = consumption_trends['groupAcceptance']
        for group, data in group_acceptance.items():
            if data['acceptanceRate'] < 40:
                recommendations.append(
                    f"Try different preparations of {group} to improve acceptance"
                )
        
        # Variety recommendations
        if variety_score['score'] < 50:
            recommendations.append("Introduce one new food per week")
        
        if not recommendations:
            recommendations.append("Keep up the great work with balanced nutrition!")
        
        return recommendations[:5]  # Return top 5
    
    def _get_rating(self, score: float) -> str:
        """Convert score to rating"""
        if score >= 80:
            return 'Excellent'
        elif score >= 60:
            return 'Good'
        elif score >= 40:
            return 'Fair'
        else:
            return 'Needs Improvement'
    
    def _empty_analysis(self) -> Dict[str, Any]:
        """Return empty analysis structure"""
        return {
            'timeframe': 'week',
            'totalMeals': 0,
            'foodGroupDistribution': {},
            'mealTypePatterns': {},
            'consumptionTrends': {},
            'varietyScore': {'score': 0, 'rating': 'No data'},
            'consistencyScore': {'score': 0, 'rating': 'No data'},
            'insights': ['Start logging meals to see patterns and insights'],
            'recommendations': ['Log your first meal to get personalized recommendations']
        }
