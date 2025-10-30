"""
Macro Calculator - Calculate personalized macro nutrient targets
Based on age, gender, and activity level
"""

from typing import Dict, Any


class MacroCalculator:
    """
    Calculate macro nutrient targets for children
    Based on pediatric nutrition guidelines
    """
    
    def __init__(self):
        """Initialize macro calculator with age-based guidelines"""
        # Daily calorie needs by age (in months) and gender
        # Source: WHO/CDC growth standards
        self.calorie_guidelines = {
            # 6-11 months
            (6, 11): {'male': 750, 'female': 700, 'unspecified': 725},
            # 12-23 months
            (12, 23): {'male': 1000, 'female': 950, 'unspecified': 975},
            # 24-35 months
            (24, 35): {'male': 1300, 'female': 1250, 'unspecified': 1275},
            # 36-47 months
            (36, 47): {'male': 1500, 'female': 1450, 'unspecified': 1475},
            # 48+ months
            (48, 999): {'male': 1700, 'female': 1600, 'unspecified': 1650},
        }
        
        # Macro distribution percentages
        self.macro_distribution = {
            'protein': 0.20,  # 20% of calories from protein
            'carbs': 0.50,    # 50% of calories from carbs
            'fats': 0.30,     # 30% of calories from fats
        }
        
        # Activity multipliers
        self.activity_multipliers = {
            'sedentary': 1.0,
            'light': 1.1,
            'moderate': 1.2,
            'active': 1.3,
            'very_active': 1.4,
        }
    
    def calculate_targets(
        self,
        age: str,
        gender: str = 'unspecified',
        activity_level: str = 'moderate'
    ) -> Dict[str, Any]:
        """
        Calculate macro nutrient targets
        
        Args:
            age: Child's age (e.g., "18mons", "2years")
            gender: "male", "female", or "unspecified"
            activity_level: Activity level
        
        Returns:
            Dict with calorie and macro targets
        """
        # Parse age to months
        age_months = self._parse_age_to_months(age)
        
        # Get base calorie needs
        base_calories = self._get_base_calories(age_months, gender)
        
        # Adjust for activity level
        activity_multiplier = self.activity_multipliers.get(activity_level, 1.2)
        daily_calories = int(base_calories * activity_multiplier)
        
        # Calculate macros
        macros = self._calculate_macros(daily_calories)
        
        # Calculate food group servings
        servings = self._calculate_servings(age_months)
        
        return {
            'dailyCalories': daily_calories,
            'baseCalories': base_calories,
            'activityMultiplier': activity_multiplier,
            'macros': macros,
            'servings': servings,
            'ageGroup': self._get_age_group(age_months),
            'notes': self._generate_notes(age_months, gender)
        }
    
    def _parse_age_to_months(self, age: str) -> int:
        """Parse age string to months"""
        age = age.lower()
        
        if 'mons' in age or 'months' in age:
            return int(age.replace('mons', '').replace('months', '').strip())
        elif 'years' in age or 'year' in age:
            years = int(age.replace('years', '').replace('year', '').strip())
            return years * 12
        
        # Default
        return 18
    
    def _get_base_calories(self, age_months: int, gender: str) -> int:
        """Get base calorie needs for age and gender"""
        for (min_age, max_age), calories in self.calorie_guidelines.items():
            if min_age <= age_months <= max_age:
                return calories.get(gender, calories['unspecified'])
        
        # Default for older kids
        return self.calorie_guidelines[(48, 999)].get(gender, 1650)
    
    def _calculate_macros(self, daily_calories: int) -> Dict[str, Any]:
        """Calculate macro nutrient targets in grams"""
        # Calculate calories per macro
        protein_calories = daily_calories * self.macro_distribution['protein']
        carb_calories = daily_calories * self.macro_distribution['carbs']
        fat_calories = daily_calories * self.macro_distribution['fats']
        
        # Convert to grams (protein: 4 cal/g, carbs: 4 cal/g, fats: 9 cal/g)
        protein_grams = int(protein_calories / 4)
        carb_grams = int(carb_calories / 4)
        fat_grams = int(fat_calories / 9)
        
        return {
            'protein': {
                'grams': protein_grams,
                'calories': protein_calories,
                'percentage': int(self.macro_distribution['protein'] * 100)
            },
            'carbs': {
                'grams': carb_grams,
                'calories': carb_calories,
                'percentage': int(self.macro_distribution['carbs'] * 100)
            },
            'fats': {
                'grams': fat_grams,
                'calories': fat_calories,
                'percentage': int(self.macro_distribution['fats'] * 100)
            }
        }
    
    def _calculate_servings(self, age_months: int) -> Dict[str, Any]:
        """Calculate recommended daily servings per food group"""
        if age_months < 12:
            return {
                'protein': {'servings': 2, 'size': '1-2 tbsp'},
                'vegetables': {'servings': 2, 'size': '1-2 tbsp'},
                'fruit': {'servings': 2, 'size': '1-2 tbsp'},
                'grains': {'servings': 3, 'size': '2-4 tbsp'},
                'dairy': {'servings': 2, 'size': '4-6 oz'},
            }
        elif age_months < 24:
            return {
                'protein': {'servings': 2, 'size': '2-3 tbsp'},
                'vegetables': {'servings': 3, 'size': '2-3 tbsp'},
                'fruit': {'servings': 2, 'size': '2-3 tbsp'},
                'grains': {'servings': 4, 'size': '1/4 cup'},
                'dairy': {'servings': 2, 'size': '8 oz'},
            }
        elif age_months < 36:
            return {
                'protein': {'servings': 2, 'size': '3-4 tbsp'},
                'vegetables': {'servings': 3, 'size': '3-4 tbsp'},
                'fruit': {'servings': 2, 'size': '1/4 cup'},
                'grains': {'servings': 4, 'size': '1/3 cup'},
                'dairy': {'servings': 2, 'size': '8 oz'},
            }
        else:
            return {
                'protein': {'servings': 2, 'size': '1/2 cup'},
                'vegetables': {'servings': 3, 'size': '1/2 cup'},
                'fruit': {'servings': 2, 'size': '1/2 cup'},
                'grains': {'servings': 5, 'size': '1/2 cup'},
                'dairy': {'servings': 2, 'size': '8 oz'},
            }
    
    def _get_age_group(self, age_months: int) -> str:
        """Get age group label"""
        if age_months < 12:
            return '6-11 months'
        elif age_months < 24:
            return '12-23 months'
        elif age_months < 36:
            return '24-35 months'
        else:
            return '3+ years'
    
    def _generate_notes(self, age_months: int, gender: str) -> List[str]:
        """Generate age-appropriate nutrition notes"""
        notes = []
        
        if age_months < 12:
            notes.extend([
                'Continue breast milk or formula as primary nutrition source',
                'Introduce solid foods gradually',
                'Focus on iron-rich foods'
            ])
        elif age_months < 24:
            notes.extend([
                'Transition to whole milk at 12 months',
                'Offer variety in textures and flavors',
                'Establish regular meal and snack times'
            ])
        elif age_months < 36:
            notes.extend([
                'Encourage self-feeding',
                'Offer 3 meals and 2-3 snacks daily',
                'Continue expanding food variety'
            ])
        else:
            notes.extend([
                'Focus on balanced meals',
                'Encourage healthy eating habits',
                'Model good nutrition behaviors'
            ])
        
        notes.append('Adjust portions based on hunger cues')
        notes.append('Stay hydrated with water throughout the day')
        
        return notes
    
    def calculate_meal_macros(
        self,
        meal_type: str,
        daily_targets: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Calculate macro targets for specific meal types
        
        Args:
            meal_type: "breakfast", "lunch", "dinner", "snack"
            daily_targets: Output from calculate_targets()
        
        Returns:
            Macro targets for this meal
        """
        # Meal distribution percentages
        meal_percentages = {
            'breakfast': 0.25,
            'lunch': 0.35,
            'dinner': 0.35,
            'snack': 0.05,
        }
        
        percentage = meal_percentages.get(meal_type, 0.25)
        daily_calories = daily_targets['dailyCalories']
        meal_calories = int(daily_calories * percentage)
        
        macros = daily_targets['macros']
        
        return {
            'mealType': meal_type,
            'calories': meal_calories,
            'percentage': int(percentage * 100),
            'protein': int(macros['protein']['grams'] * percentage),
            'carbs': int(macros['carbs']['grams'] * percentage),
            'fats': int(macros['fats']['grams'] * percentage),
        }
