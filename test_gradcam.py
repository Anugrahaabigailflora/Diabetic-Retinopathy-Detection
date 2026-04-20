import cv2
import numpy as np
import tensorflow as tf
import matplotlib.pyplot as plt
from tensorflow.keras.applications.efficientnet import preprocess_input
print("SCRIPT STARTED")

# ===== LOAD MODEL =====
model = tf.keras.models.load_model("models/dr_model.keras")

CLASS_NAMES = ['No_DR','Mild','Moderate','Severe','Proliferative']

# ===== GRAD CAM FUNCTION =====
def make_gradcam_heatmap(img_array, model, last_conv_layer_name="top_conv"):

    grad_model = tf.keras.models.Model(
        [model.inputs],
        [model.get_layer(last_conv_layer_name).output, model.output]
    )

    with tf.GradientTape() as tape:
        conv_outputs, predictions = grad_model(img_array)
        class_idx = tf.argmax(predictions[0])
        loss = predictions[:, class_idx]

    grads = tape.gradient(loss, conv_outputs)
    pooled_grads = tf.reduce_mean(grads, axis=(0,1,2))

    conv_outputs = conv_outputs[0]
    heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]
    heatmap = tf.squeeze(heatmap)

    heatmap = np.maximum(heatmap,0) / np.max(heatmap)
    return heatmap


# ===== LOAD IMAGE =====
img_path = r"D:\Users\Dell\Downloads\aptos2019-blindness-detection\test_images\0a2b5e1a0be8.png" # change image name if needed

img = cv2.imread(img_path)
img = cv2.resize(img,(224,224))

img_array = np.expand_dims(img, axis=0)
img_array = preprocess_input(img_array)

# ===== PREDICTION =====
preds = model.predict(img_array)
class_idx = np.argmax(preds[0])

print("Prediction:", CLASS_NAMES[class_idx])
print("Confidence:", np.max(preds)*100,"%")

# ===== GRADCAM =====
heatmap = make_gradcam_heatmap(img_array, model)

heatmap = cv2.resize(heatmap,(224,224))
heatmap = np.uint8(255*heatmap)
heatmap = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)

superimposed = heatmap*0.4 + img

# ===== SHOW RESULT =====
plt.imshow(cv2.cvtColor(superimposed.astype("uint8"), cv2.COLOR_BGR2RGB))
plt.title(CLASS_NAMES[class_idx])
plt.axis('off')
plt.show()

# ===== SAVE IMAGE =====
cv2.imwrite("gradcam_result.jpg", superimposed)

print("Grad-CAM saved as gradcam_result.jpg")
