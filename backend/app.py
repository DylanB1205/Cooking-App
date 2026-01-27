from flask import Flask, jsonify
from flask_cors import CORS
# from routes import auth_bp

app = Flask(__name__)

# app.register_blueprint(auth_bp)

CORS(app)  # allows for angular to call this API

@app.route("/api/health")
def health():
    return jsonify({"status": "ok"})

@app.route("/api/message")
def message():
    return jsonify({"message": "Backend Works."})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
