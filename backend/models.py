from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Settings(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    sender_email = db.Column(db.String(120), default='845359998@qq.com')
    auth_code = db.Column(db.String(120), default='ktpwqtrzhvicbfee')
    receiver_email = db.Column(db.String(120), default='15856092093@163.com')

class Category(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    color = db.Column(db.String(20), default='#3b82f6')
    default_content = db.Column(db.String(200), default='')
    is_friend = db.Column(db.Boolean, default=False)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'color': self.color,
            'default_content': self.default_content,
            'is_friend': self.is_friend
        }

class Event(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    date = db.Column(db.Date, nullable=False)
    time = db.Column(db.Time, nullable=True)
    category_id = db.Column(db.Integer, db.ForeignKey('category.id'), nullable=True)
    description = db.Column(db.Text, nullable=True)
    # 0: Not sent, 1: 5-min sent, 2: 3-min sent
    notification_level = db.Column(db.Integer, default=0)
    
    category = db.relationship('Category', backref='events')

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'date': self.date.isoformat() if self.date else None,
            'time': self.time.strftime('%H:%M') if self.time else None,
            'category_id': self.category_id,
            'category_name': self.category.name if self.category else None,
            'category_color': self.category.color if self.category else None,
            'description': self.description,
            'is_sent': self.notification_level > 0 # Backward compatibility for frontend
        }
