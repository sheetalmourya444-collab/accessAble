from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ultralytics import YOLO

import os
import uuid
import json
import urllib.parse
import urllib.request


# -----------------------------------------
# ACCESSABLE AI BACKEND
# -----------------------------------------

app = FastAPI(title="AccessAble AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------------------
# UPLOAD CONFIGURATION
# -----------------------------------------

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

model = None


def get_model():
    global model

    if model is None:
        model = YOLO("yolo26n.pt")

    return model


# -----------------------------------------
# HOME API
# -----------------------------------------

@app.get("/")
def home():
    return {
        "success": True,
        "message": "AccessAble Backend is Running!"
    }


# -----------------------------------------
# HEALTH API
# -----------------------------------------

@app.get("/health")
def health():
    return {
        "success": True,
        "status": "healthy"
    }


# -----------------------------------------
# VISUAL ASSISTANCE - OBJECT DETECTION
# -----------------------------------------

@app.post("/analyze")
async def analyze_image(file: UploadFile = File(...)):

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload an image"
        )

    extension = os.path.splitext(file.filename or "")[1]
    filename = str(uuid.uuid4()) + extension
    file_path = os.path.join(UPLOAD_FOLDER, filename)

    try:
        with open(file_path, "wb") as buffer:

            while True:
                chunk = await file.read(1024 * 1024)

                if not chunk:
                    break

                buffer.write(chunk)

        ai_model = get_model()

        results = ai_model.predict(
            source=file_path,
            conf=0.35,
            verbose=False
        )

        result = results[0]
        detections = []

        if result.boxes is not None:

            for box in result.boxes:

                class_id = int(box.cls[0].item())
                confidence = float(box.conf[0].item())

                detections.append({
                    "object": result.names[class_id],
                    "confidence": round(confidence * 100, 2)
                })

        object_names = list(dict.fromkeys(
            item["object"] for item in detections
        ))

        if object_names:
            description = "Objects detected: " + ", ".join(object_names)
        else:
            description = "No objects detected clearly."

        return {
            "success": True,
            "message": "AI analysis completed",
            "filename": filename,
            "total_objects": len(detections),
            "detections": detections,
            "description": description
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Image analysis failed: {str(error)}"
        )

    finally:
        await file.close()

        if os.path.exists(file_path):
            os.remove(file_path)


# -----------------------------------------
# ACCESSIBLE PLACES API
# -----------------------------------------

@app.get("/accessible-places")
async def accessible_places(lat: float, lon: float):

    query = f"""
    [out:json][timeout:25];
    (
      nwr(around:5000,{lat},{lon})["wheelchair"~"^(yes|limited)$"];
    );
    out center tags;
    """

    servers = [
        "https://overpass-api.de/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter"
    ]

    for server in servers:

        try:
            data = urllib.parse.urlencode(
                {"data": query}
            ).encode("utf-8")

            request = urllib.request.Request(
                server,
                data=data,
                headers={
                    "User-Agent": "AccessAble/1.0",
                    "Content-Type": "application/x-www-form-urlencoded"
                }
            )

            with urllib.request.urlopen(request, timeout=30) as response:
                result = json.loads(
                    response.read().decode("utf-8")
                )

            places = []

            for item in result.get("elements", []):

                tags = item.get("tags", {})

                place_lat = item.get("lat")
                place_lon = item.get("lon")

                if place_lat is None:
                    place_lat = item.get("center", {}).get("lat")

                if place_lon is None:
                    place_lon = item.get("center", {}).get("lon")

                if place_lat is None or place_lon is None:
                    continue

                places.append({
                    "id": item.get("id"),
                    "name": tags.get("name", "Unnamed place"),
                    "type": tags.get(
                        "amenity",
                        tags.get("shop", "Place")
                    ),
                    "wheelchair": tags.get("wheelchair", "unknown"),
                    "lat": place_lat,
                    "lon": place_lon
                })

            return {
                "success": True,
                "count": len(places),
                "places": places
            }

        except Exception:
            continue

    raise HTTPException(
        status_code=503,
        detail="Place search service is temporarily unavailable."
    )


# -----------------------------------------
# VOICE ASSISTANCE - REQUEST MODEL
# -----------------------------------------

class VoiceQuestion(BaseModel):
    question: str
    language: str = "en-IN"


# -----------------------------------------
# VOICE ASSISTANCE API
# -----------------------------------------

@app.post("/voice-assistant")
async def voice_assistant(data: VoiceQuestion):

    question = data.question.strip().lower()
    language = data.language

    if not question:
        return {
            "success": False,
            "answer": "Please ask a question."
        }

    # HINDI RESPONSES

    if language == "hi-IN":

        if any(word in question for word in ["नमस्ते", "हेलो", "हाय"]):
            answer = (
                "नमस्ते! AccessAble में आपका स्वागत है। "
                "मैं आपकी क्या मदद कर सकता हूँ?"
            )

        elif "मदद" in question:
            answer = (
                "मैं Visual Assistance, Accessible Places "
                "और Smart Navigation इस्तेमाल करने में "
                "आपकी मदद कर सकता हूँ।"
            )

        elif any(word in question for word in ["कैमरा", "विजुअल"]):
            answer = (
                "Visual Assistance खोलिए और कैमरे को "
                "सामने की वस्तुओं की तरफ कीजिए।"
            )

        elif any(word in question for word in ["व्हीलचेयर", "जगह", "प्लेस"]):
            answer = (
                "Accessible Places खोलिए। वहाँ व्हीलचेयर "
                "सुविधा की जानकारी वाली जगहें खोज सकते हैं।"
            )

        elif any(word in question for word in ["रास्ता", "दिशा", "नेविगेशन"]):
            answer = (
                "Smart Navigation खोलिए। वहाँ रास्ते की "
                "जानकारी मिलेगी। रास्ते की accessibility "
                "अलग से verify करें।"
            )

        else:
            answer = (
                "आपका सवाल मिल गया है। इस सवाल के लिए "
                "अभी मेरे पास जानकारी उपलब्ध नहीं है।"
            )

    # ENGLISH RESPONSES

    else:

        if "hello" in question or "hi" in question:
            answer = (
                "Hello! Welcome to AccessAble. "
                "How can I help you?"
            )

        elif "help" in question:
            answer = (
                "I can help you use Visual Assistance, "
                "find accessible places, and understand "
                "app features."
            )

        elif "visual assistance" in question or "camera" in question:
            answer = (
                "Open Visual Assistance and point your "
                "camera towards objects."
            )

        elif "accessible place" in question or "wheelchair" in question:
            answer = (
                "Open Accessible Places to search for places "
                "with wheelchair accessibility information."
            )

        elif "navigation" in question or "direction" in question:
            answer = (
                "Open Smart Navigation to view directions. "
                "Please verify route accessibility."
            )

        else:
            answer = (
                "I received your question. More intelligent "
                "AI answers will be connected in the next step."
            )

    return {
        "success": True,
        "question": data.question,
        "answer": answer,
        "language": language
    }