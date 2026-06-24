import { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";

export default function FaceDetector() {
  const videoRef = useRef(null);
  const [emotion, setEmotion] = useState("Detecting...");

  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    try {
      await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
      await faceapi.nets.faceExpressionNet.loadFromUri("/models");

      startVideo();
    } catch (err) {
      console.error("Error loading models:", err);
    }
  };

  const startVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied:", err);
    }
  };

  const getDominantEmotion = (expressions) => {
    return Object.keys(expressions).reduce((a, b) =>
      expressions[a] > expressions[b] ? a : b
    );
  };

  const detectEmotion = async () => {
    if (!videoRef.current) return;

    const detection = await faceapi
      .detectSingleFace(
        videoRef.current,
        new faceapi.TinyFaceDetectorOptions()
      )
      .withFaceExpressions();

    if (detection) {
      const dominantEmotion = getDominantEmotion(
        detection.expressions
      );

      setEmotion(dominantEmotion);
    }
  };

  useEffect(() => {
    let interval;

    const startDetection = () => {
      interval = setInterval(detectEmotion, 500);
    };

    const video = videoRef.current;

    if (video) {
      video.addEventListener("play", startDetection);
    }

    return () => {
      clearInterval(interval);

      if (video) {
        video.removeEventListener("play", startDetection);
      }
    };
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Current Emotion: {emotion}</h2>

      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        width="600"
        height="450"
        style={{
          border: "2px solid #333",
          borderRadius: "10px",
        }}
      />
    </div>
  );
}