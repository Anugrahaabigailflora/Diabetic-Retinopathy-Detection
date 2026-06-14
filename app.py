import os
import uuid
import cv2
import numpy as np
import tensorflow as tf
from flask import Flask, render_template, request, redirect, url_for, jsonify
from flask_cors import CORS
from tensorflow.keras.applications.efficientnet import preprocess_input
from chatbot import ask_chatbot
# ── Config ──────────────────────────────────────────────────────────────────
BASE_DIR      = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH    = os.path.join(BASE_DIR, "models", "dr_model.keras")
UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")
ALLOWED_EXT   = {"png", "jpg", "jpeg"}

CLASS_NAMES = ["No DR", "Mild", "Moderate", "Severe", "Proliferative DR"]
CLASS_COLORS = ["#22c55e", "#3b82f6", "#f97316", "#ef4444", "#7f1d1d"]  # Green, Blue, Orange, Red, Dark Red
CLASS_DESC = [
    "No signs of diabetic retinopathy detected.",
    "Mild non-proliferative diabetic retinopathy. Minor changes present.",
    "Moderate non-proliferative DR. Noticeable vascular changes.",
    "Severe non-proliferative DR. Requires prompt medical attention.",
    "Proliferative DR — advanced stage. Immediate treatment needed.",
]

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024  # 5MB limit
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# In-memory history for demo (global list)
HISTORY_LOG = []
CURRENT_RESULT = "Unknown"

# ── Load model once at startup ───────────────────────────────────────────────
print("Loading model...")
model = tf.keras.models.load_model(MODEL_PATH)
print("Model loaded successfully.")


# ── Helpers ──────────────────────────────────────────────────────────────────
def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXT


def make_gradcam_heatmap(img_array, last_conv_layer_name="top_conv"):
    grad_model = tf.keras.models.Model(
        [model.inputs],
        [model.get_layer(last_conv_layer_name).output, model.output],
    )
    with tf.GradientTape() as tape:
        conv_outputs, predictions = grad_model(img_array)
        class_idx = tf.argmax(predictions[0])
        loss = predictions[:, class_idx]

    grads        = tape.gradient(loss, conv_outputs)
    pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))
    conv_outputs = conv_outputs[0]
    heatmap      = conv_outputs @ pooled_grads[..., tf.newaxis]
    heatmap      = tf.squeeze(heatmap)
    heatmap      = np.maximum(heatmap, 0)
    if np.max(heatmap) != 0:
        heatmap = heatmap / np.max(heatmap)
    return heatmap


def run_inference(img_path):
    """Returns (class_name, confidence_pct, all_probs, gradcam_filename, original_filename)."""
    uid = uuid.uuid4().hex[:8]

    # Load & preprocess
    img_bgr  = cv2.imread(img_path)
    img_rgb  = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    img_rs   = cv2.resize(img_rgb, (224, 224))
    img_arr  = np.expand_dims(img_rs, axis=0)
    img_arr  = preprocess_input(img_arr.astype("float32"))

    # Predict
    preds      = model.predict(img_arr)
    class_idx  = int(np.argmax(preds[0]))
    confidence = float(np.max(preds[0])) * 100
    all_probs  = [round(float(p) * 100, 1) for p in preds[0]]

    # Save original (resized) for display
    orig_name = f"orig_{uid}.png"
    orig_path = os.path.join(UPLOAD_FOLDER, orig_name)
    cv2.imwrite(orig_path, cv2.cvtColor(img_rs, cv2.COLOR_RGB2BGR))

    # Grad-CAM
    heatmap = make_gradcam_heatmap(img_arr)
    heatmap = cv2.resize(heatmap, (224, 224))
    heatmap = np.uint8(255 * heatmap)
    heatmap_color = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)
    img_bgr_rs    = cv2.cvtColor(img_rs, cv2.COLOR_RGB2BGR)
    superimposed   = cv2.addWeighted(img_bgr_rs, 0.6, heatmap_color, 0.4, 0)

    gcam_name = f"gcam_{uid}.png"
    gcam_path = os.path.join(UPLOAD_FOLDER, gcam_name)
    cv2.imwrite(gcam_path, superimposed)

    return CLASS_NAMES[class_idx], confidence, all_probs, gcam_name, orig_name, class_idx


# ── Routes ───────────────────────────────────────────────────────────────────
@app.route("/", methods=["GET"])
def index():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    if "file" not in request.files:
        return redirect(url_for("index"))

    file = request.files["file"]
    if file.filename == "" or not allowed_file(file.filename):
        return redirect(url_for("index"))

    # Save upload
    uid      = uuid.uuid4().hex[:8]
    filename = f"upload_{uid}_{file.filename}"
    save_path = os.path.join(UPLOAD_FOLDER, filename)
    file.save(save_path)

    # Run model
    class_name, confidence, all_probs, gcam_file, orig_file, class_idx = run_inference(save_path)
    os.remove(save_path)  # remove raw upload
    global CURRENT_RESULT
    CURRENT_RESULT = class_name

    # Build full URLs
    host = request.host_url.rstrip("/")
    image_url = f"{host}/static/uploads/{orig_file}"
    heatmap_url = f"{host}/static/uploads/{gcam_file}"

    # Return JSON for React dashboard
    if request.headers.get("Accept") == "application/json" or request.is_json:
        # Log to history
        result_data = {
            "id": uid,
            "status": "success",
            "class_idx": class_idx,
            "label": class_name,
            "confidence": round(confidence, 2),
            "color": CLASS_COLORS[class_idx],
            "description": CLASS_DESC[class_idx],
            "image_url": image_url,
            "heatmap_url": heatmap_url,
            "all_probs": all_probs,
            "timestamp": uuid.uuid4().hex[:4] # placeholder for time
        }
        HISTORY_LOG.insert(0, result_data)
        
        return jsonify(result_data)

    # Fallback to HTML for legacy support
    # Log to history for HTML path too
    HISTORY_LOG.insert(0, {
        "id": uuid.uuid4().hex[:8],
        "label": class_name,
        "confidence": round(confidence, 1),
        "image_url": f"{host}/static/uploads/{orig_file}",
        "color": CLASS_COLORS[class_idx]
    })

    return render_template(
        "result.html",
        class_name=class_name,
        confidence=round(confidence, 1),
        all_probs=all_probs,
        class_names=CLASS_NAMES,
        class_color=CLASS_COLORS[class_idx],
        class_desc=CLASS_DESC[class_idx],
        gcam_file=gcam_file,
        orig_file=orig_file,
        class_idx=class_idx,
    )


@app.route("/history")
def history():
    return render_template("history.html", history=HISTORY_LOG)


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        email = request.form.get("email")
        password = request.form.get("password")
        
        # Simple hardcoded credentials for demo
        if email == "admin@example.com" and password == "admin123":
            return redirect(url_for("dashboard"))
        else:
            return render_template("login.html", error="Invalid credentials! Try admin@example.com / admin123")
            
    return render_template("login.html")


@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html", history=HISTORY_LOG)

@app.route("/chat", methods=["POST"])
def chat():

    data = request.get_json()

    question = data.get("question")

    response = ask_chatbot(
        CURRENT_RESULT,
        question
    )

    return jsonify({
        "response": response
    })
if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000, debug=True)
