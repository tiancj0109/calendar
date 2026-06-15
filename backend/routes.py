from flask import Blueprint, request, jsonify
from models import db, Event, Category, Settings
from datetime import datetime, date

api_bp = Blueprint('api', __name__)

# --- Settings ---
@api_bp.route('/settings', methods=['GET'])
def get_settings():
    settings = Settings.query.first()
    if not settings:
        settings = Settings()
        db.session.add(settings)
        db.session.commit()
    
    return jsonify({
        'sender_email': settings.sender_email,
        'auth_code': '******', # Masked for security
        'receiver_email': settings.receiver_email
    })

@api_bp.route('/settings', methods=['PUT'])
def update_settings():
    data = request.json
    settings = Settings.query.first()
    if not settings:
        settings = Settings()
        db.session.add(settings)
    
    if 'sender_email' in data:
        settings.sender_email = data['sender_email']
    if 'receiver_email' in data:
        settings.receiver_email = data['receiver_email']
    
    # Only update auth_code if provided and not masked
    if 'auth_code' in data and data['auth_code'] and data['auth_code'] != '******':
        settings.auth_code = data['auth_code']
        
    db.session.commit()
    return jsonify({'message': 'Settings updated'})

# --- Categories ---
@api_bp.route('/categories', methods=['GET'])
def get_categories():
    categories = Category.query.all()
    return jsonify([c.to_dict() for c in categories])

@api_bp.route('/categories', methods=['POST'])
def add_category():
    data = request.json
    new_cat = Category(
        name=data['name'],
        color=data.get('color', '#3b82f6'),
        default_content=data.get('default_content', ''),
        is_friend=data.get('is_friend', False)
    )
    db.session.add(new_cat)
    db.session.commit()
    return jsonify(new_cat.to_dict())

@api_bp.route('/categories/<int:id>', methods=['DELETE'])
def delete_category(id):
    cat = Category.query.get_or_404(id)
    db.session.delete(cat)
    db.session.commit()
    return jsonify({'message': 'Category deleted'})

# --- Events ---
@api_bp.route('/events', methods=['GET'])
def get_events():
    events = Event.query.order_by(Event.date, Event.time).all()
    return jsonify([e.to_dict() for e in events])

@api_bp.route('/events', methods=['POST'])
def add_event():
    data = request.json
    try:
        event_date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        event_time = datetime.strptime(data['time'], '%H:%M').time() if data.get('time') else None
        
        new_event = Event(
            title=data['title'],
            date=event_date,
            time=event_time,
            category_id=data.get('category_id') or None,
            description=data.get('description', '')
        )
        db.session.add(new_event)
        db.session.commit()
        return jsonify(new_event.to_dict())
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@api_bp.route('/events/<int:id>', methods=['DELETE'])
def delete_event(id):
    event = Event.query.get_or_404(id)
    db.session.delete(event)
    db.session.commit()
    return jsonify({'message': 'Event deleted'})

# --- Stats ---
@api_bp.route('/stats', methods=['GET'])
def get_stats():
    total_events = Event.query.count()
    upcoming_events = Event.query.filter(Event.date >= date.today()).count()
    
    # Group by category
    from sqlalchemy import func
    cat_stats = db.session.query(Category.name, func.count(Event.id)).join(Event).group_by(Category.name).all()
    
    return jsonify({
        'total_events': total_events,
        'upcoming_events': upcoming_events,
        'category_stats': [{'name': name, 'count': count} for name, count in cat_stats]
    })
