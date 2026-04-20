import os
import numpy as np
import pandas as pd
import tensorflow as tf
import matplotlib.pyplot as plt

from sklearn.model_selection import train_test_split
from sklearn.utils.class_weight import compute_class_weight
from sklearn.metrics import classification_report, confusion_matrix

from tensorflow.keras.applications import EfficientNetB0
from tensorflow.keras.applications.efficientnet import preprocess_input
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam

# ======================
# PATHS
# ======================

CSV_PATH = r"D:\Users\Dell\Downloads\aptos2019-blindness-detection\train.csv"
IMAGE_DIR = r"D:\Users\Dell\Downloads\aptos2019-blindness-detection\train_images"
MODEL_DIR = r"D:\Users\Dell\Downloads\aptos2019-blindness-detection\models"

IMG_SIZE = 224
BATCH_SIZE = 16
EPOCHS = 5  # start small on CPU

# ======================
# LOAD DATA
# ======================
df = pd.read_csv(CSV_PATH)

# FIX: convert labels to string
df['diagnosis'] = df['diagnosis'].astype(str)


df['filepath'] = df['id_code'].apply(
    lambda x: os.path.join(IMAGE_DIR, x + ".png")
)

print(df['diagnosis'].value_counts())

# ======================
# SPLIT
# ======================
train_df, val_df = train_test_split(
    df,
    test_size=0.2,
    stratify=df['diagnosis'],
    random_state=42
)
# ======================
# OVERSAMPLING MINORITY CLASSES
# ======================
train_df = pd.concat([
    train_df,
    train_df[train_df['diagnosis']=='1'],
    train_df[train_df['diagnosis']=='3'],
    train_df[train_df['diagnosis']=='4'],
])

# Shuffle after oversampling
train_df = train_df.sample(frac=1).reset_index(drop=True)

print("New training distribution:")
print(train_df['diagnosis'].value_counts())

# ======================
# GENERATORS
# ======================
datagen = ImageDataGenerator(
    preprocessing_function=preprocess_input,
    horizontal_flip=True,
    rotation_range=20,
    zoom_range=0.15,
    brightness_range=[0.8,1.2]
)



train_gen = datagen.flow_from_dataframe(
    train_df,
    x_col="filepath",
    y_col="diagnosis",
    target_size=(IMG_SIZE, IMG_SIZE),
    class_mode="categorical",   # <-- CHANGE HERE
    batch_size=BATCH_SIZE
)


val_gen = datagen.flow_from_dataframe(
    val_df,
    x_col="filepath",
    y_col="diagnosis",
    target_size=(IMG_SIZE, IMG_SIZE),
    class_mode="categorical",   # <-- CHANGE HERE
    batch_size=BATCH_SIZE,
    shuffle=False
)

# ======================
# MODEL
# ======================
base_model = EfficientNetB0(
    weights="imagenet",
    include_top=False,
    input_shape=(224,224,3)
)

base_model.trainable = False

x = base_model.output
x = GlobalAveragePooling2D()(x)
x = Dropout(0.4)(x)
output = Dense(5, activation="softmax")(x)

model = Model(base_model.input, output)

model.compile(
    optimizer=Adam(1e-4),
    loss="categorical_crossentropy",
    metrics=["accuracy"]
)

model.summary()

## ======================
# TRAIN
# ======================
history = model.fit(
    train_gen,
    validation_data=val_gen,
    epochs=EPOCHS,
    
)
# ======================
# FINE-TUNING
# ======================
print("\nStarting fine-tuning...\n")

base_model.trainable = True

for layer in base_model.layers[:-40]:
    layer.trainable = False

model.compile(
    optimizer=Adam(1e-5),
    loss="categorical_crossentropy",
    metrics=["accuracy"]
)

history_finetune = model.fit(
    train_gen,
    validation_data=val_gen,
    epochs=3
)

# ======================
# EVALUATION
# ======================
preds = model.predict(val_gen)
y_pred = np.argmax(preds, axis=1)

print(classification_report(val_gen.classes, y_pred))
print(confusion_matrix(val_gen.classes, y_pred))

# ======================
# SAVE MODEL
# ======================
model.save(os.path.join(MODEL_DIR, "dr_model.keras"))

print("Model saved!")
