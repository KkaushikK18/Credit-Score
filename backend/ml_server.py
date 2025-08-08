from flask import Flask
from routes.mlRoute import router as ml_router
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Allow frontend calls
app.register_blueprint(ml_router, url_prefix="/api/ml")

if __name__ == "__main__":
    app.run(port=5001, debug=True)
