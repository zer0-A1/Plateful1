"""
Validators - Input validation for ML service endpoints
"""

from typing import Tuple, List, Dict, Any


def validate_child_data(data: Dict[str, Any]) -> Tuple[bool, str]:
    """
    Validate child data for recommendations
    
    Args:
        data: Request data dict
    
    Returns:
        Tuple of (is_valid, error_message)
    """
    # Check required fields
    if not data:
        return False, "Request body is required"
    
    if 'age' not in data:
        return False, "Age is required"
    
    # Validate age format
    age = data.get('age', '')
    if not _is_valid_age(age):
        return False, "Invalid age format. Use '18mons' or '2years'"
    
    # Validate baseline experience if provided
    if 'baselineFoodExperience' in data:
        is_valid, error = _validate_baseline_experience(
            data['baselineFoodExperience']
        )
        if not is_valid:
            return False, error
    
    # Validate dietary restrictions if provided
    if 'dietaryRestrictions' in data:
        is_valid, error = _validate_dietary_restrictions(
            data['dietaryRestrictions']
        )
        if not is_valid:
            return False, error
    
    return True, ""


def validate_meal_history(meal_history: List[Dict]) -> Tuple[bool, str]:
    """
    Validate meal history data
    
    Args:
        meal_history: List of meal records
    
    Returns:
        Tuple of (is_valid, error_message)
    """
    if not isinstance(meal_history, list):
        return False, "Meal history must be an array"
    
    for i, meal in enumerate(meal_history):
        if not isinstance(meal, dict):
            return False, f"Meal at index {i} must be an object"
        
        # Check for required meal fields
        if 'dateTime' not in meal:
            return False, f"Meal at index {i} missing dateTime"
        
        if 'foodsServed' not in meal:
            return False, f"Meal at index {i} missing foodsServed"
        
        if not isinstance(meal['foodsServed'], list):
            return False, f"foodsServed at index {i} must be an array"
    
    return True, ""


def _is_valid_age(age: str) -> bool:
    """Check if age string is valid"""
    if not age or not isinstance(age, str):
        return False
    
    age = age.lower()
    
    # Check for months format
    if 'mons' in age or 'months' in age:
        try:
            months = int(age.replace('mons', '').replace('months', '').strip())
            return 0 < months <= 120  # Up to 10 years
        except ValueError:
            return False
    
    # Check for years format
    if 'years' in age or 'year' in age:
        try:
            years = int(age.replace('years', '').replace('year', '').strip())
            return 0 < years <= 10
        except ValueError:
            return False
    
    return False


def _validate_baseline_experience(
    baseline: Dict[str, str]
) -> Tuple[bool, str]:
    """Validate baseline food experience data"""
    if not isinstance(baseline, dict):
        return False, "baselineFoodExperience must be an object"
    
    valid_food_groups = [
        'protein', 'vegetables', 'carbs', 'fruit', 'dairy', 'fats'
    ]
    valid_levels = ['never', 'rarely', 'sometimes', 'often']
    
    for group, level in baseline.items():
        if group not in valid_food_groups:
            return False, f"Invalid food group: {group}"
        
        if level not in valid_levels:
            return False, f"Invalid experience level for {group}: {level}"
    
    return True, ""


def _validate_dietary_restrictions(
    restrictions: Dict[str, List[str]]
) -> Tuple[bool, str]:
    """Validate dietary restrictions data"""
    if not isinstance(restrictions, dict):
        return False, "dietaryRestrictions must be an object"
    
    valid_keys = ['allergies', 'cultural', 'preferences']
    
    for key in restrictions.keys():
        if key not in valid_keys:
            return False, f"Invalid restriction type: {key}"
        
        if not isinstance(restrictions[key], list):
            return False, f"{key} must be an array"
    
    return True, ""


def validate_macro_request(data: Dict[str, Any]) -> Tuple[bool, str]:
    """
    Validate macro calculation request
    
    Args:
        data: Request data dict
    
    Returns:
        Tuple of (is_valid, error_message)
    """
    if not data:
        return False, "Request body is required"
    
    if 'age' not in data:
        return False, "Age is required"
    
    if not _is_valid_age(data['age']):
        return False, "Invalid age format"
    
    # Validate gender if provided
    if 'gender' in data:
        valid_genders = ['male', 'female', 'unspecified']
        if data['gender'] not in valid_genders:
            return False, f"Invalid gender. Must be one of: {', '.join(valid_genders)}"
    
    # Validate activity level if provided
    if 'activityLevel' in data:
        valid_levels = ['sedentary', 'light', 'moderate', 'active', 'very_active']
        if data['activityLevel'] not in valid_levels:
            return False, f"Invalid activity level. Must be one of: {', '.join(valid_levels)}"
    
    return True, ""


def validate_pattern_request(data: Dict[str, Any]) -> Tuple[bool, str]:
    """
    Validate pattern analysis request
    
    Args:
        data: Request data dict
    
    Returns:
        Tuple of (is_valid, error_message)
    """
    if not data:
        return False, "Request body is required"
    
    if 'mealHistory' not in data:
        return False, "mealHistory is required"
    
    is_valid, error = validate_meal_history(data['mealHistory'])
    if not is_valid:
        return False, error
    
    # Validate timeframe if provided
    if 'timeframe' in data:
        valid_timeframes = ['week', 'month']
        if data['timeframe'] not in valid_timeframes:
            return False, f"Invalid timeframe. Must be 'week' or 'month'"
    
    return True, ""
