import tensorflow as tf
import numpy as np
import json
import os

from tensorflow.keras.preprocessing import image
from tensorflow.keras.applications.inception_v3 import preprocess_input

from utils.treatments import TREATMENT

os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.path.join(BASE_DIR, "best_model.h5")
CLASS_INDEX_PATH = os.path.join(BASE_DIR, "class_indices.json")

# ============================
# LOAD MODEL (ONLY ONCE)
# ============================

print("Loading plant disease model...")
model = tf.keras.models.load_model(MODEL_PATH)
print("Model loaded successfully!")

# ============================
# LOAD CLASS LABELS
# ============================

with open(CLASS_INDEX_PATH) as f:
    class_indices = json.load(f)

labels = list(class_indices.keys())

# ============================
# PREPROCESS IMAGE
# ============================


def preprocess_image(img_path):

    img = image.load_img(img_path, target_size=(299, 299))

    img_array = image.img_to_array(img)

    img_array = np.expand_dims(img_array, axis=0)

    img_array = preprocess_input(img_array)

    return img_array


# ============================
# PREDICT DISEASE
# ============================


def predict_disease(img_path):

    img_array = preprocess_image(img_path)

    prediction = model.predict(img_array, verbose=0)

    class_id = np.argmax(prediction)

    disease = labels[class_id]

    confidence = round(float(np.max(prediction)) * 100, 2)

    result = TREATMENT.get(
        disease,
        {
            "status": "Unknown",
            "treatment": "Treatment information not available.",
        },
    )

    return {
        "disease": disease,
        "confidence": confidence,
        "status": result["status"],
        "treatment": result["treatment"],
    }
