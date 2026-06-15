from flask import Flask
from flask_cors import CORS
from config import Config
from models import db
from routes import api_bp
from scheduler import start_scheduler
import os

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    CORS(app) 

    # Register Blueprints
    app.register_blueprint(api_bp, url_prefix='/api') 

    # Create tables
    with app.app_context():
        db.create_all()
        
        # Start scheduler only in the reloader process (or if not using reloader)
        # This prevents double execution when debug=True
        if os.environ.get('WERKZEUG_RUN_MAIN') == 'true' or not app.debug:
            start_scheduler(app)

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=6001, debug=True)
